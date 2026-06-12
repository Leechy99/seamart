# 小龙虾电商版

基于 OpenClaw 的便携式电商 AI 助手，可运行在 U 盘上的轻量级电商数据管理与 AI 辅助工具。

## 功能介绍

### 核心功能

| 功能 | 说明 |
|------|------|
| **多平台商品管理** | 统一管理淘宝、京东、拼多多、抖音、快手等平台商品数据 |
| **订单同步** | 从各平台拉取订单，支持订单状态追踪 |
| **商品 AI 同步** | AI 智能分析并同步商品信息 |
| **AI 对话助手** | 接通 MiniMax / Kimi 大模型，获取电商洞察 |
| **价格历史追踪** | 记录商品价格变动，辅助价格策略 |
| **便携 USB 部署** | 无需安装，U盘即插即用 |

### REST API

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/products` | 商品列表（支持 `?platform=` 筛选） |
| `POST` | `/api/products/sync` | 从指定平台同步商品 |
| `GET` | `/api/orders` | 订单列表（支持 `?platform=` `?status=` 筛选） |
| `POST` | `/api/ai/chat` | AI 对话（需 `provider` + `messages`） |
| `GET` | `/api/platforms` | 已注册平台列表 |
| `GET` | `/api/models` | 已配置模型列表 |
| `GET` | `/health` | 健康检查 |

**AI 对话请求示例：**

```bash
curl -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "minimax",
    "messages": [
      {"role": "user", "content": "分析当前店铺的热销商品"}
    ]
  }'
```

**同步淘宝商品示例：**

```bash
curl -X POST http://localhost:3000/api/products/sync \
  -H "Content-Type: application/json" \
  -d '{"platform": "taobao"}'
```

---

## 部署方式

### 环境要求

- **Node.js** ≥ 18.x（本地开发或临时运行）
- **pkg** 打包后可在目标机器直接运行，无需安装 Node.js

### 方式一：本地开发

```bash
# 1. 安装依赖
npm install

# 2. 开发模式（无需编译）
npm run dev

# 或先编译再运行
npm run build
npm start
```

### 方式二：打包为 USB 便携版

```bash
# Windows 版
npm run pack:win    # 输出 xiaolongxia.exe

# macOS 版
npm run pack:mac

# Linux 版
npm run pack:linux
```

打包完成后，将以下文件/目录复制到 U 盘根目录：

```
U盘:/
├── xiaolongxia.exe        # 主程序
├── data/                  # SQLite 数据库（自动创建）
├── config/                # 配置文件（自动创建）
└── scripts/
    ├── start.bat          # Windows 启动脚本
    └── start.sh           # Unix 启动脚本
```

双击 `start.bat`（Windows）或运行 `start.sh`（macOS/Linux）即可启动。

---

## 大模型配置

### 配置 AI 模型

应用启动时会从数据库读取模型配置。如需配置 API Key，可通过以下任一方式：

#### 方式一：直接写入数据库（开发中）

模型配置存储在 `model_configs` 表中，可手动插入配置：

```sql
-- MiniMax 配置
INSERT OR REPLACE INTO model_configs (provider, api_key, base_url, model_name, enabled)
VALUES ('minimax', 'your-api-key-here', 'https://api.minimax.io/v1', 'MiniMax-Text-01', 1);

-- Kimi 配置
INSERT OR REPLACE INTO model_configs (provider, api_key, base_url, model_name, enabled)
VALUES ('kimi', 'your-api-key-here', 'https://api.moonshot.cn/v1', 'moonshot-v1-8k', 1);
```

#### 方式二：环境变量（推荐生产环境）

```bash
# 设置环境变量后启动
export MINIMAX_API_KEY="your-minimax-api-key"
export KIMI_API_KEY="your-kimi-api-key"
npm start
```

### MiniMax API

- **文档**：https://www.minimaxi.com/document
- **默认模型**：MiniMax-Text-01
- **API 地址**：`https://api.minimax.io/v1/text/chatcompletion_v2`

### Kimi API（月之暗面）

- **文档**：https://platform.moonshot.cn/docs
- **默认模型**：moonshot-v1-8k
- **API 地址**：`https://api.moonshot.cn/v1/chat/completions`

---

## 平台插件配置

平台配置存储在 `platform_configs` 表中：

```sql
-- 淘宝配置示例
INSERT OR REPLACE INTO platform_configs (platform, app_key, app_secret, access_token, enabled)
VALUES ('taobao', 'your-app-key', 'your-app-secret', 'your-access-token', 1);
```

当前 MVP 阶段淘宝插件返回 Mock 数据，真实 API 集成开发中。

---

## 项目结构

```
.
├── src/
│   ├── index.ts              # 应用入口
│   ├── App.ts                # REST API 服务器
│   ├── db/
│   │   ├── schema.sql        # 数据库表结构
│   │   └── index.ts          # sql.js 数据库模块
│   ├── ai/
│   │   ├── interfaces.ts     # AI 接口定义
│   │   ├── ModelManager.ts   # AI 模型管理器
│   │   └── providers/
│   │       ├── MiniMaxProvider.ts
│   │       └── KimiProvider.ts
│   ├── plugins/
│   │   ├── platform-core/
│   │   │   ├── types.ts          # 平台数据类型
│   │   │   └── PlatformPlugin.ts # 平台插件基类
│   │   ├── PluginRegistry.ts      # 插件注册中心
│   │   └── taobao/
│   │       └── TaobaoPlugin.ts   # 淘宝插件
│   └── ecommerce/
│       ├── ProductRepository.ts   # 商品仓储
│       └── OrderRepository.ts     # 订单仓储
├── data/                    # 数据库文件目录（运行时创建）
├── config/                  # 配置目录（运行时创建）
├── scripts/
│   ├── start.bat            # Windows 启动
│   ├── start.sh             # Unix 启动
│   └── install-deps.bat     # 依赖安装
└── package.json
```

---

## 测试

```bash
# 运行所有测试
npm test

# 运行单个测试文件
npx jest src/__tests__/smoke.test.ts

# 查看测试覆盖率
npx jest --coverage
```
