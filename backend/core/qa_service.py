"""
问答服务层：复用原 Streamlit 应用中的教材检索和 AI 流式回答能力。

这个文件不包含页面 UI，供 api_server.py 调用。
"""

import json
import os
from typing import Dict, Generator, Iterable, List, Optional, Tuple

# 使用相对导入（从 backend/main.py 调用时）
# 如果直接运行此文件，需要先添加路径
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    from core.fallback_answers import build_local_answer
    from core.prompts import SYSTEM_PROMPT, build_user_prompt
except ImportError:
    from fallback_answers import build_local_answer
    from prompts import SYSTEM_PROMPT, build_user_prompt

SCRIPT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

_db = None


def get_api_key() -> str:
    """优先读取环境变量；如果没有，再读取项目根目录 api_key.txt。"""
    env_key = os.getenv("ZHIPU_API_KEY") or os.getenv("BIGMODEL_API_KEY")
    if env_key:
        return env_key.strip()

    key_file = os.path.join(SCRIPT_DIR, "api_key.txt")
    if os.path.exists(key_file):
        with open(key_file, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#"):
                    return line
    return ""


def get_database():
    """加载并缓存向量数据库。"""
    global _db
    if _db is None:
        from core.vector_db import VectorDB

        db = VectorDB()
        if not db.load_database():
            raise RuntimeError("数据库加载失败，请先确认 04_database/knowledge_base.db 存在")
        _db = db
    return _db


def search_knowledge(db, question: str, n_results: int = 5):
    """搜索知识库 - RAG 增强版：返回更多结果，更好的过滤，带置信度判断"""
    results = db.search(question, n_results=n_results)

    if not results:
        return [], None, "not_relevant"

    max_similarity = results[0]["similarity"]

    # 增强的置信度判断
    if max_similarity < 0.08:
        # 极低相关度，可能完全不相关
        return [], None, "not_relevant"
    elif max_similarity < 0.15:
        # 中低相关度，可能部分相关，增加过滤
        results = [r for r in results if r["similarity"] > 0.10]
    else:
        # 高相关度，保留更多上下文
        results = [r for r in results if r["similarity"] > 0.08]

    if not results:
        return [], None, "not_relevant"

    return results, None, "ready_for_ai"


def clean_text_for_student(text: str) -> str:
    """清理教材片段中不适合直接给学生看的教师用语。"""
    if not text:
        return ""

    stop_keywords = [
        "教学建议", "活动说明", "参考答案", "教师指导", "评价建议", "教学实施条件",
        "此活动旨在", "引导学生", "对于学有余力", "教师评价", "学生自评", "☆☆☆☆☆"
    ]
    cleaned = []
    for raw_line in text.replace("。", "。\n").replace("？", "？\n").replace("！", "！\n").splitlines():
        line = raw_line.strip()
        if not line:
            continue
        if any(keyword in line for keyword in stop_keywords):
            continue
        if len(line) > 140:
            line = line[:140]
        cleaned.append(line)
    return "\n".join(cleaned[:10])


def collect_context(results: List[Dict]) -> Tuple[str, List[str]]:
    """把检索结果整理成干净的课本参考内容和页码。"""
    context_text = ""
    pages = []
    for chunk in (results or [])[:2]:
        pages.append(str(chunk.get("page", "")))
        content = clean_text_for_student(chunk.get("content", "")[:900])
        if content:
            context_text += "\n" + content
    return context_text, pages


def normalize_history(chat_history: Optional[Iterable[Dict[str, str]]]) -> List[Dict[str, str]]:
    """只保留 role/content，防止前端传入多余字段。"""
    if not chat_history:
        return []

    normalized = []
    for msg in list(chat_history)[-6:]:
        role = msg.get("role")
        content = msg.get("content")
        if role in {"user", "assistant"} and isinstance(content, str):
            normalized.append({"role": role, "content": content.split("\n\n---\n")[0]})
    return normalized


def stream_ai_response(
    results: List[Dict],
    question: str,
    api_key: str,
    chat_history: Optional[Iterable[Dict[str, str]]] = None,
) -> Generator[str, None, None]:
    """把搜索到的教材内容发给 AI，并以生成器形式流式返回文本。"""
    try:
        import httpx

        context_text, pages = collect_context(results)

        messages = [{"role": "system", "content": SYSTEM_PROMPT}]
        messages.extend(normalize_history(chat_history))
        messages.append({"role": "user", "content": build_user_prompt(question, context_text)})

        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }
        data = {
            "model": "glm-4-flash",
            "messages": messages,
            "temperature": 0.3,
            "max_tokens": 1200,
            "top_p": 0.9,
            "stream": True,
            "use_beam_search": False,
        }

        with httpx.Client(timeout=60, trust_env=False) as client:
            with client.stream(
                "POST",
                "https://open.bigmodel.cn/api/paas/v4/chat/completions",
                headers=headers,
                json=data,
            ) as response:
                if response.status_code >= 400:
                    yield f"调用失败：AI 服务返回 {response.status_code}。请检查 ZHIPU_API_KEY 是否正确。"
                    return

                for line in response.iter_lines():
                    line = line.strip()
                    if line.startswith("data:"):
                        line = line[5:].strip()
                    if not line or line == "[DONE]":
                        continue
                    try:
                        payload = json.loads(line)
                        if "choices" in payload:
                            delta = payload["choices"][0].get("delta", {})
                            content = delta.get("content", "")
                            if content:
                                yield content
                    except json.JSONDecodeError:
                        continue

        if pages:
            yield f"\n\n---\n📖 课本里可以回到第 {', '.join(pages)} 页再看看"

    except ImportError:
        yield "请先安装 httpx：pip install httpx"
    except Exception as exc:
        yield f"调用失败：{exc}"


def answer_question(question: str, history: Optional[Iterable[Dict[str, str]]] = None) -> Tuple[str, Iterable[str]]:
    """返回状态和可迭代文本，供 API 层包装为 StreamingResponse。"""
    api_key = get_api_key()
    db = get_database()
    results, pages, status = search_knowledge(db, question, n_results=3)

    if not api_key:
        context_text, pages = collect_context(results)
        return status, iter([build_local_answer(question, context_text, pages)])

    if status == "not_relevant":
        results = []
    return status, stream_ai_response(results, question, api_key, history)
