@echo off
python update_package.py
cd frontend
npm install
npm run dev
pause
