@echo off
echo Starting Web Application...

:: Start Backend
start "Backend Server" cmd /k "cd web-app\server && npm start"

:: Start Frontend
start "Frontend Client" cmd /k "cd web-app\client && npm run dev"

echo Application launched!
echo Backend running on port 5000
echo Frontend running on port 5173
echo.
echo Please wait for the windows to initialize, then open http://localhost:5173
pause
