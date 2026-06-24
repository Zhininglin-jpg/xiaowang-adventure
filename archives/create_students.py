#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
批量创建学生账号工具

使用方法:
    python create_students.py                    # 交互式创建
    python create_students.py --class 1 --count 50  # 自动创建1班50个学生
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
    print('  Current Account Statistics')
    print('=' * 50)

    cursor.execute('SELECT role, COUNT(*) FROM users GROUP BY role')
    stats = dict(cursor.fetchall())
    print(f'  Teachers: {stats.get("teacher", 0)}')
    print(f'  Students: {stats.get("student", 0)}')

    cursor.execute('SELECT class, COUNT(*) FROM users WHERE role = "student" GROUP BY class')
    class_stats = cursor.fetchall()
    if class_stats:
        print('\n  By Class:')
        for class_num, count in class_stats:
            print(f'    Class {class_num}: {count} students')

    conn.close()


def main():
    parser = argparse.ArgumentParser(description='Batch create student accounts')
    parser.add_argument('--class', dest='class_num', help='Class number, e.g., 1')
    parser.add_argument('--count', type=int, help='Number of students')
    parser.add_argument('--start', type=int, default=1, help='Starting student number (default: 1)')
    parser.add_argument('--grade', default='7', help='Grade (default: 7)')
    parser.add_argument('--password', default=DEFAULT_PASSWORD, help='Initial password (default: 123456)')

    args = parser.parse_args()

    print('=' * 50)
    print('  Student Account Batch Creation Tool')
    print('=' * 50)

    # Show current stats
    print_stats()

    # If args provided, create directly
    if args.class_num and args.count:
        print(f'\nCreating {args.count} student accounts for Class {args.class_num}...')
        created, skipped = batch_create(args.class_num, args.count, args.start,
                                        args.grade, args.password)

        if created:
            print(f'Success: {len(created)} accounts created')
            print(f'  Usernames: {created[0]} ~ {created[-1]}')
        if skipped:
            print(f'Skipped (already exists): {len(skipped)} accounts')

    else:
        # Interactive mode
        print('\nInteractive Mode\n')

        class_num = input('Enter class number (e.g., 1 for Class 1): ').strip()
        if not class_num:
            print('Error: class number cannot be empty')
            return

        count = input('Enter number of students: ').strip()
        if not count or not count.isdigit():
            print('Error: please enter a valid number')
            return

        start = input(f'Enter starting number (default: 1): ').strip()
        start_no = int(start) if start.isdigit() else 1

        password = input(f'Enter initial password (default: {DEFAULT_PASSWORD}): ').strip()
        if not password:
            password = DEFAULT_PASSWORD

        confirm = input(f'\nCreate {count} student accounts for Class {class_num}? (y/N): ')
        if confirm.lower() != 'y':
            print('Cancelled')
            return

        print('\nCreating...')
        created, skipped = batch_create(class_num, int(count), start_no, '7', password)

        if created:
            print(f'Success: {len(created)} accounts created')
            print(f'  Usernames: {created[0]} ~ {created[-1]}')
            print(f'  Password: {password}')
        if skipped:
            print(f'Skipped (already exists): {len(skipped)} accounts')

    # Show updated stats
    print_stats()

    print('\n' + '=' * 50)
    print('  Tip: All students share the same initial password')
    print('=' * 50)


if __name__ == '__main__':
    main()
