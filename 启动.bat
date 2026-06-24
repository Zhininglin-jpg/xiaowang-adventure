@echo off
cd backend
python -c "from db.database import init_db, init_demo_users; init_db(); init_demo_users()"
start http://localhost:8000
uvicorn main:app --reload
pause
