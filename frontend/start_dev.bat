@echo off
cd /d "%~dp0"
echo ====================================================
echo Starting Aeris Smog Monitoring Frontend (Vite)
echo Target Port: http://localhost:5173
echo Backend API Proxy: http://127.0.0.1:8080
echo ====================================================
node ./node_modules/vite/bin/vite.js --port 5173
pause

