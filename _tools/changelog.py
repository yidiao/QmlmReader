#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""QmlmReader 更新日志维护工具（data/updates.json 的唯一写入口）。

用途：
    data/updates.json 是站点更新日志的唯一数据源，三个消费方分别是首页右抽屉
    （前 5 条）、完整更新历史页（全量倒序）和更新详情页（按 ?id= 取 detailId）。
    本工具负责新增、补详情、校验、列出与「漏记提交」审计，避免手改 JSON 带来的排序、
    转义、detailId 冲突与详情脚本注入问题；新条目的正文写进 detail 字段，
    不必再改 changelog-detail.html 的 getDetailedContent()。

运行（全部子命令都只依赖标准库，python -I 可直接跑）：
    python -I _tools/changelog.py list --limit 5
    python -I _tools/changelog.py add --tag 新增 --title "冬季更新" \\
        --desc "一句话说清访客能看到什么" --detail-file _work/winter-update.md \\
        --commit abc1234 --commit def5678
    python -I _tools/changelog.py add --dry-run --date 2026-12-01 ...   # 只打印，不写盘
    python -I _tools/changelog.py set-detail --id visual-upgrade \\
        --detail-file _work/visual-upgrade.md --commit db52897
    python -I _tools/changelog.py check
    python -I _tools/changelog.py audit                # markdown 报告打到 stdout
    python -I _tools/changelog.py audit --write        # 写回 doc/audit/README.md 标记区

条目字段：
    date      YYYY-MM-DD，不得晚于今天
    title     标题
    tag       重要 / 新增 / 优化 / 修复
    desc      一段话简介
    detailId  ^[a-z0-9][a-z0-9-]*$，全站唯一，发布后不得修改（详情页 URL 参数）
    detail    可选，详情页正文 HTML 片段（--detail-file 生成或直接使用 .html）
    commits   可选，短 sha 数组（审计用，页面不读）

写入约定：UTF-8、LF、indent=2、ensure_ascii=False、末尾一个换行、date 倒序稳定排序
（同日并列时新条目排在该日最前，既有条目的相对顺序不变）。所有写盘都是原子写
（同目录临时文件 + os.replace），失败不留残件；除 __pycache__ 外不产生其它产物。
"""

import argparse
import difflib
import html as html_lib
import io
import json
import os
import re
import subprocess
import sys
import tempfile
from collections import Counter
from datetime import date, datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DATA = ROOT / "data" / "updates.json"
DEFAULT_DOC = ROOT / "doc" / "audit" / "README.md"

ALLOWED_TAGS = ("重要", "新增", "优化", "修复")
ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]*$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
COMMIT_RE = re.compile(r"^[0-9a-f]{4,40}$")
AUDIT_BEGIN = b"<!-- changelog:audit begin -->"
AUDIT_END = b"<!-- changelog:audit end -->"
# 详情片段里一律禁止的标签（脚本/外链资源/表单等，正文只需要 h3/p/ul/li/strong/code/a）；
# <script> 由单独的更明确提示负责，不重复列在这里。
FORBIDDEN_DETAIL_TAGS = ("iframe", "object", "embed", "base", "meta", "link", "form", "style")
FORBIDDEN_DETAIL_TAG_RE = re.compile(
    r"(?is)<\s*(?:" + "|".join(FORBIDDEN_DETAIL_TAGS) + r")\b"
)
EVENT_ATTR_RE = re.compile(r"(?i)\bon[a-z]+\s*=")
# 只有出现在标签内部（属性位置）的 javascript: 才会被浏览器执行；正文里提到这个词不算注入，
# 因此这里限定在 <…> 之内，避免把「修复 javascript: 伪协议」这类正常文案判成违规。
JS_URL_RE = re.compile(r"(?is)<[^>]*javascript\s*:")


class ChangelogError(Exception):
    """用户可读的维护错误：由 main() 统一转成中文提示 + 非零退出。"""


# ---------------------------------------------------------------------------
# 输出与写盘
# ---------------------------------------------------------------------------

def _wrap_std_streams():
    """Windows 控制台默认不是 UTF-8，统一按 UTF-8 输出中文，避免乱码/编码异常。

    已包装过的流不重复包装：二次包装会让旧包装器被回收时关掉底层 buffer。
    """
    for name in ("stdout", "stderr"):
        stream = getattr(sys, name)
        if getattr(stream, "_qmlm_utf8_wrapper", False):
            continue
        buffer = getattr(stream, "buffer", None)
        if buffer is not None:
            wrapped = io.TextIOWrapper(buffer, encoding="utf-8", errors="replace")
            wrapped._qmlm_utf8_wrapper = True
            setattr(sys, name, wrapped)


def info(message=""):
    print(message)


def warn(message):
    print("⚠️ " + message)


def atomic_write_bytes(path, data):
    """同目录临时文件 + os.replace 原子替换，失败清理临时文件。"""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(dir=str(path.parent), prefix="." + path.name + ".", suffix=".tmp")
    try:
        with os.fdopen(fd, "wb") as handle:
            handle.write(data)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(tmp_name, str(path))
    except BaseException:
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise


def atomic_write_text(path, text):
    atomic_write_bytes(path, text.encode("utf-8"))


def dump_entries(entries):
    """数据文件统一格式：indent=2、ensure_ascii=False、LF、末尾恰好一个换行。"""
    return json.dumps(entries, ensure_ascii=False, indent=2) + "\n"


# ---------------------------------------------------------------------------
# 数据读取与字段校验
# ---------------------------------------------------------------------------

def resolve_path(value):
    """相对路径按当前工作目录解析；默认值本身是绝对路径。"""
    return Path(value).expanduser().resolve()


def load_entries(path):
    path = Path(path)
    if not path.exists():
        raise ChangelogError(
            "数据文件不存在：%s\n   提示：日常维护用默认路径 data/updates.json；"
            "测试请先 cp 一份副本再用 --file 指过去。" % path
        )
    try:
        raw = path.read_text(encoding="utf-8")
    except UnicodeDecodeError as exc:
        raise ChangelogError("数据文件不是合法的 UTF-8：%s（%s）" % (path, exc))
    except OSError as exc:
        raise ChangelogError("数据文件读取失败：%s（%s）" % (path, exc))
    try:
        entries = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise ChangelogError(
            "JSON 解析失败：%s（第 %d 行第 %d 列：%s）" % (path, exc.lineno, exc.colno, exc.msg)
        )
    if not isinstance(entries, list):
        raise ChangelogError("数据文件顶层必须是数组（[]），当前是 %s：%s" % (type(entries).__name__, path))
    return entries


def parse_date(value):
    if not isinstance(value, str) or not DATE_RE.match(value):
        raise ValueError("日期格式必须是 YYYY-MM-DD，当前是 %r" % (value,))
    try:
        return date.fromisoformat(value)
    except ValueError:
        raise ValueError("日期不存在：%r" % (value,))


def detail_issues(detail):
    """详情片段的脚本注入检查。返回中文问题列表，空列表表示安全。"""
    if not isinstance(detail, str):
        return ["detail 必须是字符串"]
    issues = []
    lowered = detail.lower()
    if "<script" in lowered:
        issues.append("detail 含 <script>，禁止脚本注入")
    match = FORBIDDEN_DETAIL_TAG_RE.search(detail)
    if match:
        issues.append("detail 含禁止的 <%s> 标签（只允许 h3/p/ul/li/strong/code/a 等正文标签）" % match.group(0).strip("< \t\r\n>").lower())
    if EVENT_ATTR_RE.search(detail):
        issues.append("detail 含内联事件属性 on*=，禁止脚本注入")
    if JS_URL_RE.search(detail):
        issues.append("detail 的标签属性里含 javascript: 伪协议，禁止脚本注入")
    return issues


def check_entry_fields(entry, index, today):
    """校验单条记录的字段。返回 (errors, warnings, date_or_None)，元素都是中文句子。"""
    errors = []
    warnings = []
    where = "第 %d 条" % index
    if not isinstance(entry, dict):
        return ["%s：不是 JSON 对象" % where], warnings, None

    entry_id = entry.get("detailId")
    if isinstance(entry_id, str) and entry_id:
        where += "（%s）" % entry_id

    # date
    day = None
    value = entry.get("date")
    if "date" not in entry:
        errors.append("%s：缺少 date" % where)
    else:
        try:
            day = parse_date(value)
        except ValueError as exc:
            errors.append("%s：date 非法——%s" % (where, exc))
        else:
            if day > today:
                errors.append(
                    "%s：date %s 晚于今天 %s；更新日志只记已发生的变更，请改成真实提交日期"
                    % (where, value, today.isoformat())
                )

    # title / desc
    title = entry.get("title")
    if not isinstance(title, str) or not title.strip():
        errors.append("%s：title 为空，必须写一句访客能看懂的标题" % where)
    desc = entry.get("desc")
    if not isinstance(desc, str) or not desc.strip():
        errors.append("%s：desc 为空，必须写一段话说明改了什么" % where)

    # tag
    tag = entry.get("tag")
    if tag not in ALLOWED_TAGS:
        errors.append("%s：tag %r 非法，只能是 %s 之一" % (where, tag, " / ".join(ALLOWED_TAGS)))

    # detailId
    if not isinstance(entry_id, str) or not entry_id:
        errors.append("%s：缺少 detailId（详情页 URL 参数，发布后不得修改）" % where)
    elif not ID_RE.match(entry_id):
        errors.append(
            "%s：detailId %r 不合法，必须匹配 ^[a-z0-9][a-z0-9-]*$（小写字母/数字/连字符，字母或数字开头）"
            % (where, entry_id)
        )

    # detail（可选）
    if "detail" in entry:
        detail = entry.get("detail")
        if isinstance(detail, str) and not detail.strip():
            warnings.append("%s：detail 是空字符串，等同于没有详情；不需要就删掉该字段" % where)
        else:
            for issue in detail_issues(detail):
                errors.append("%s：%s" % (where, issue))

    # commits（可选）
    if "commits" in entry:
        commits = entry.get("commits")
        if not isinstance(commits, list) or not commits:
            errors.append("%s：commits 必须是非空的短 sha 数组，例如 [\"b7e3ed1\"]" % where)
        else:
            for raw in commits:
                if not isinstance(raw, str) or not COMMIT_RE.match(raw.strip().lower()):
                    errors.append("%s：commits 里的 %r 不是 4-40 位十六进制短 sha" % (where, raw))

    return errors, warnings, day


def collect_problems(entries, today):
    """整份数据校验。返回 (errors, warnings, dates, detail_missing)。"""
    errors = []
    warnings = []
    seen_ids = {}
    seen_title = {}
    dated = []  # [(index, "YYYY-MM-DD", date)]
    missing_detail = 0

    for index, entry in enumerate(entries, 1):
        entry_errors, entry_warnings, day = check_entry_fields(entry, index, today)
        errors.extend(entry_errors)
        warnings.extend(entry_warnings)

        if not isinstance(entry, dict):
            continue
        entry_id = entry.get("detailId")
        if isinstance(entry_id, str) and ID_RE.match(entry_id):
            if entry_id in seen_ids:
                errors.append(
                    "第 %d 条（%s）：detailId 与第 %d 条重复；detailId 一经发布不得修改，新条目请另取一个"
                    % (index, entry_id, seen_ids[entry_id])
                )
            else:
                seen_ids[entry_id] = index

        title = entry.get("title")
        if isinstance(title, str) and title.strip() and "date" in entry:
            key = (entry.get("date"), title.strip())
            if key in seen_title:
                warnings.append(
                    "第 %d 条：与第 %d 条同日同标题，疑似重复记录" % (index, seen_title[key])
                )
            else:
                seen_title[key] = index

        if not isinstance(entry.get("detail"), str) or not entry.get("detail", "").strip():
            missing_detail += 1

        if day is not None:
            dated.append((index, entry.get("date"), day))

    # 按日期倒序
    for previous, current in zip(dated, dated[1:]):
        if current[2] > previous[2]:
            errors.append(
                "第 %d 条日期 %s 晚于第 %d 条日期 %s；数据必须按日期倒序（同日可并列）"
                % (current[0], current[1], previous[0], previous[1])
            )
    return errors, warnings, dated, missing_detail


# ---------------------------------------------------------------------------
# markdown 子集 -> 详情 HTML 片段
# ---------------------------------------------------------------------------

def escape_detail_text(text):
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
        .replace("'", "&#39;")
    )


def _link_replacer(match):
    label = match.group(1)
    url_escaped = match.group(2)
    url = html_lib.unescape(url_escaped).strip()
    if not url:
        raise ValueError("markdown 链接 %r 的地址是空的" % label)
    lowered = url.lower()
    allowed = (
        lowered.startswith(("http://", "https://", "mailto:", "./", "../", "#"))
        or url.startswith("/")
        or not re.match(r"^[a-z][a-z0-9+.-]*:", lowered)  # 无协议的站内相对路径
    )
    if not allowed:
        raise ValueError(
            "markdown 链接 %r 的目标 %r 不被允许；详情里只放站内相对链接或 http(s) 链接" % (label, url)
        )
    return '<a href="%s">%s</a>' % (url_escaped, label)


def inline_markdown(text):
    """转义后再套用允许的行内语法，保证除这些语法外无法注入 HTML。"""
    out = escape_detail_text(text)
    out = re.sub(r"`([^`\n]+)`", r"<code>\1</code>", out)
    out = re.sub(r"\*\*([^*\n]+)\*\*", r"<strong>\1</strong>", out)
    out = re.sub(r"\[([^\]\n]+)\]\(([^)\s]+)\)", _link_replacer, out)
    return out


def md_to_detail_html(text):
    """markdown 子集：#/##/### -> h3，空行分段 -> p，- 列表 -> ul/li。

    支持 **粗体**、`代码`、[文字](相对链接)；其余字符一律转义，不保留原始 HTML。
    """
    normalized = text.replace("\r\n", "\n").replace("\r", "\n").strip()
    if not normalized:
        return ""
    blocks = []
    paragraph = []
    items = []

    def flush_paragraph():
        if paragraph:
            blocks.append("<p>%s</p>" % "\n".join(paragraph))
            paragraph.clear()

    def flush_list():
        if items:
            blocks.append("<ul>%s</ul>" % "".join("<li>%s</li>" % item for item in items))
            items.clear()

    for raw_line in normalized.split("\n"):
        line = raw_line.strip()
        if not line:
            flush_paragraph()
            flush_list()
            continue
        heading = re.match(r"^(#{1,3})\s+(.*)$", line)
        if heading:
            flush_paragraph()
            flush_list()
            blocks.append("<h3>%s</h3>" % inline_markdown(heading.group(2).strip()))
            continue
        bullet = re.match(r"^-\s+(.*)$", line)
        if bullet:
            flush_paragraph()
            items.append(inline_markdown(bullet.group(1).strip()))
            continue
        if items:  # 列表项后的普通行视为列表结束
            flush_list()
        paragraph.append(inline_markdown(line))
    flush_paragraph()
    flush_list()
    return "".join(blocks)


def read_detail_file(path):
    """读取 --detail-file：.md 走 markdown 子集转换，.html 原样使用。"""
    path = Path(path)
    if not path.exists():
        raise ChangelogError("详情文件不存在：%s" % path)
    suffix = path.suffix.lower()
    if suffix not in (".md", ".markdown", ".html", ".htm"):
        raise ChangelogError(
            "详情文件后缀 %r 不支持；--detail-file 只接受 .md（走 markdown 子集）或 .html（原样使用）" % suffix
        )
    try:
        raw = path.read_text(encoding="utf-8")
    except UnicodeDecodeError as exc:
        raise ChangelogError("详情文件不是合法的 UTF-8：%s（%s）" % (path, exc))
    except OSError as exc:
        raise ChangelogError("详情文件读取失败：%s（%s）" % (path, exc))
    if not raw.strip():
        raise ChangelogError("详情文件是空的：%s（不需要详情就别传 --detail-file）" % path)
    if suffix in (".md", ".markdown"):
        try:
            detail = md_to_detail_html(raw)
        except ValueError as exc:
            raise ChangelogError("详情 markdown 转换失败：%s" % exc)
    else:
        detail = raw.strip()
    if not detail.strip():
        raise ChangelogError("详情文件转成 HTML 后为空：%s" % path)
    issues = detail_issues(detail)
    if issues:
        raise ChangelogError("详情文件转出的 HTML 不安全：\n   - " + "\n   - ".join(issues))
    return detail


# ---------------------------------------------------------------------------
# 子命令：add
# ---------------------------------------------------------------------------

def slugify(title, day_text):
    """缺省 detailId：取 title 里的 ASCII 片段；纯中文标题用 update-YYYYMMDD。"""
    ascii_part = "-".join(re.findall(r"[A-Za-z0-9]+", title)).lower().strip("-")
    ascii_part = re.sub(r"-{2,}", "-", ascii_part)
    if not ascii_part or not re.match(r"^[a-z0-9]", ascii_part):
        ascii_part = "update-" + day_text.replace("-", "")
    if not ID_RE.match(ascii_part):
        ascii_part = "update-" + day_text.replace("-", "")
    return ascii_part


def unique_id(base, existing_ids):
    if base not in existing_ids:
        return base
    suffix = 2
    while ("%s-%d" % (base, suffix)) in existing_ids:
        suffix += 1
    return "%s-%d" % (base, suffix)


def normalize_commits(raw_values):
    if not raw_values:
        return []
    commits = []
    for raw in raw_values:
        value = (raw or "").strip().lower()
        if not value:
            raise ChangelogError("--commit 不能是空字符串；请写 git 短 sha，例如 --commit b7e3ed1")
        if not COMMIT_RE.match(value):
            raise ChangelogError(
                "--commit %r 不是 4-40 位十六进制短 sha；请用 git log --oneline 里的前 7 位" % raw
            )
        if value not in commits:
            commits.append(value)
    return commits


def cmd_add(args):
    today = date.today()
    target = resolve_path(args.file)
    entries = load_entries(target)

    for index, entry in enumerate(entries, 1):
        if not isinstance(entry, dict) or not isinstance(entry.get("date"), str):
            raise ChangelogError(
                "现有数据第 %d 条不是带 date 的对象，先运行 check 修好再 add：%s" % (index, target)
            )

    day_text = args.date or today.isoformat()
    try:
        day = parse_date(day_text)
    except ValueError as exc:
        raise ChangelogError("--date 非法：%s\n   提示：用 YYYY-MM-DD，例如按真实提交日期填写" % exc)
    if day > today:
        raise ChangelogError(
            "--date %s 晚于今天 %s；更新日志只记已发生的变更，请改成真实提交日期" % (day_text, today.isoformat())
        )

    title = (args.title or "").strip()
    if not title:
        raise ChangelogError("--title 不能为空；写一句访客能看懂的标题")
    desc = (args.desc or "").strip()
    if not desc:
        raise ChangelogError("--desc 不能为空；写一段话说明这次改了什么")

    tag = (args.tag or "").strip()
    if tag not in ALLOWED_TAGS:
        raise ChangelogError(
            "--tag %r 非法，只能是 %s 之一" % (args.tag, " / ".join(ALLOWED_TAGS))
        )

    existing_ids = {entry.get("detailId") for entry in entries if isinstance(entry, dict)}
    if args.id:
        entry_id = args.id.strip()
        if not ID_RE.match(entry_id):
            raise ChangelogError(
                "--id %r 不合法，必须匹配 ^[a-z0-9][a-z0-9-]*$（小写字母/数字/连字符，字母或数字开头）"
                % args.id
            )
        if entry_id in existing_ids:
            raise ChangelogError(
                "--id %r 已被占用；detailId 是详情页 URL 参数，发布后不得修改，请另取一个" % entry_id
            )
    else:
        entry_id = unique_id(slugify(title, day_text), existing_ids)

    for index, entry in enumerate(entries, 1):
        if entry.get("date") == day_text and (entry.get("title") or "").strip() == title:
            raise ChangelogError(
                "同日同标题已存在：第 %d 条（%s，%s）；同一天同一主题请合并成一条，"
                "确属另一项改动请换个标题" % (index, day_text, entry.get("detailId"))
            )

    detail = None
    if args.detail_file:
        detail = read_detail_file(resolve_path(args.detail_file))
    commits = normalize_commits(args.commit)

    entry = {"date": day_text, "title": title, "tag": tag, "desc": desc, "detailId": entry_id}
    if detail is not None:
        entry["detail"] = detail
    if commits:
        entry["commits"] = commits

    merged = [entry] + list(entries)
    merged.sort(key=lambda item: item.get("date", ""), reverse=True)

    if args.dry_run:
        info("🔍 --dry-run：只打印，不写盘")
        info("   目标文件：%s" % target)
        info("   最终 JSON 条目：")
        info(json.dumps(entry, ensure_ascii=False, indent=2))
        info("   写入后条目总数：%d" % len(merged))
        return 0

    try:
        atomic_write_text(target, dump_entries(merged))
    except OSError as exc:
        raise ChangelogError("写盘失败：%s（%s）" % (target, exc))

    detail_note = "detail %d 字" % len(detail) if detail is not None else "无 detail"
    info("✅ 已写入 %s" % target)
    info(
        "   新增条目：%s ｜ %s ｜ %s ｜ %s ｜ %s ｜ commits %d"
        % (entry["date"], entry["tag"], entry["title"], entry["detailId"], detail_note, len(commits))
    )
    info("   当前条目总数：%d" % len(merged))
    return 0


# ---------------------------------------------------------------------------
# 子命令：set-detail
# ---------------------------------------------------------------------------

def similar_entry_ids(entry_id, existing_ids):
    """给不存在的 detailId 找几个相近候选，方便一眼看出是不是拼错了。"""
    candidates = difflib.get_close_matches(entry_id, sorted(existing_ids), n=5, cutoff=0.3)
    for candidate in sorted(existing_ids):
        if candidate in candidates:
            continue
        if entry_id and (entry_id in candidate or candidate in entry_id):
            candidates.append(candidate)
    return candidates[:5]


def cmd_set_detail(args):
    """给已存在的条目补/改 detail 正文与 commits，不新增条目、不动其它字段。"""
    target = resolve_path(args.file)
    entries = load_entries(target)
    entry_id = (args.id or "").strip()
    if not entry_id:
        raise ChangelogError("--id 不能为空；写要补详情的条目 detailId，例如 --id visual-upgrade")

    existing_ids = [
        entry.get("detailId")
        for entry in entries
        if isinstance(entry, dict) and isinstance(entry.get("detailId"), str)
    ]
    matches = [
        index
        for index, entry in enumerate(entries)
        if isinstance(entry, dict) and entry.get("detailId") == entry_id
    ]
    if not matches:
        similar = similar_entry_ids(entry_id, existing_ids)
        hint = "、".join(similar) if similar else "（没有相近的 detailId）"
        raise ChangelogError(
            "--id %r 不在 %s 里。\n   相近的 detailId：%s\n"
            "   提示：本命令只给已发布的条目补详情、不新增条目；"
            "查看全部 id 用 python -I _tools/changelog.py list --limit 0"
            % (entry_id, target, hint)
        )
    if len(matches) > 1:
        raise ChangelogError(
            "数据里 detailId %r 出现了 %d 次，先运行 python -I _tools/changelog.py check 修好唯一性"
            % (entry_id, len(matches))
        )

    index = matches[0]
    entry = entries[index]
    detail_path = (args.detail_file or "").strip()
    if not detail_path:
        raise ChangelogError("--detail-file 不能为空；详情正文先写成 .md 或 .html 文件再传进来")
    detail = read_detail_file(resolve_path(detail_path))
    commits = normalize_commits(args.commit)

    updated = dict(entry)
    updated["detail"] = detail
    if commits:
        merged_commits = list(entry.get("commits")) if isinstance(entry.get("commits"), list) else []
        seen = {item.lower() for item in merged_commits if isinstance(item, str)}
        for commit in commits:
            if commit not in seen:
                merged_commits.append(commit)
                seen.add(commit)
        updated["commits"] = merged_commits

    if args.dry_run:
        info("🔍 --dry-run：只打印，不写盘")
        info("   目标文件：%s" % target)
        info("   更新后的 JSON 条目：")
        info(json.dumps(updated, ensure_ascii=False, indent=2))
        info("   当前条目总数：%d（不新增条目）" % len(entries))
        return 0

    merged = list(entries)
    merged[index] = updated
    merged.sort(key=lambda item: item.get("date", ""), reverse=True)
    try:
        atomic_write_text(target, dump_entries(merged))
    except OSError as exc:
        raise ChangelogError("写盘失败：%s（%s）" % (target, exc))

    final_commits = updated.get("commits")
    commit_count = len(final_commits) if isinstance(final_commits, list) else 0
    info("✅ 已更新 %s" % target)
    info(
        "   条目：%s ｜ %s ｜ detail %d 字 ｜ commits %d"
        % (entry_id, updated.get("title", "?"), len(detail), commit_count)
    )
    info("   当前条目总数：%d（未新增条目）" % len(merged))
    return 0


# ---------------------------------------------------------------------------
# 子命令：check
# ---------------------------------------------------------------------------

def cmd_check(args):
    target = resolve_path(args.file)
    entries = load_entries(target)
    today = date.today()
    errors, warnings, dated, missing_detail = collect_problems(entries, today)

    info("数据文件：%s" % target)
    info("条目总数：%d" % len(entries))
    if entries:
        tags = Counter(entry.get("tag") for entry in entries if isinstance(entry, dict))
        info("tag 计数：" + " ｜ ".join("%s %d" % (tag, tags.get(tag, 0)) for tag in ALLOWED_TAGS))
        if dated:
            dates = [item[2] for item in dated]
            descending = all(
                current[2] <= previous[2] for previous, current in zip(dated, dated[1:])
            )
            info(
                "日期范围：%s ~ %s（倒序 %s）"
                % (min(dates).isoformat(), max(dates).isoformat(), "✅" if descending else "❌")
            )
        info("无 detail 的历史条目：%d 条（提示：历史条目可暂不补；新条目用 add --detail-file 写入）" % missing_detail)

    for message in warnings:
        warn(message)

    if errors:
        for message in errors:
            print("❌ " + message, file=sys.stderr)
        print("共 %d 处错误，check 未通过。" % len(errors), file=sys.stderr)
        return 1

    info("✅ 全部校验通过")
    return 0


# ---------------------------------------------------------------------------
# 子命令：list
# ---------------------------------------------------------------------------

def cmd_list(args):
    target = resolve_path(args.file)
    entries = load_entries(target)
    limit = args.limit if args.limit is not None else 10
    if limit < 0:
        raise ChangelogError("--limit 不能是负数；0 表示显示全部")
    shown = entries if limit == 0 else entries[:limit]
    if not shown:
        info("（暂无更新条目）")
        return 0

    info("日期        ｜ tag ｜ 标题 ｜ detailId ｜ detail ｜ commits")
    for entry in shown:
        if not isinstance(entry, dict):
            info("（异常条目：不是对象）")
            continue
        detail = entry.get("detail")
        has_detail = "有" if isinstance(detail, str) and detail.strip() else "无"
        commits = entry.get("commits")
        commit_count = len(commits) if isinstance(commits, list) else 0
        info(
            "%s ｜ %s ｜ %s ｜ %s ｜ %s ｜ %d"
            % (
                entry.get("date", "?"),
                entry.get("tag", "?"),
                entry.get("title", "?"),
                entry.get("detailId", "?"),
                has_detail,
                commit_count,
            )
        )
    if limit and len(entries) > len(shown):
        info("（共 %d 条，显示前 %d 条；--limit 0 显示全部）" % (len(entries), len(shown)))
    else:
        info("（共 %d 条）" % len(entries))
    return 0


# ---------------------------------------------------------------------------
# 子命令：audit
# ---------------------------------------------------------------------------

def git_output(arguments):
    """跑 git 并返回 stdout；非 git 仓库/无 git 时返回 None。"""
    try:
        completed = subprocess.run(
            ["git", *arguments],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=120,
        )
    except (OSError, subprocess.SubprocessError):
        return None
    if completed.returncode != 0:
        return None
    return completed.stdout


def in_git_repo():
    output = git_output(["rev-parse", "--is-inside-work-tree"])
    return bool(output and output.strip() == "true")


def collect_entry_commits(entries):
    shas = []
    for entry in entries:
        if not isinstance(entry, dict):
            continue
        commits = entry.get("commits")
        if isinstance(commits, list):
            for sha in commits:
                if isinstance(sha, str) and sha.strip():
                    shas.append(sha.strip().lower())
    return shas


def resolve_since(args, entries):
    if args.since:
        try:
            return parse_date(args.since)
        except ValueError as exc:
            raise ChangelogError("--since 非法：%s\n   提示：用 YYYY-MM-DD，例如 --since 2026-08-11" % exc)
    days = []
    for entry in entries:
        if not isinstance(entry, dict):
            continue
        try:
            days.append(parse_date(entry.get("date")))
        except ValueError:
            continue
    if not days:
        raise ChangelogError(
            "无法从 updates.json 推断 --since（没有可用日期）；请显式指定 --since YYYY-MM-DD"
        )
    return max(days) + timedelta(days=1)


def build_audit_report(since, entries):
    """生成 markdown 报告文本（不含标记行）。"""
    stamp = datetime.now().astimezone().strftime("%Y-%m-%d %H:%M")
    lines = []
    if not in_git_repo():
        lines.append("> 生成于 %s · 未检测到 git 仓库，提交审计已跳过。" % stamp)
        lines.append("")
        lines.append("未收录 0 / 共 0 条（自 %s 起）" % since.isoformat())
        return "\n".join(lines)

    head = (git_output(["log", "-1", "--pretty=format:%h"]) or "").strip() or "（无提交）"
    lines.append("> 生成于 %s · 最新提交 %s · ✅ 已收录 / ⬜ 待收录" % (stamp, head))
    lines.append("")
    lines.append("| 日期 | 提交 | 摘要 | 收录 |")
    lines.append("|---|---|---|---|")

    collected = collect_entry_commits(entries)
    raw = git_output(
        ["log", "--since=%s 00:00:00" % since.isoformat(), "--date=short", "--pretty=format:%h%x1f%ad%x1f%s"]
    ) or ""
    commits = []
    for line in raw.splitlines():
        parts = line.split("\x1f")
        if len(parts) != 3:
            continue
        short, day, subject = (part.strip() for part in parts)
        if len(day) != 10 or day < since.isoformat():  # git --since 的时区边界可能多带一天
            continue
        commits.append((short, day, subject))

    missing = 0
    for short, day, subject in commits:
        recorded = any(sha and (sha.startswith(short.lower()) or short.lower().startswith(sha)) for sha in collected)
        if not recorded:
            missing += 1
        lines.append(
            "| %s | %s | %s | %s |" % (day, short, subject.replace("|", "\\|"), "✅" if recorded else "⬜")
        )
    if not commits:
        lines.append("| — | — | 该区间没有提交 | — |")
    lines.append("")
    lines.append("未收录 %d / 共 %d 条（自 %s 起）" % (missing, len(commits), since.isoformat()))

    porcelain = git_output(["status", "--porcelain"]) or ""
    dirty = [line for line in porcelain.splitlines() if line.strip()]
    if dirty:
        lines.append("")
        lines.append("工作区另有 %d 个未提交改动，尚未进更新日志。" % len(dirty))
    return "\n".join(lines)


def replace_audit_block(doc_path, report):
    """只替换两个标记之间（不含标记行）的字节，其余内容与行尾原样保留。"""
    doc_path = Path(doc_path)
    if not doc_path.exists():
        raise ChangelogError(
            "审计文档不存在：%s\n   提示：先建好文档，并在要更新的区块放入两行标记：\n"
            "   <!-- changelog:audit begin -->\n   <!-- changelog:audit end -->" % doc_path
        )
    try:
        data = doc_path.read_bytes()
    except OSError as exc:
        raise ChangelogError("审计文档读取失败：%s（%s）" % (doc_path, exc))

    begin_positions = [match.start() for match in re.finditer(re.escape(AUDIT_BEGIN), data)]
    end_positions = [match.start() for match in re.finditer(re.escape(AUDIT_END), data)]
    marker_hint = (
        "\n   提示：标记缺失或重复。文档里必须恰好各有一行：\n"
        "   <!-- changelog:audit begin --> … <!-- changelog:audit end -->"
    )
    if len(begin_positions) != 1 or len(end_positions) != 1:
        raise ChangelogError(
            "审计标记数量不对（begin %d 个、end %d 个）：%s%s"
            % (len(begin_positions), len(end_positions), doc_path, marker_hint)
        )
    begin_pos, end_pos = begin_positions[0], end_positions[0]
    if begin_pos >= end_pos:
        raise ChangelogError("审计标记顺序不对（end 在 begin 之前）：%s%s" % (doc_path, marker_hint))

    begin_line_end = data.find(b"\n", begin_pos)
    if begin_line_end < 0:
        raise ChangelogError("审计 begin 标记所在行没有换行，无法追加内容：%s%s" % (doc_path, marker_hint))
    end_line_start = data.rfind(b"\n", 0, end_pos)
    end_line_start = 0 if end_line_start < 0 else end_line_start + 1

    eol = b"\r\n" if data[begin_line_end - 1:begin_line_end + 1] == b"\r\n" else b"\n"
    block = report.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    block_bytes = eol.join(line.encode("utf-8") for line in block) + eol
    new_data = data[:begin_line_end + 1] + block_bytes + data[end_line_start:]

    try:
        atomic_write_bytes(doc_path, new_data)
    except OSError as exc:
        raise ChangelogError("审计文档写入失败：%s（%s）" % (doc_path, exc))
    return doc_path


def cmd_audit(args):
    entries = load_entries(resolve_path(args.file))
    since = resolve_since(args, entries)
    report = build_audit_report(since, entries)
    if not args.write:
        info(report)
        return 0
    doc_path = resolve_path(args.doc)
    replace_audit_block(doc_path, report)
    info("✅ 已更新 %s（只替换 audit 标记之间的内容，其余字节与行尾未变）" % doc_path)
    return 0


# ---------------------------------------------------------------------------
# 入口
# ---------------------------------------------------------------------------

EPILOG = """\
示例：
  # 看一眼最近 5 条
  python -I _tools/changelog.py list --limit 5

  # 新增一条（详情先写成 markdown，自动转 h3/p/ul/li/strong/code/a）
  python -I _tools/changelog.py add --tag 新增 --title "冬季更新" \\
      --desc "一句话说清访客能看到什么" --detail-file _work/winter-update.md \\
      --commit abc1234 --commit def5678

  # 只看将要写入的 JSON，不碰数据文件
  python -I _tools/changelog.py add --dry-run --tag 修复 --title "死链修复" --desc "..."

  # 给已发布的条目补详情（不新增条目、不动 date/title/tag/desc/detailId）
  python -I _tools/changelog.py set-detail --id visual-upgrade \\
      --detail-file _work/visual-upgrade.md --commit db52897

  # 校验整份数据 / 审计漏记提交
  python -I _tools/changelog.py check
  python -I _tools/changelog.py audit
  python -I _tools/changelog.py audit --write

约定：UTF-8、LF、indent=2、ensure_ascii=False、末尾一个换行、date 倒序；
写盘全是原子写（临时文件 + os.replace），失败不留残件。
"""


def build_parser():
    parser = argparse.ArgumentParser(
        prog="changelog.py",
        description="QmlmReader 更新日志维护工具：新增/补详情/校验/列出 data/updates.json，并审计漏记提交。",
        epilog=EPILOG,
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    subparsers = parser.add_subparsers(dest="command", metavar="{add,set-detail,check,list,audit}")

    add_parser = subparsers.add_parser("add", help="新增一条更新")
    add_parser.add_argument("--date", help="日期 YYYY-MM-DD，默认今天，不得晚于今天")
    add_parser.add_argument("--title", required=True, help="标题")
    add_parser.add_argument("--tag", required=True, help="重要 / 新增 / 优化 / 修复")
    add_parser.add_argument("--desc", required=True, help="一段话简介")
    add_parser.add_argument("--id", help="detailId，缺省按 title 的 ASCII 片段生成，冲突自动加 -2/-3")
    add_parser.add_argument("--detail-file", help="详情源文件：.md 走 markdown 子集，.html 原样使用")
    add_parser.add_argument("--commit", action="append", default=[], help="短 sha，可重复")
    add_parser.add_argument("--file", default=str(DEFAULT_DATA), help="数据文件，默认 data/updates.json")
    add_parser.add_argument("--dry-run", action="store_true", help="只打印最终 JSON 条目，不写盘")
    add_parser.set_defaults(func=cmd_add)

    set_parser = subparsers.add_parser("set-detail", help="给已存在条目补/改详情正文（不新增条目）")
    set_parser.add_argument("--id", required=True, help="要补详情的条目 detailId（必须已存在）")
    set_parser.add_argument("--detail-file", required=True, help="详情源文件：.md 走 markdown 子集，.html 原样使用")
    set_parser.add_argument("--commit", action="append", default=[], help="短 sha，可重复；追加进该条目的 commits（去重）")
    set_parser.add_argument("--file", default=str(DEFAULT_DATA), help="数据文件，默认 data/updates.json")
    set_parser.add_argument("--dry-run", action="store_true", help="只打印更新后的 JSON 条目，不写盘")
    set_parser.set_defaults(func=cmd_set_detail)

    check_parser = subparsers.add_parser("check", help="校验整份数据")
    check_parser.add_argument("--file", default=str(DEFAULT_DATA), help="数据文件，默认 data/updates.json")
    check_parser.set_defaults(func=cmd_check)

    list_parser = subparsers.add_parser("list", help="列出更新条目")
    list_parser.add_argument("--limit", type=int, default=10, help="显示条数，默认 10；0 表示全部")
    list_parser.add_argument("--file", default=str(DEFAULT_DATA), help="数据文件，默认 data/updates.json")
    list_parser.set_defaults(func=cmd_list)

    audit_parser = subparsers.add_parser("audit", help="审计自上次更新以来未收录的提交")
    audit_parser.add_argument("--since", help="起始日期 YYYY-MM-DD，默认 updates.json 最新日期 + 1 天")
    audit_parser.add_argument("--doc", default=str(DEFAULT_DOC), help="审计文档，默认 doc/audit/README.md")
    audit_parser.add_argument("--file", default=str(DEFAULT_DATA), help="数据文件，默认 data/updates.json")
    audit_parser.add_argument("--write", action="store_true", help="把报告写回 --doc 的 audit 标记区")
    audit_parser.set_defaults(func=cmd_audit)

    return parser


def main(argv=None):
    _wrap_std_streams()
    parser = build_parser()
    args = parser.parse_args(argv)
    if not getattr(args, "func", None):
        parser.print_help()
        return 2
    try:
        return args.func(args)
    except ChangelogError as exc:
        print("❌ " + str(exc), file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
