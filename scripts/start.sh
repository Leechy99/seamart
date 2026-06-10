#!/bin/bash
# 小龙虾电商版 - Unix 启动脚本

cd "$(dirname "$0")/.."

echo "========================================"
echo "  小龙虾电商版 启动中..."
echo "========================================"

mkdir -p data config

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "错误: 未找到 Node.js，请先安装 https://nodejs.org/"
    exit 1
fi

echo "启动服务器..."
open http://localhost:3000 2>/dev/null || true
node dist/index.js
