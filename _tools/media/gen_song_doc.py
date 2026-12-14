#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成 doc/materials/music.md 的曲目总表（事实源：data/red-songs.json）。

用法：
  python _tools/media/gen_song_doc.py           # 重写表格段
  python _tools/media/gen_song_doc.py --check   # 只校验 JSON，不写文件

表格由 <!-- SONG-TABLE:BEGIN --> 与 <!-- SONG-TABLE:END --> 包裹，重跑幂等。
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
JSON_PATH = ROOT / "data" / "red-songs.json"
DOC_PATH = ROOT / "doc" / "materials" / "music.md"
BEGIN = "<!-- SONG-TABLE:BEGIN -->"
END = "<!-- SONG-TABLE:END -->"

TIER_TITLE = {
    "A": "A 级 · 核心必收（40 首）",
    "B": "B 级 · 拓展（63 首）",
    "C": "C 级 · 国际共运与苏联歌曲（29 首）",
    "D": "D 级 · 样板戏与歌剧选段（16 首）",
}


def cell(text):
    text = (text or "").replace("|", "\\|").replace("\n", " ")
    return text if text else "—"


def status(song):
    if song.get("onPage") and song.get("inIndex"):
        return "页面+索引"
    if song.get("onPage"):
        return "页面（索引缺）"
    return "待采"


def render_tables(data):
    lines = []
    songs = data["songs"]
    for tier in ("A", "B", "C", "D"):
        group = [s for s in songs if s.get("tier") == tier]
        lines.append(f"### {TIER_TITLE[tier]}\n")
        lines.append("| # | 歌名 | 年代 | 词 | 曲 | 体裁 | 首句 | 状态 |")
        lines.append("|---|---|---|---|---|---|---|---|")
        for i, s in enumerate(group, 1):
            lines.append(
                "| {n} | **{title}** | {year} | {ly} | {co} | {genre} | {first} | {st} |".format(
                    n=i,
                    title=cell(s.get("title")),
                    year=cell(s.get("year")),
                    ly=cell(s.get("lyricist")),
                    co=cell(s.get("composer")),
                    genre=cell(s.get("genre")),
                    first=cell(s.get("firstLine")),
                    st=status(s),
                )
            )
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def check(data):
    songs = data["songs"]
    ids = [s["id"] for s in songs]
    problems = []
    if len(ids) != len(set(ids)):
        problems.append("存在重复 id")
    for s in songs:
        for key in ("id", "title", "tier", "era"):
            if not s.get(key):
                problems.append(f"{s.get('id')} 缺字段 {key}")
    by_tier = {}
    for s in songs:
        by_tier[s["tier"]] = by_tier.get(s["tier"], 0) + 1
    on_page = sum(1 for s in songs if s.get("onPage"))
    in_index = sum(1 for s in songs if s.get("inIndex"))
    print(f"total={len(songs)} tiers={by_tier} onPage={on_page} inIndex={in_index}")
    if problems:
        print("PROBLEMS:", problems)
        return 1
    print("JSON OK")
    return 0


def main():
    data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    if "--check" in sys.argv[1:]:
        sys.exit(check(data))
    check(data)
    tables = render_tables(data)
    text = DOC_PATH.read_text(encoding="utf-8")
    block = f"{BEGIN}\n\n{tables}\n{END}\n"
    if BEGIN in text and END in text:
        head, rest = text.split(BEGIN, 1)
        _, tail = rest.split(END, 1)
        text = head + block + tail.lstrip("\n")
    else:
        text = text.rstrip() + "\n\n" + block
    DOC_PATH.write_text(text, encoding="utf-8")
    print(f"wrote {DOC_PATH.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
