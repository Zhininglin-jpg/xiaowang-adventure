import os
import glob
import re

print('=== 前端页面引用根目录文件的详情 ===')
for html in glob.glob('frontend/*.html'):
    with open(html, 'r', encoding='utf-8') as f:
        content = f.read()
        # 检查是否有 '../' 开头的链接
        pattern = r'["\']\.\./([^"\']+)'
        links = re.findall(pattern, content)
        if links:
            print(f'{html}:')
            for link in sorted(set(links)):
                print(f'  -> ../{link}')
print()

# 检查两个 book-tree-map.html 的具体差异
print('=== book-tree-map.html 内容差异检查 ===')
with open('book-tree-map.html', 'r', encoding='utf-8') as f1, open('frontend/book-tree-map.html', 'r', encoding='utf-8') as f2:
    c1, c2 = f1.read(), f2.read()
    if c1 == c2:
        print('两个文件内容完全相同')
    else:
        print(f'根目录版本: {len(c1)} 字符')
        print(f'frontend版本: {len(c2)} 字符')
        import difflib
        diff_count = sum(1 for line in difflib.unified_diff(c1.split('\n'), c2.split('\n'), n=0))
        print(f'差异行数: 约 {diff_count//2} 处')
print()

# 检查后端是否正常使用 database.db
print('=== 后端数据库使用检查 ===')
with open('backend/server.js', 'r', encoding='utf-8') as f:
    content = f.read()
    for db_name in ['database.db', 'learning_platform.db', 'knowledge_base.db']:
        if db_name in content:
            print(f'[OK] server.js 引用了 {db_name}')
        else:
            print(f'[--] server.js 未引用 {db_name}')
print()

# 检查 data.js 中的题目与数据库是否重复
print('=== 题库数据重复检查 ===')
import sqlite3
conn = sqlite3.connect('backend/database.db')
cursor = conn.cursor()
cursor.execute('SELECT COUNT(*) FROM questions')
db_count = cursor.fetchone()[0]
conn.close()

# 简单检查 data.js 中的题目数量
with open('frontend/js/data.js', 'r', encoding='utf-8') as f:
    content = f.read()
    # 匹配 quizData 中的题目数量
    import re
    pattern = r'id:\s*\d+,'
    matches = re.findall(pattern, content)
    print(f'data.js 中题目: {len(matches)} 道')
    print(f'database.db 中题目: {db_count} 道')
    if len(matches) == db_count and len(matches) > 0:
        print('[!!] 严重重复！题库同时存在于 data.js 和 database.db')
print()

# 检查 node_modules 是否在 gitignore
print('=== .gitignore 检查 ===')
if os.path.exists('.gitignore'):
    with open('.gitignore', 'r', encoding='utf-8') as f:
        content = f.read()
        for item in ['node_modules', '*.pyc', '__pycache__', '*.db']:
            if item in content:
                print(f'[OK] .gitignore 包含 {item}')
            else:
                print(f'[--] .gitignore 缺少 {item}')
else:
    print('✗ 没有 .gitignore 文件')
print()

# 检查 index.html 导航链接完整性
print('=== 首页导航链接检查 ===')
with open('frontend/index.html', 'r', encoding='utf-8') as f:
    content = f.read()
    pages = ['quiz.html', 'knowledge.html', 'learn.html', 'profile.html', 'qa.html',
             'book-tree-map.html', 'book-mindmap.html', 'teacher.html', 'students.html']
    for page in pages:
        if page in content:
            print(f'[OK] 导航包含 {page}')
        else:
            print(f'[--] 导航缺少 {page}')
