# 小网探险屋 - Hugging Face Spaces 部署配置
FROM python:3.10-slim

WORKDIR /app

# 安装后端依赖
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 复制项目代码
COPY backend/ ./backend/
COPY frontend/ ./frontend/

# Hugging Face Spaces 要求监听 7860 端口
WORKDIR /app/backend
EXPOSE 7860

# 启动：先初始化数据库，再启动服务
CMD python -c "from db.database import init_db, init_demo_users; init_db(); init_demo_users()" && \
    uvicorn main:app --host 0.0.0.0 --port 7860
