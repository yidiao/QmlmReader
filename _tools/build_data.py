#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""校验站点直接读取的目录、链接和下载资源。"""

import argparse
import json
import re
import unicodedata
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent

INPUTS = {
    "articles": ROOT / "data" / "articles.json",
    "collections": ROOT / "data" / "collections.json",
    "gallery": ROOT / "data" / "gallery.json",
    "rectify": ROOT / "data" / "rectify.json",
    "columns": ROOT / "data" / "international-columns.json",
    "downloads": ROOT / "downloads" / "manifest.unified.json",
}

VALID_AUTHORS = {"marx", "engels", "lenin", "stalin", "mao"}
VALID_TYPES = {"philosophy", "economics", "politics", "party", "military", "culture"}
VALID_PRIORITIES = {1, 2, 3, 4, 5}


def load_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def norm_title(value):
    """标题比对用：去掉空白与中英文标点，避免书名号/问号差异造成误判。"""
    text = unicodedata.normalize("NFKC", value or "")
    return re.sub(r"[\s·、，。：；！？“”‘’()（）《》〈〉—\-…,.:;!?\"'/]", "", text).lower()


def check_paths(entries, directory, source, errors):
    root = ROOT / directory
    for entry in entries:
        file = entry.get("file") or ""
        url = urlsplit(file)
        path = (root / unquote(url.path)).resolve()
        if not file or url.scheme or url.netloc or not path.is_relative_to(root) or not path.is_file():
            errors.append(f"{source} 文件不存在或路径无效: {file!r}")


def check_articles(articles, collections):
    errors = []
    slugs = set()
    collection_ids = {c["id"] for c in collections}

    for article in articles:
        slug = article.get("slug")
        if not slug:
            errors.append("文章缺少 slug")
            continue
        if slug in slugs:
            errors.append(f"重复 slug: {slug}")
        slugs.add(slug)

        if article.get("authorKey") not in VALID_AUTHORS:
            errors.append(f"非法 authorKey: {article.get('authorKey')} ({slug})")

        if article.get("type") not in VALID_TYPES:
            errors.append(f"非法 type: {article.get('type')} ({slug})")

        if article.get("priority") not in VALID_PRIORITIES:
            errors.append(f"非法 priority: {article.get('priority')} ({slug})")

        for cid in article.get("collections", []):
            if cid not in collection_ids:
                errors.append(f"合集不存在: {cid} ({slug})")

    article_by_slug = {a["slug"]: a for a in articles if a.get("slug")}

    for coll in collections:
        ready_titles = {}
        for index, item in enumerate(coll.get("articles", []), 1):
            s = item.get("slug")
            title = item.get("title", "")
            status = item.get("status")
            if status == "ready" and not s:
                errors.append(f"合集 {coll['id']} 第 {index} 条标记 ready 但缺少 slug: {title}")
            if s is None:
                continue
            # collections 里的 slug 是带作者目录的路径，例如 Mao/shi-jian-lun
            short_slug = s.split("/")[-1]
            if short_slug not in slugs:
                errors.append(f"合集 {coll['id']} 引用了未知 slug: {s}")
                continue
            article = article_by_slug.get(short_slug) or {}
            if norm_title(article.get("title")) != norm_title(title):
                errors.append(
                    f"合集 {coll['id']} 第 {index} 条标题与 slug 落地文章不一致: "
                    f"{title!r} → {s!r}（实际 {article.get('title')!r}）"
                )
            if status == "ready" and article.get("ready") is not True:
                errors.append(f"合集 {coll['id']} 第 {index} 条标记 ready 但文章未发布: {title}")
            if status == "ready":
                ready_titles[norm_title(title)] = title

        # 反向核对：文章声明属于该合集且已发布，合集就必须把它列为 ready，且不能列出未声明的条目
        declared = {}
        for article in articles:
            if article.get("ready") is True and coll["id"] in article.get("collections", []):
                declared[norm_title(article.get("title"))] = article.get("title")
        for key in sorted(set(declared) - set(ready_titles)):
            errors.append(f"合集 {coll['id']} 缺少已发布条目: {declared[key]}")
        for key in sorted(set(ready_titles) - set(declared)):
            errors.append(f"合集 {coll['id']} 条目未被文章声明: {ready_titles[key]}")

    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="校验数据源（默认）")
    parser.add_argument("--write", action="store_true", help="兼容旧构建命令，当前执行同一校验")
    parser.parse_args()
    try:
        data = {key: load_json(path) for key, path in INPUTS.items()}
    except (OSError, ValueError) as error:
        parser.exit(1, f"读取数据失败：{error}\n")

    errors = check_articles(data["articles"], data["collections"])
    check_paths((entry for entry in data["articles"] if entry.get("ready")), "html", "已发布文章", errors)
    for key in ("gallery", "rectify", "columns"):
        check_paths(data[key], "html", key, errors)
    for key in ("articles", "rectify"):
        check_paths(data["downloads"][key], "html", f"下载目录 {key}", errors)
    check_paths((entry for entry in data["downloads"]["posters"] if not entry.get("link")),
                "downloads/posters", "海报 ZIP", errors)
    if errors:
        print("校验失败：")
        for e in errors:
            print(" -", e)
        parser.exit(1)
    print("站点目录、文章和下载资源校验通过。")


if __name__ == "__main__":
    main()
