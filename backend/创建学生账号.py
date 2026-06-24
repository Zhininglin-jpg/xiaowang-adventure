#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
批量创建学生账号工具

使用方法:
    python 创建学生账号.py                    # 交互式创建
    python 创建学生账号.py --class 1 --count 50  # 自动创建1班50个学生
"""

import sqlite3
import hashlib
import argparse
from datetime import datetime

DB_PATH = 'database.db'
DEFAULT_PASSWORD = '123456'


def hash_password(password: str) -> str:
    """SHA-256 密码哈希"""
    return hashlib.sha256(password.encode('utf-8')).hexdigest()


def create_student(class_num: str, student_no: int, grade: str = '7',
                   password: str = DEFAULT_PASSWORD) -> dict:
    """创建单个学生账号"""
    username = f's{class_num}{student_no:02d}'       # 例如: s101, s102
    nickname = f'{class_num}班{student_no}号学生'
    user_id = f'student_{class_num}_{student_no}_{int(datetime.now().timestamp())}'

    return {
        'id': user_id,
        'username': username,
        'nickname': nickname,
        'password': hash_password(password),
        'role': 'student',
        'grade': grade,
        'class': class_num,
        'created_at': datetime.now().isoformat()
    }


def batch_create(class_num: str, count: int, start_no: int = 1,
                 grade: str = '7', password: str = DEFAULT_PASSWORD):
    """批量创建学生账号"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    created = []
    skipped = []

    for i in range(start_no, start_no + count):
        student = create_student(class_num, i, grade, password)

        # 检查用户名是否已存在
        cursor.execute('SELECT id FROM users WHERE username = ?', (student['username'],))
        if cursor.fetchone():
            skipped.append(student['username'])
            continue

        # 插入新用户
        cursor.execute('''
            INSERT INTO users (id, username, nickname, password, role, grade, class, created_at)
            VALUES (:id, :username, :nickname, :password, :role, :grade, :class, :created_at)
        ''', student)

        created.append(student['username'])

    conn.commit()
    conn.close()

    return created, skipped


def print_stats():
    """显示当前账号统计"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    print('\n' + '=' * 50)
    print('📊 当前账号统计')
    print('=' * 50)

    cursor.execute('SELECT role, COUNT(*) FROM users GROUP BY role')
    stats = dict(cursor.fetchall())
    print(f'  教师账号: {stats.get("teacher", 0)} 个')
    print(f'  学生账号: {stats.get("student", 0)} 个')

    cursor.execute('SELECT class, COUNT(*) FROM users WHERE role = "student" GROUP BY class')
    class_stats = cursor.fetchall()
    if class_stats:
        print('\n  按班级统计:')
        for class_num, count in class_stats:
            print(f'    {class_num}班: {count} 人')

    conn.close()


def main():
    parser = argparse.ArgumentParser(description='批量创建学生账号')
    parser.add_argument('--class', dest='class_num', help='班级号，如: 1')
    parser.add_argument('--count', type=int, help='学生数量')
    parser.add_argument('--start', type=int, default=1, help='起始学号（默认: 1）')
    parser.add_argument('--grade', default='7', help='年级（默认: 7）')
    parser.add_argument('--password', default=DEFAULT_PASSWORD, help='初始密码（默认: 123456）')

    args = parser.parse_args()

    print('🎓 学生账号批量创建工具')
    print('=' * 50)

    # 显示当前统计
    print_stats()

    # 如果提供了参数，直接创建
    if args.class_num and args.count:
        print(f'\n🚀 正在创建 {args.class_num}班 {args.count} 个学生账号...')
        created, skipped = batch_create(args.class_num, args.count, args.start,
                                        args.grade, args.password)

        if created:
            print(f'✅ 创建成功: {len(created)} 个账号')
            print(f'   账号范围: {created[0]} ~ {created[-1]}')
        if skipped:
            print(f'⚠️  已跳过（已存在）: {len(skipped)} 个账号')

    else:
        # 交互式模式
        print('\n📝 交互式创建模式\n')

        class_num = input('请输入班级号（如 1 表示1班）: ').strip()
        if not class_num:
            print('❌ 班级号不能为空')
            return

        count = input('请输入学生数量: ').strip()
        if not count or not count.isdigit():
            print('❌ 请输入有效的数字')
            return

        start = input(f'请输入起始学号（默认: 1）: ').strip()
        start_no = int(start) if start.isdigit() else 1

        password = input(f'请输入初始密码（默认: {DEFAULT_PASSWORD}）: ').strip()
        if not password:
            password = DEFAULT_PASSWORD

        confirm = input(f'\n确认创建 {class_num}班 {count} 个学生账号? (y/N): ')
        if confirm.lower() != 'y':
            print('已取消')
            return

        print(f'\n🚀 正在创建...')
        created, skipped = batch_create(class_num, int(count), start_no, '7', password)

        if created:
            print(f'✅ 创建成功: {len(created)} 个账号')
            print(f'   登录账号: {created[0]} ~ {created[-1]}')
            print(f'   初始密码: {password}')
        if skipped:
            print(f'⚠️  已跳过（已存在）: {len(skipped)} 个账号')

    # 显示更新后的统计
    print_stats()

    print('\n' + '=' * 50)
    print('💡 提示: 所有学生账号初始密码相同，建议登录后修改')
    print('=' * 50)


if __name__ == '__main__':
    main()
