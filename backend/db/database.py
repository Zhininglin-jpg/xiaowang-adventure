#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SQLite 数据库存储模块 - 兼容 Node.js 后端表结构

10张表完整兼容
SHA-256 密码哈希（与前端一致）
完整的学生画像API
完整的教师端班级统计API
"""
import sqlite3
import json
import hashlib
import random
from datetime import datetime
from pathlib import Path
from typing import Optional, List, Dict, Any

# 数据库路径（与 Node.js 同位置）
SCRIPT_DIR = Path(__file__).parent.parent
DB_PATH = SCRIPT_DIR / 'database.db'


def _gen_id(prefix: str) -> str:
    """生成唯一ID：前缀_时间戳_随机数，避免同一秒ID重复冲突"""
    return f'{prefix}_{int(datetime.now().timestamp())}_{random.randint(1000, 9999)}'


def hash_password(password: str) -> str:
    """SHA-256 密码哈希（与前端 crypto.subtle.digest 一致）"""
    return hashlib.sha256(password.encode('utf-8')).hexdigest()


def get_connection() -> sqlite3.Connection:
    """获取数据库连接"""
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """初始化数据库，建表（与 Node.js 结构完全一致）"""
    DB_PATH.parent.mkdir(exist_ok=True)

    conn = get_connection()
    cursor = conn.cursor()

    # 1. 用户表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            nickname TEXT,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'student',
            grade TEXT,
            class TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            last_login TEXT
        )
    ''')

    # 2. 学习事件表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS learning_events (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            type TEXT NOT NULL,
            target_id TEXT,
            unit TEXT,
            dimension TEXT,
            result TEXT,
            data TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    ''')

    # 3. 练习结果表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS quiz_results (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            unit TEXT,
            mode TEXT,
            score INTEGER,
            total INTEGER,
            dimension_stats TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    ''')

    # 4. 错题本表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS wrong_questions (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            question_id INTEGER,
            card_id TEXT,
            question TEXT,
            selected_answer INTEGER,
            correct_answer INTEGER,
            explanation TEXT,
            error_type TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    ''')

    # 5. 已学知识卡表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS learned_cards (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            card_id TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            UNIQUE(user_id, card_id)
        )
    ''')

    # 6. 徽章表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS badges (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            badge_id TEXT NOT NULL,
            unlocked_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            UNIQUE(user_id, badge_id)
        )
    ''')

    # 7. AI 讨论记录表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS ai_discussions (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            question TEXT,
            answer TEXT,
            duration_seconds INTEGER,
            card_ids TEXT,
            units TEXT,
            started_at TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    ''')

    # 8. 学习目标表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS learning_goals (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            goal_index INTEGER,
            status TEXT,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            UNIQUE(user_id, goal_index)
        )
    ''')

    # 9. 题目表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS questions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            unit TEXT NOT NULL,
            dimension TEXT NOT NULL,
            card_id TEXT,
            page TEXT,
            question TEXT NOT NULL,
            options_json TEXT NOT NULL,
            answer INTEGER NOT NULL,
            explanation TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # 10. 测验尝试表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS quiz_attempts (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            question_id INTEGER NOT NULL,
            selected_answer INTEGER,
            is_correct INTEGER,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (question_id) REFERENCES questions(id)
        )
    ''')

    conn.commit()
    conn.close()
    print(f'[OK] 数据库初始化完成: {DB_PATH}')


def init_demo_users():
    """初始化演示账号（teacher/student），与 Node.js 一致"""
    conn = get_connection()
    cursor = conn.cursor()

    now = datetime.now().isoformat()

    # 教师账号
    cursor.execute('SELECT id FROM users WHERE username = ?', ('teacher',))
    if not cursor.fetchone():
        cursor.execute('''
            INSERT INTO users (id, username, nickname, password, role, grade, class, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', ('demo_teacher_1', 'teacher', '教师账号',
              hash_password('123456'), 'teacher', '7', '1', now))
        print('[OK] 创建演示教师账号: teacher/123456')

    # 学生账号
    cursor.execute('SELECT id FROM users WHERE username = ?', ('student',))
    if not cursor.fetchone():
        cursor.execute('''
            INSERT INTO users (id, username, nickname, password, role, grade, class, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', ('demo_student_1', 'student', '小明同学',
              hash_password('123456'), 'student', '7', '1', now))
        print('[OK] 创建演示学生账号: student/123456')

    conn.commit()
    conn.close()


# ========== 用户相关 ==========

def create_user(username: str, password: str, nickname: str,
                role: str = 'student', grade: str = '7',
                class_num: str = '1') -> Optional[Dict]:
    """创建新用户"""
    try:
        conn = get_connection()
        cursor = conn.cursor()

        user_id = _gen_id('user')
        now = datetime.now().isoformat()

        cursor.execute('''
            INSERT INTO users (id, username, nickname, password, role, grade, class, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (user_id, username, nickname, hash_password(password),
              role, grade, class_num, now))

        conn.commit()
        conn.close()
        return get_user_by_username(username)
    except sqlite3.IntegrityError:
        return None


def verify_user(username: str, password: str) -> Optional[Dict]:
    """验证用户名密码（兼容明文和哈希两种输入）"""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE username = ?', (username,))
    row = cursor.fetchone()
    conn.close()

    if row:
        user = dict(row)
        stored_hash = user['password']

        # 方案1：直接哈希输入比较（正常情况）
        input_hash = hash_password(password)
        if stored_hash == input_hash:
            return {k: v for k, v in user.items() if k != 'password'}

        # 方案2：如果密码已经是64位哈希格式（前端传了哈希），直接比较
        if len(password) == 64 and stored_hash == password:
            return {k: v for k, v in user.items() if k != 'password'}

    return None


def get_user_by_username(username: str) -> Optional[Dict]:
    """根据用户名获取用户信息"""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE username = ?', (username,))
    row = cursor.fetchone()
    conn.close()
    if row:
        user = dict(row)
        return {k: v for k, v in user.items() if k != 'password'}
    return None


def update_last_login(user_id: str):
    """更新最后登录时间"""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('UPDATE users SET last_login = ? WHERE id = ?',
                   (datetime.now().isoformat(), user_id))
    conn.commit()
    conn.close()


# ========== 学习数据相关 ==========

def save_learning_event(user_id: str, event_type: str, data: Dict = None,
                        target_id: str = None, unit: str = None,
                        dimension: str = None, result: str = None) -> str:
    """保存学习事件"""
    conn = get_connection()
    cursor = conn.cursor()

    event_id = _gen_id('evt')
    now = datetime.now().isoformat()

    cursor.execute('''
        INSERT INTO learning_events (id, user_id, type, target_id, unit, dimension, result, data, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (event_id, user_id, event_type, target_id, unit, dimension, result,
          json.dumps(data or {}), now))

    conn.commit()
    conn.close()
    return event_id


def save_quiz_result(user_id: str, unit: str, mode: str, score: int,
                     total: int, dimension_stats: Dict = None) -> str:
    """保存练习结果"""
    conn = get_connection()
    cursor = conn.cursor()

    result_id = _gen_id('quiz')
    now = datetime.now().isoformat()

    cursor.execute('''
        INSERT INTO quiz_results (id, user_id, unit, mode, score, total, dimension_stats, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (result_id, user_id, unit, mode, score, total,
          json.dumps(dimension_stats or {}), now))

    conn.commit()
    conn.close()
    return result_id


def save_wrong_question(user_id: str, question_id: int, card_id: str,
                        question: str, selected_answer: int,
                        correct_answer: int, explanation: str = None,
                        error_type: str = None) -> str:
    """保存错题"""
    conn = get_connection()
    cursor = conn.cursor()

    wrong_id = _gen_id('wrong')
    now = datetime.now().isoformat()

    cursor.execute('''
        INSERT INTO wrong_questions (id, user_id, question_id, card_id, question,
                                     selected_answer, correct_answer, explanation, error_type, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (wrong_id, user_id, question_id, card_id, question,
          selected_answer, correct_answer, explanation, error_type, now))

    conn.commit()
    conn.close()
    return wrong_id


def save_ai_discussion(user_id: str, question: str, answer: str,
                          duration_seconds: int = 0, card_ids: List[str] = None,
                          units: List[str] = None) -> str:
    """保存AI讨论记录"""
    conn = get_connection()
    cursor = conn.cursor()

    disc_id = _gen_id('ai')
    now = datetime.now().isoformat()

    cursor.execute('''
        INSERT INTO ai_discussions (id, user_id, question, answer, duration_seconds, card_ids, units, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (disc_id, user_id, question, answer, duration_seconds,
          json.dumps(card_ids or []), json.dumps(units or []), now))

    conn.commit()
    conn.close()
    return disc_id


def save_badge(user_id: str, badge_id: str) -> bool:
    """保存获得的徽章（去重）"""
    try:
        conn = get_connection()
        cursor = conn.cursor()

        badge_key = f'badge_{int(datetime.now().timestamp())}'
        now = datetime.now().isoformat()

        cursor.execute('''
            INSERT INTO badges (id, user_id, badge_id, unlocked_at)
            VALUES (?, ?, ?, ?)
        ''', (badge_key, user_id, badge_id, now))

        conn.commit()
        conn.close()
        return True
    except sqlite3.IntegrityError:
        return False


def save_learned_card(user_id: str, card_id: str) -> bool:
    """保存已学知识卡（去重）"""
    try:
        conn = get_connection()
        cursor = conn.cursor()

        learned_id = _gen_id('learned')
        now = datetime.now().isoformat()

        cursor.execute('''
            INSERT INTO learned_cards (id, user_id, card_id, created_at)
            VALUES (?, ?, ?, ?)
        ''', (learned_id, user_id, card_id, now))

        conn.commit()
        conn.close()
        return True
    except sqlite3.IntegrityError:
        return False


def save_quiz_attempt(user_id: str, question_id: int, selected_answer: int,
                      is_correct: int) -> str:
    """保存单题作答记录"""
    conn = get_connection()
    cursor = conn.cursor()

    attempt_id = _gen_id(f'attempt_{question_id}')
    now = datetime.now().isoformat()

    cursor.execute('''
        INSERT INTO quiz_attempts (id, user_id, question_id, selected_answer, is_correct, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (attempt_id, user_id, question_id, selected_answer, is_correct, now))

    conn.commit()
    conn.close()
    return attempt_id


def save_learned_card(user_id: str, card_id: str) -> bool:
    """标记知识卡已学（去重）"""
    try:
        conn = get_connection()
        cursor = conn.cursor()

        lc_id = _gen_id('lc')
        now = datetime.now().isoformat()

        cursor.execute('''
            INSERT INTO learned_cards (id, user_id, card_id, created_at)
            VALUES (?, ?, ?, ?)
        ''', (lc_id, user_id, card_id, now))

        conn.commit()
        conn.close()
        return True
    except sqlite3.IntegrityError:
        return False


# ========== 教师端统计 ==========

def get_class_overview(class_num: str = '1') -> Dict:
    """获取班级整体统计"""
    conn = get_connection()
    cursor = conn.cursor()

    # 学生总数
    cursor.execute("SELECT COUNT(*) as count FROM users WHERE role = 'student'")
    total_students = cursor.fetchone()['count']

    # 总练习次数和平均正确率
    cursor.execute('''
        SELECT COUNT(*) as total, SUM(score) as score_sum, SUM(total) as total_sum
        FROM quiz_results
        WHERE user_id IN (SELECT id FROM users WHERE role = 'student')
    ''')
    row = cursor.fetchone()
    total_quizzes = row['total'] or 0
    total_score = row['score_sum'] or 0
    total_questions = row['total_sum'] or 1

    avg_correct = round(total_score / total_questions * 100, 1)

    # 薄弱知识点 Top 5
    cursor.execute('''
        SELECT card_id, COUNT(*) as count
        FROM wrong_questions
        WHERE user_id IN (SELECT id FROM users WHERE role = 'student')
        GROUP BY card_id
        ORDER BY count DESC
        LIMIT 5
    ''')
    weak_points = [{'cardId': row['card_id'], 'wrongCount': row['count']} for row in cursor.fetchall()]

    conn.close()

    return {
        'class': class_num,
        'totalStudents': total_students,
        'avgClassScore': avg_correct,
        'avgQuizCount': round(total_quizzes / max(total_students, 1), 1),
        'weakPoints': weak_points
    }


def get_student_list(class_num: str = '1') -> List[Dict]:
    """获取班级学生列表（带统计）"""
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT id, username, nickname, created_at FROM users WHERE role = 'student'")
    students = [dict(row) for row in cursor.fetchall()]

    result = []
    for student in students:
        user_id = student['id']

        # 练习次数
        cursor.execute('SELECT COUNT(*) as count FROM quiz_results WHERE user_id = ?', (user_id,))
        quiz_count = cursor.fetchone()['count']

        # 平均正确率
        cursor.execute('SELECT SUM(score) as score_sum, SUM(total) as total_sum FROM quiz_results WHERE user_id = ?', (user_id,))
        row = cursor.fetchone()
        total_score = row['score_sum'] or 0
        total_questions = row['total_sum'] or 0
        avg_score = round(total_score / total_questions * 100) if total_questions > 0 else 0

        # 错题数
        cursor.execute('SELECT COUNT(*) as count FROM wrong_questions WHERE user_id = ?', (user_id,))
        wrong_count = cursor.fetchone()['count']

        # 徽章数
        cursor.execute('SELECT COUNT(*) as count FROM badges WHERE user_id = ?', (user_id,))
        badge_count = cursor.fetchone()['count']

        result.append({
            'id': user_id,
            'nickname': student['nickname'],
            'username': student['username'],
            'avgScore': avg_score,
            'quizCount': quiz_count,
            'wrongCount': wrong_count,
            'badgeCount': badge_count,
            'createdAt': student['created_at']
        })

    conn.close()
    return result


# ========== 学生画像相关 ==========

def get_student_profile(user_id: str) -> Dict:
    """获取学生完整学习画像"""
    conn = get_connection()
    cursor = conn.cursor()

    # 基本信息
    cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,))
    user = cursor.fetchone()
    if not user:
        conn.close()
        return {}
    user = dict(user)

    # 练习结果
    cursor.execute('SELECT * FROM quiz_results WHERE user_id = ? ORDER BY created_at DESC LIMIT 50', (user_id,))
    quiz_results = [dict(row) for row in cursor.fetchall()]

    # 错题
    cursor.execute('SELECT * FROM wrong_questions WHERE user_id = ? ORDER BY created_at DESC LIMIT 100', (user_id,))
    wrong_questions = [dict(row) for row in cursor.fetchall()]

    # 已学卡片
    cursor.execute('SELECT card_id FROM learned_cards WHERE user_id = ?', (user_id,))
    learned_cards = [row['card_id'] for row in cursor.fetchall()]

    # 徽章
    cursor.execute('SELECT badge_id FROM badges WHERE user_id = ?', (user_id,))
    badges = [row['badge_id'] for row in cursor.fetchall()]

    # 转换 quiz_results 字段名，匹配前端期望
    converted_quizzes = []
    for r in quiz_results:
        r_dict = dict(r) if isinstance(r, sqlite3.Row) else r
        # 解析 dimension_stats JSON 字符串
        dim_stats = {}
        if r_dict.get('dimension_stats'):
            try:
                import json
                dim_stats = json.loads(r_dict['dimension_stats'])
            except:
                pass

        converted_quizzes.append({
            'id': r_dict.get('id'),
            'unit': r_dict.get('unit'),
            'mode': r_dict.get('mode'),
            'score': r_dict.get('score', 0),
            'total': r_dict.get('total', 0),
            'dimensionStats': dim_stats,  # 驼峰命名
            'at': r_dict.get('created_at', ''),  # 前端期望的日期字段
            'createdAt': r_dict.get('created_at', '')
        })

    # 统计
    total_score = sum(r['score'] or 0 for r in converted_quizzes)
    total_questions = sum(r['total'] or 0 for r in converted_quizzes)
    avg_score = round(total_score / total_questions * 100) if total_questions > 0 else 0

    conn.close()

    # 转换错题格式，匹配前端期望
    weak_points = []
    for wq in wrong_questions:
        wq_dict = dict(wq) if isinstance(wq, sqlite3.Row) else wq
        weak_points.append({
            'card_id': wq_dict.get('card_id', ''),
            'cardId': wq_dict.get('card_id', ''),  # 驼峰命名
            'wrong_count': 1,
            'question': wq_dict.get('question', ''),
            'dimension': wq_dict.get('error_type', 'knowledge')
        })

    return {
        'user': {k: v for k, v in user.items() if k != 'password'},
        'stats': {
            'avgScore': avg_score,
            'quizCount': len(converted_quizzes),
            'wrongCount': len(wrong_questions),
            'learnedCardsCount': len(learned_cards),
            'badgesCount': len(badges)
        },
        'recentQuizzes': converted_quizzes,    # 兼容前端字段名
        'quizResults': converted_quizzes,      # 保留原名以防其他地方使用
        'weakPoints': weak_points,             # 兼容前端字段名
        'wrongQuestions': wrong_questions,     # 保留原名
        'learnedCards': learned_cards,
        'badges': badges
    }
