# My Grab - 综合服务平台

类似Grab的综合服务平台，包含外卖配送和网约车两大核心功能。

## 项目结构

```
My_Grab/
├── frontend/          # React + TypeScript 前端项目
│   ├── admin/        # 管理后台
│   ├── customer/     # 用户端
│   ├── merchant/     # 商家端
│   ├── delivery/     # 配送员端
│   └── driver/       # 司机端
├── backend/          # Node.js + Express + TypeScript 后端
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middlewares/
│   │   └── services/
│   └── tests/
├── database/         # 数据库相关文件
│   ├── schema.sql    # 数据库结构
│   └── seeds/        # 初始化数据
├── docker/           # Docker配置文件
└── docs/            # 文档
```

## 技术栈

- **前端**: React + TypeScript + Ant Design
- **后端**: Node.js + Express + TypeScript
- **数据库**: MySQL + Redis
- **地图服务**: Google Maps API
- **实时通信**: Socket.io
- **部署**: Docker + Nginx

## 核心功能

### 多角色系统
- 用户端：外卖下单、打车服务
- 商家端：店铺管理、订单处理
- 配送员端：接单配送
- 司机端：接单服务
- 管理后台：平台管理

### 外卖服务
- 商家浏览和搜索
- 购物车和下单
- 订单跟踪
- 虚拟货币支付

### 网约车服务
- 实时定位（模拟GPS）
- 司机匹配
- 行程跟踪
- 费用计算

## 开发环境

1. 安装依赖
```bash
# 前端
cd frontend && npm install

# 后端
cd backend && npm install
```

2. 启动服务
```bash
# 后端
cd backend && npm run dev

# 前端
cd frontend && npm start
```

3. 数据库初始化
```bash
mysql -u root -p < database/schema.sql
```

## 项目特点

- 🌐 多语言支持（中文/英文）
- 💰 虚拟货币系统
- 📍 模拟GPS定位
- 🔒 角色权限管理
- 📱 响应式设计
- ⚡ 实时通信
