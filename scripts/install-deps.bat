@echo off
REM 安装 Node.js 依赖
cd /d "%~dp0"

echo 安装依赖...
call npm install
if errorlevel 1 (
    echo 错误: npm install 失败
    pause
    exit /b 1
)

echo.
echo 依赖安装完成！运行 start.bat 启动应用。
pause
