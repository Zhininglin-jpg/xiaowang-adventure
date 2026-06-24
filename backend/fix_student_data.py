#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🚑 直接修复学生画像数据 - 双击运行即可"""

import sqlite3
import json
import hashlib
from datetime import datetime


def _gen_id(prefix):
    import random
    return f'{prefix}_{int(datetime.now().timestamp())}_{random.randint(1000, 9999)}'


conn = sqlite3.connect('database.db')
cursor = conn.cursor()

user_id = 'demo_student_1'

print('=' * 60)
print('  学生画像数据修复工具')
print('=' * 60)

# 1. 查看当前数据
cursor.execute('SELECT COUNT(*) FROM quiz_results WHERE user_id = ?', (user_id,))
old_count = cursor.fetchone()[0]
print(f'\n修复前 quiz_results 数量: {old_count}')

cursor.execute('SELECT COUNT(*) FROM wrong_questions WHERE user_id = ?', (user_id,))
wrong_count = cursor.fetchone()[0]
print(f'错题数量: {wrong_count}')

if old_count > 0:
    print('\n⚠️  已有练习数据，是否先删除重来？(y/n)')
    choice = input().strip().lower()
    if choice == 'y':
        cursor.execute('DELETE FROM quiz_results WHERE user_id = ?', (user_id,))
        print('  已删除旧数据')

# 2. 生成 6 个单元的练习记录
units = [
    ('第一单元 探寻互联网新世界', 8, 10),
    ('第二单元 直播网络我来建', 7, 10),
    ('第三单元 便捷的互联网服务', 9, 10),
    ('第四单元 校园活动线上展', 6, 10),
    ('第五单元 互联网创新应用', 7, 10),
    ('第六单元 共同守护互联网', 8, 10),
]

for unit_name, score, total in units:
    quiz_id = _gen_id('quiz')
    dimension_stats = {unit_name[:4]: {'ok': score, 'total': total}}

    cursor.execute('''
        INSERT INTO quiz_results (id, user_id, unit, mode, score, total, dimension_stats, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        quiz_id,
        user_id,
        unit_name,
        'unit',
        score,
        total,
        json.dumps(dimension_stats),
        datetime.now().isoformat()
    ))
    print(f'✅ 已创建: {unit_name} (得分 {score}/{total})')

conn.commit()

# 3. 验证修复结果
cursor.execute('SELECT COUNT(*) FROM quiz_results WHERE user_id = ?', (user_id,))
new_count = cursor.fetchone()[0]
print(f'\n修复后 quiz_results 数量: {new_count}')

cursor.execute('SELECT SUM(score), SUM(total) FROM quiz_results WHERE user_id = ?', (user_id,))
row = cursor.fetchone()
avg = round(row[0] / row[1] * 100) if row[1] > 0 else 0
print(f'总正确率: {avg}% ({row[0]}/{row[1]})')

conn.close()

print('\n' + '=' * 60)
print('  ✅ 修复完成！')
print('  👉 现在刷新学生画像页面，数据就出来了！')
print('=' * 60)
input('\n按回车退出...')
