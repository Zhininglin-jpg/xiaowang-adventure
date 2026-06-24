#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
小网探险屋 - 数据校验脚本

检查项目中所有数据是否完整、规范
运行方式：python validate.py
"""

import json
import re
import sys
from pathlib import Path

# 修复 Windows 控制台编码问题
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='ignore')

FRONTEND_DIR = Path(__file__).parent / 'frontend'


def check_file_exists(filepath, desc):
    """检查文件是否存在"""
    if not filepath.exists():
        print(f"❌ 缺失 {desc}: {filepath}")
        return False
    return True


def validate_data_js():
    """检查 data.js 数据完整性"""
    print("\n📋 检查题库和知识点数据...")
    data_file = FRONTEND_DIR / 'js' / 'data.js'
    if not data_file.exists():
        print(f"❌ 缺失文件: {data_file}")
        return False

    content = data_file.read_text(encoding='utf-8')

    # 提取所有题目
    quiz_pattern = r'\{id:\s*(\d+),\s*unit:\s*["\'](.*?)["\'],\s*dimension:\s*["\'](.*?)["\'],\s*cardId:\s*["\'](.*?)["\']'
    matches = re.findall(quiz_pattern, content, re.DOTALL)

    issues = []
    units = set()
    dimensions = set()
    card_ids = set()

    for qid, unit, dimension, card_id in matches:
        units.add(unit)
        dimensions.add(dimension)
        card_ids.add(card_id)

        if not unit:
            issues.append(f"题目 {qid}: unit 为空")
        if not dimension:
            issues.append(f"题目 {qid}: dimension 为空")
        if not card_id:
            issues.append(f"题目 {qid}: cardId 为空")

    # 提取所有知识卡
    card_pattern = r'\{id:\s*["\'](.*?)["\'],\s*title:\s*["\'](.*?)["\'],\s*category:\s*["\'](.*?)["\']'
    card_matches = re.findall(card_pattern, content, re.DOTALL)

    card_set = set()
    category_set = set()
    for card_id, title, category in card_matches:
        card_set.add(card_id)
        category_set.add(category)

        if not card_id:
            issues.append(f"知识卡 {title}: id 为空")
        if not category:
            issues.append(f"知识卡 {title}: category 为空")

    # 检查题目引用的 cardId 是否存在
    for qid, unit, dimension, card_id in matches:
        if card_id and card_id not in card_set:
            issues.append(f"题目 {qid}: 引用的 cardId '{card_id}' 在知识卡中不存在")

    # 检查学习目标
    goal_pattern = r'unit:\s*["\'](.*?)["\']'
    goal_units = re.findall(goal_pattern, content)

    print(f"✅ 找到 {len(matches)} 道题目，{len(card_matches)} 张知识卡")
    print(f"   单元数: {len(units)}, 维度数: {len(dimensions)}, 知识点数: {len(card_set)}")

    if issues:
        print(f"\n❌ 发现 {len(issues)} 个问题：")
        for i, issue in enumerate(issues[:20], 1):
            print(f"   {i}. {issue}")
        if len(issues) > 20:
            print(f"   ... 还有 {len(issues) - 20} 个问题")
        return False
    else:
        print("✅ 题库和知识卡数据完整！")
        return True


def validate_html_files():
    """检查所有 HTML 页面"""
    print("\n🌐 检查 HTML 页面...")

    pages = [
        ('首页', 'index.html'),
        ('学习内容', 'learn.html'),
        ('知识卡', 'knowledge.html'),
        ('闯关练习', 'quiz.html'),
        ('小网助手', 'qa.html'),
        ('学生画像', 'profile.html'),
        ('重难点分析', 'analysis.html'),
        ('教师看板', 'teacher.html'),
        ('知识树', 'book-tree-map.html'),
    ]

    all_exist = True
    for name, filename in pages:
        if check_file_exists(FRONTEND_DIR / filename, f"{name} 页面"):
            print(f"✅ {name} 存在")
        else:
            all_exist = False

    return all_exist


def validate_js_files():
    """检查 JS 文件"""
    print("\n⚙️ 检查 JS 文件...")

    js_files = [
        ('公共工具', 'common.js'),
        ('数据文件', 'data.js'),
        ('学生画像', 'profile.js'),
        ('教师看板', 'teacher.js'),
        ('闯关练习', 'quiz.js'),
        ('AI 问答', 'qa.js'),
        ('知识卡', 'knowledge.js'),
    ]

    all_exist = True
    for name, filename in js_files:
        if check_file_exists(FRONTEND_DIR / 'js' / filename, f"{name} JS"):
            print(f"✅ {name} JS 存在")
        else:
            all_exist = False

    return all_exist


def validate_css_files():
    """检查 CSS 文件"""
    print("\n🎨 检查 CSS 文件...")

    css_file = FRONTEND_DIR / 'css' / 'style.css'
    if check_file_exists(css_file, "样式文件"):
        content = css_file.read_text(encoding='utf-8')

        # 检查关键样式类是否存在
        checks = [
            ('.card', '卡片样式'),
            ('.btn', '按钮样式'),
            ('.navbar', '导航栏样式'),
            ('.grid', '网格布局'),
        ]

        for pattern, desc in checks:
            if pattern in content:
                print(f"✅ 包含 {desc}")
            else:
                print(f"⚠️ 可能缺少 {desc}")
        return True
    return False


def validate_backend_files():
    """检查后端文件"""
    print("\n🔧 检查后端文件...")

    backend_files = [
        'api_server.py',
        'qa_service.py',
        'prompts.py',
        'fallback_answers.py',
        'vector_db.py',
    ]

    all_exist = True
    for filename in backend_files:
        if check_file_exists(Path(filename), f"后端 {filename}"):
            print(f"✅ {filename} 存在")
        else:
            all_exist = False

    return all_exist


def check_navigation():
    """检查导航链接是否有效"""
    print("\n🔗 检查导航链接...")

    common_js = FRONTEND_DIR / 'js' / 'common.js'
    if not common_js.exists():
        print("❌ 找不到 common.js，无法检查导航")
        return False

    content = common_js.read_text(encoding='utf-8')

    # 提取导航链接
    link_pattern = r'href=["\'](.*?\.html)["\']'
    links = re.findall(link_pattern, content)

    html_files = [p.name for p in FRONTEND_DIR.glob('*.html')]

    all_valid = True
    for link in links:
        if link in html_files:
            print(f"✅ 导航链接 {link} 有效")
        else:
            print(f"❌ 导航链接 {link} 指向不存在的文件")
            all_valid = False

    return all_valid


def check_prompts():
    """检查提示词配置"""
    print("\n🧠 检查 AI 提示词配置...")

    prompts_file = Path('prompts.py')
    if not prompts_file.exists():
        print("❌ 缺失 prompts.py")
        return False

    content = prompts_file.read_text(encoding='utf-8')

    checks = [
        ('SYSTEM_PROMPT', '系统提示词'),
        ('build_user_prompt', '用户提示词构建函数'),
    ]

    all_good = True
    for pattern, desc in checks:
        if pattern in content:
            print(f"✅ 包含 {desc}")
        else:
            print(f"❌ 缺少 {desc}")
            all_good = False

    return all_good


def main():
    """主函数"""
    print("=" * 60)
    print("🚀 小网探险屋 - 项目数据校验")
    print("=" * 60)

    results = []

    # 检查文件完整性
    results.append(('HTML 页面', validate_html_files()))
    results.append(('JS 文件', validate_js_files()))
    results.append(('CSS 文件', validate_css_files()))
    results.append(('后端文件', validate_backend_files()))

    # 检查数据完整性
    results.append(('数据文件完整性', validate_data_js()))

    # 检查导航
    results.append(('导航链接', check_navigation()))

    # 检查 AI 配置
    results.append(('AI 提示词', check_prompts()))

    # 总结
    print("\n" + "=" * 60)
    print("📊 校验结果汇总")
    print("=" * 60)

    passed = sum(1 for _, ok in results if ok)
    total = len(results)

    for name, ok in results:
        status = "✅ 通过" if ok else "❌ 有问题"
        print(f"  {name}: {status}")

    print(f"\n🎯 总计: {passed}/{total} 项通过校验")

    if passed == total:
        print("\n🎉 恭喜！所有检查都通过了，项目可以正常打包和演示！")
    else:
        print("\n⚠️  请先修复上述问题后再进行演示或部署")

    print("\n💡 提示：")
    print("   - 确保 api_key.txt 已配置（演示 AI 功能需要）")
    print("   - 确保 04_database/knowledge_base.db 存在")
    print("   - 运行 uvicorn api_server:app --reload 启动服务")
    print("=" * 60)


if __name__ == '__main__':
    main()
