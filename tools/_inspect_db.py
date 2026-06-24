import sqlite3
import os

def inspect_db(path, name):
    print(f'=== {name} ===')
    print(f'路径: {path}')
    print(f'文件大小: {os.path.getsize(path) / 1024 / 1024:.2f} MB')
    try:
        conn = sqlite3.connect(path)
        cursor = conn.cursor()

        # 获取所有表
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
        tables = [r[0] for r in cursor.fetchall()]
        print(f'表数量: {len(tables)}')
        print(f'表名: {tables}')

        # 每个表的记录数
        for table in tables:
            try:
                cursor.execute(f'SELECT COUNT(*) FROM {table}')
                count = cursor.fetchone()[0]
                print(f'  {table}: {count} 条记录')

                # 显示前2条样例数据
                if count > 0:
                    cursor.execute(f'PRAGMA table_info({table})')
                    cols = [c[1] for c in cursor.fetchall()]
                    cursor.execute(f'SELECT * FROM {table} LIMIT 2')
                    rows = cursor.fetchall()
                    for row in rows:
                        print(f'    -> {dict(zip(cols[:3], row[:3]))}...')
            except Exception as e:
                print(f'  {table}: 错误 - {e}')

        conn.close()
    except Exception as e:
        print(f'错误: {e}')
    print()

inspect_db('backend/database.db', '1. backend/database.db')
inspect_db('data/learning_platform.db', '2. data/learning_platform.db')
inspect_db('04_database/knowledge_base.db', '3. 04_database/knowledge_base.db')
