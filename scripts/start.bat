@echo off
REM 小龙虾电商版 - Windows 启动脚本
REM 双击此文件启动

cd /d "%~dp0.."

echo ========================================
echo   小龙虾电商版 启动中...
echo ========================================

REM 创建必要的目录
if not exist "data" mkdir data
if not exist "config" mkdir config

REM 检查 Node.js
where node >nul 2>&1
if errorlevel 1 (
    echo 错误: 未找到 Node.js 请先安装 https://nodejs.org/
    pause
    exit /b 1
)

REM 启动应用
echo 启动服务器...
start http://localhost:3000
node dist/index.js

pause
