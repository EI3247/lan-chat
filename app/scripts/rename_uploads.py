#!/usr/bin/env python3
"""把 data/uploads 里 UUID 命名的历史文件改回原始文件名。

新版上传逻辑直接使用用户上传时的原始文件名（同名追加 " (1)"、" (2)"…），
本脚本用于把旧版本留下的 UUID 文件一次性改名，并同步 files 表的
stored_name 与 path。

运行方式（容器内执行，与 backfill_video_previews.py 相同）：
    docker compose stop lan-chat
    docker compose run --rm --entrypoint python lan-chat /app/scripts/rename_uploads.py
    docker compose start lan-chat

或容器运行中直接执行（SQLite 有写锁，冲突概率极低，但建议先停容器）：
    docker exec lan-chat python /app/scripts/rename_uploads.py
"""
import re
import sqlite3
import sys
from pathlib import Path

APP_DIR = Path(__file__).resolve().parents[1]
if str(APP_DIR) not in sys.path:
    sys.path.insert(0, str(APP_DIR))

import main  # noqa: E402

UUID_STORED = re.compile(r'^[0-9a-f]{32}(\.[^.]*)?$')


def run():
    uploads = main.UPLOADS_DIR
    con = sqlite3.connect(main.DB_PATH)
    con.row_factory = sqlite3.Row
    rows = con.execute(
        'SELECT id, original_name, stored_name FROM files '
        'WHERE deleted=0 ORDER BY created_at, id'
    ).fetchall()

    used = {p.name for p in uploads.iterdir() if p.is_file()}
    renamed = skipped = missing = 0
    for r in rows:
        stored = r['stored_name'] or ''
        if not UUID_STORED.match(stored):
            skipped += 1
            continue
        src = uploads / stored
        if not src.is_file():
            missing += 1
            print(f'[缺失] {stored} <- {r["original_name"]}')
            continue
        stem, ext = main.public_name_parts(r['original_name'])
        candidate = f'{stem}{ext}'
        i = 1
        while candidate in used:
            candidate = f'{stem} ({i}){ext}'
            i += 1
        if candidate == stored:
            skipped += 1
            continue
        src.rename(uploads / candidate)
        used.discard(stored)
        used.add(candidate)
        con.execute('UPDATE files SET stored_name=?, path=? WHERE id=?',
                    (candidate, f'uploads/{candidate}', r['id']))
        renamed += 1
        print(f'{stored} -> {candidate}')

    con.commit()
    con.close()
    print(f'\n完成: 重命名 {renamed} 个，跳过 {skipped} 个，缺失 {missing} 个')


if __name__ == '__main__':
    run()
