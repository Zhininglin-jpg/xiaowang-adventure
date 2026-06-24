"""教材向量库检索。

当前网站只需要加载已经构建好的 04_database/knowledge_base.db，
因此这里保留运行时检索逻辑，不再包含 PDF 提取、分块、重建数据库等旧流程。
"""

import os
import pickle
import re
import sqlite3
import sys
from collections import Counter

import numpy as np

# 兼容不同 numpy 版本生成的 pickle 向量数据。
try:
    import numpy.core as numpy_core
    import numpy.core.multiarray as numpy_multiarray
    import numpy.core.numeric as numpy_numeric

    sys.modules.setdefault("numpy._core", numpy_core)
    sys.modules.setdefault("numpy._core.multiarray", numpy_multiarray)
    sys.modules.setdefault("numpy._core.numeric", numpy_numeric)
except Exception:
    pass


CONFIG = {
    "db_path": "../knowledge_base.db",  # 相对于 backend/core/
    "vocab_size": 5000,
}


class VectorDB:
    """本地 TF-IDF 向量检索库。"""

    def __init__(self, config=None):
        self.config = config or CONFIG
        self.conn = None
        self.vocabulary = {}
        self.idf = {}

    def _get_absolute_path(self, path):
        base_dir = os.path.dirname(os.path.abspath(__file__))
        return os.path.join(base_dir, path)

    def _chinese_tokenize(self, text):
        try:
            import jieba

            text = re.sub(r"[^一-龥a-zA-Z0-9]", " ", text)
            return [token for token in jieba.cut(text) if token.strip()]
        except ImportError:
            chars = re.findall(r"[一-龥]", text)
            words = re.findall(r"[a-zA-Z0-9]+", text)
            return chars + words

    def _text_to_vector(self, tokens):
        token_counts = Counter(tokens)
        total_tokens = len(tokens) if tokens else 1
        vector = np.zeros(len(self.vocabulary), dtype=np.float32)

        for token, count in token_counts.items():
            if token in self.vocabulary:
                idx = self.vocabulary[token]
                vector[idx] = count / total_tokens * self.idf[token]

        norm = np.linalg.norm(vector)
        return vector / norm if norm > 0 else vector

    def _cosine_similarity(self, vec1, vec2):
        norm1 = np.linalg.norm(vec1)
        norm2 = np.linalg.norm(vec2)
        if norm1 == 0 or norm2 == 0:
            return 0.0
        return float(np.dot(vec1, vec2) / (norm1 * norm2))

    def _load_vocabulary(self):
        cursor = self.conn.cursor()
        cursor.execute("SELECT value FROM vocabulary WHERE key = ?", ("main_vocab",))
        row = cursor.fetchone()
        if not row:
            return False

        data = pickle.loads(row[0])
        self.vocabulary = data["vocabulary"]
        self.idf = data["idf"]
        return True

    def load_database(self):
        db_path = self._get_absolute_path(self.config["db_path"])
        if not os.path.exists(db_path):
            print(f"[错误] 数据库不存在: {db_path}")
            return False

        self.conn = sqlite3.connect(db_path, check_same_thread=False)
        if not self._load_vocabulary():
            print("[错误] 词汇表加载失败")
            return False

        cursor = self.conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM knowledge_chunks")
        count = cursor.fetchone()[0]
        print(f"[OK] 数据库加载成功，共 {count} 个知识块")
        return True

    def search(self, query_text, n_results=5):
        query_tokens = self._chinese_tokenize(query_text)
        query_vector = self._text_to_vector(query_tokens)

        results = []
        cursor = self.conn.cursor()
        cursor.execute("SELECT chunk_id, content, page_number, vector FROM knowledge_chunks")

        for chunk_id, content, page, vector_blob in cursor.fetchall():
            chunk_vector = pickle.loads(vector_blob)
            results.append({
                "chunk_id": chunk_id,
                "content": content,
                "page": page,
                "similarity": self._cosine_similarity(query_vector, chunk_vector),
            })

        results.sort(key=lambda item: item["similarity"], reverse=True)
        return results[:n_results]
