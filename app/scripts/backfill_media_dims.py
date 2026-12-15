#!/usr/bin/env python3
"""回填 files.width/height：按网盘/聊天实际显示的图（有预览图用预览图，否则原图）写入像素尺寸。
运行：docker exec lan-chat python /app/scripts/backfill_media_dims.py
"""
import sqlite3
import sys
from pathlib import Path

APP_DIR = Path(__file__).resolve().parents[1]
if str(APP_DIR) not in sys.path:
    sys.path.insert(0, str(APP_DIR))

import main  # noqa: E402


def run():
    con = sqlite3.connect(main.DB_PATH)
    con.row_factory = sqlite3.Row
    rows = con.execute(
        "SELECT id, kind, path, preview_path, width, height FROM files "
        "WHERE deleted=0 AND (width IS NULL OR height IS NULL) AND kind IN ('image','video')"
    ).fetchall()
    ok = fail = 0
    for r in rows:
        target = main.DATA_DIR / (r['preview_path'] or r['path'])
        w, h = main.measure_image_dims(target)
        if w and h:
            con.execute('UPDATE files SET width=?, height=? WHERE id=?', (w, h, r['id']))
            ok += 1
        else:
            fail += 1
    con.commit()
    con.close()
    print(f'完成: 回填 {ok} 个，读不出尺寸 {fail} 个，候选 {len(rows)} 个')


if __name__ == '__main__':
    run()
