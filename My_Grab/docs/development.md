# My Grab 开发指南

## 1. 项目概述

My Grab是一个类似Grab的综合服务平台，包含外卖配送和网约车两大核心功能。项目采用前后端分离架构，支持多角色用户系统和实时通信。

### 1.1 技术栈

**前端**
- React 18 + TypeScript
- Ant Design UI框架
- React Router 6 路由管理
- Zustand 状态管理
- Socket.io-client 实时通信
- i18next 国际化
- Axios HTTP客户端

**后端**
- Node.js + Express + TypeScript
- MySQL 8.0 数据库
- Redis 缓存
- Socket.io 实时通信
- JWT 身份认证
- Multer 文件上传
- Joi 数据验证

**基础设施**
- Docker 容器化
- Nginx 反向代理
- PM2 进程管理

### 1.2 项目结构

```
My_Grab/
├── frontend/          # React前端应用
│   ├── src/
│   │   ├── components/    # 通用组件
│   │   ├── pages/        # 页面组件
│   │   ├── services/     # API服务
│   │   ├── stores/       # 状态管理
│   │   ├── types/        # TypeScript类型
│   │   ├── utils/        # 工具函数
│   │   └── locales/      # 国际化文件
│   └── public/           # 静态资源
├── backend/          # Node.js后端API
│   ├── src/
│   │   ├── controllers/  # 控制器
│   │   ├── models/       # 数据模型
│   │   ├── routes/       # 路由定义
│   │   ├── middlewares/  # 中间件
│   │   ├── services/     # 业务服务
│   │   ├── utils/        # 工具函数
│   │   └── types/        # TypeScript类型
│   └── tests/            # 测试文件
├── database/         # 数据库相关
│   ├── schema.sql        # 数据库结构
│   └── seeds/           # 初始化数据
├── docker/           # Docker配置
└── docs/             # 项目文档
```

## 2. 开发环境搭建

### 2.1 系统要求

- Node.js 18+
- MySQL 8.0+
- Redis 7.0+
- Git

### 2.2 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd My_Grab
```

2. **安装依赖**
```bash
# 安装前端依赖
cd frontend
npm install

# 安装后端依赖
cd ../backend
npm install
```

3. **配置环境变量**
```bash
# 复制环境变量文件
cp backend/.env.example backend/.env

# 编辑配置文件
nano backend/.env
```

4. **启动数据库服务**
```bash
# 使用Docker启动MySQL和Redis
cd docker
docker-compose up -d mysql redis
```

5. **初始化数据库**
```bash
# 导入数据库结构和测试数据
mysql -u root -p < database/schema.sql
mysql -u my_grab_user -p my_grab < database/seeds/01_system_data.sql
mysql -u my_grab_user -p my_grab < database/seeds/02_test_users.sql
mysql -u my_grab_user -p my_grab < database/seeds/03_test_products.sql
```

6. **启动开发服务**
```bash
# 启动后端
cd backend
npm run dev

# 启动前端（新终端）
cd frontend
npm start
```

## 3. 开发规范

### 3.1 代码规范

**TypeScript规范**
- 使用严格模式
- 优先使用interface定义类型
- 避免使用any类型
- 使用枚举定义常量

**命名规范**
- 文件名使用PascalCase（组件）或camelCase（工具）
- 组件使用PascalCase
- 变量和函数使用camelCase
- 常量使用UPPER_SNAKE_CASE
- 数据库表名使用snake_case

**目录结构规范**
```
src/
├── components/
│   ├── common/          # 通用组件
│   ├── forms/           # 表单组件
│   └── layouts/         # 布局组件
├── pages/
│   ├── Auth/            # 认证页面
│   ├── Customer/        # 用户端页面
│   ├── Merchant/        # 商家端页面
│   ├── Delivery/        # 配送员端页面
│   ├── Driver/          # 司机端页面
│   └── Admin/           # 管理后台页面
└── services/
    ├── api.ts           # API基础服务
    ├── auth.ts          # 认证服务
    └── socket.ts        # Socket.io服务
```

### 3.2 Git工作流

**分支策略**
- `main`: 主分支，生产环境代码
- `develop`: 开发分支，集成新功能
- `feature/*`: 功能分支
- `bugfix/*`: 修复分支
- `hotfix/*`: 紧急修复分支

**提交规范**
```
type(scope): description

例如：
feat(auth): add user registration
fix(orders): resolve payment calculation bug
docs(readme): update installation guide
```

提交类型：
- `feat`: 新功能
- `fix`: 修复bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建或辅助工具变动

### 3.3 API设计规范

**RESTful API设计**
```
GET    /api/v1/users           # 获取用户列表
GET    /api/v1/users/:id       # 获取单个用户
POST   /api/v1/users           # 创建用户
PUT    /api/v1/users/:id       # 更新用户
DELETE /api/v1/users/:id       # 删除用户
```

**响应格式**
```json
{
  "success": true,
  "data": {...},
  "message": "操作成功",
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}
```

**错误响应**
```json
{
  "success": false,
  "error": "错误信息",
  "code": "ERROR_CODE"
}
```

## 4. 核心功能开发

### 4.1 用户认证系统

**JWT认证流程**
1. 用户提交登录信息
2. 服务端验证用户名密码
3. 生成JWT token
4. 前端存储token
5. 请求时在header中携带token

**权限控制**
```typescript
// 中间件检查用户权限
export const requireRole = (roles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: '权限不足' });
    }
    next();
  };
};
```

### 4.2 实时通信系统

**Socket.io使用**
```typescript
// 客户端连接
const socket = io('http://localhost:3001', {
  auth: {
    token: localStorage.getItem('token')
  }
});

// 监听订单状态更新
socket.on('order_status_changed', (data) => {
  console.log('订单状态更新:', data);
});

// 发送位置更新
socket.emit('location_update', {
  lat: 1.3521,
  lng: 103.8198
});
```

### 4.3 文件上传系统

**后端文件处理**
```typescript
import multer from 'multer';

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    cb(null, `${uniqueName}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('只允许上传图片文件'));
    }
  }
});
```

### 4.4 数据库操作

**使用Database Helper**
```typescript
// 查询数据
const users = await DatabaseHelper.query<User>(
  'SELECT * FROM users WHERE role = ?',
  ['customer']
);

// 插入数据
const userId = await DatabaseHelper.insert('users', {
  email: 'user@example.com',
  password_hash: hashedPassword,
  role: 'customer'
});

// 事务处理
const connection = await DatabaseHelper.beginTransaction();
try {
  await DatabaseHelper.insert('users', userData);
  await DatabaseHelper.insert('user_profiles', profileData);
  await DatabaseHelper.commitTransaction(connection);
} catch (error) {
  await DatabaseHelper.rollbackTransaction(connection);
  throw error;
}
```

## 5. 测试

### 5.1 单元测试

**后端测试示例**
```typescript
// AuthController.test.ts
import { AuthController } from '../controllers/AuthController';

describe('AuthController', () => {
  let authController: AuthController;

  beforeEach(() => {
    authController = new AuthController();
  });

  test('should register user successfully', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'password123',
      role: 'customer'
    };

    // Mock request and response
    const req = { body: userData } as Request;
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as any;

    await authController.register(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        message: '注册成功'
      })
    );
  });
});
```

**前端测试示例**
```typescript
// LoginForm.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import LoginForm from '../components/LoginForm';

test('renders login form', () => {
  render(<LoginForm />);
  
  expect(screen.getByLabelText(/邮箱/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/密码/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /登录/i })).toBeInTheDocument();
});

test('submits form with valid data', () => {
  const onSubmit = jest.fn();
  render(<LoginForm onSubmit={onSubmit} />);
  
  fireEvent.change(screen.getByLabelText(/邮箱/i), {
    target: { value: 'test@example.com' }
  });
  fireEvent.change(screen.getByLabelText(/密码/i), {
    target: { value: 'password123' }
  });
  
  fireEvent.click(screen.getByRole('button', { name: /登录/i }));
  
  expect(onSubmit).toHaveBeenCalledWith({
    email: 'test@example.com',
    password: 'password123'
  });
});
```

### 5.2 集成测试

**API集成测试**
```typescript
import request from 'supertest';
import app from '../src/app';

describe('POST /api/v1/auth/login', () => {
  test('should login with valid credentials', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123'
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.token).toBeDefined();
  });

  test('should reject invalid credentials', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'test@example.com',
        password: 'wrongpassword'
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
});
```

## 6. 调试和性能优化

### 6.1 后端调试

**使用VS Code调试**
```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Backend",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/backend/src/index.ts",
      "outFiles": ["${workspaceFolder}/backend/dist/**/*.js"],
      "runtimeArgs": ["-r", "ts-node/register"],
      "env": {
        "NODE_ENV": "development"
      }
    }
  ]
}
```

### 6.2 性能监控

**数据库查询优化**
```sql
-- 添加索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_orders_status ON food_orders(status);
CREATE INDEX idx_orders_created_at ON food_orders(created_at);

-- 分析慢查询
SHOW PROCESSLIST;
EXPLAIN SELECT * FROM food_orders WHERE status = 'pending';
```

**Redis缓存策略**
```typescript
// 缓存热门商品
const getCachedProducts = async (merchantId: number) => {
  const cacheKey = `merchant:${merchantId}:products`;
  
  let products = await CacheHelper.get(cacheKey);
  if (!products) {
    products = await DatabaseHelper.query(
      'SELECT * FROM products WHERE merchant_id = ? AND is_available = true',
      [merchantId]
    );
    await CacheHelper.set(cacheKey, products, 300); // 缓存5分钟
  }
  
  return products;
};
```

## 7. 部署和CI/CD

### 7.1 构建脚本

**package.json scripts**
```json
{
  "scripts": {
    "dev": "nodemon src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "lint": "eslint src --ext .ts",
    "lint:fix": "eslint src --ext .ts --fix",
    "typecheck": "tsc --noEmit"
  }
}
```

### 7.2 Docker化

**多阶段构建优化**
```dockerfile
# 构建阶段
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

# 生产阶段
FROM node:18-alpine AS production
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./
EXPOSE 3001
CMD ["node", "dist/index.js"]
```

### 7.3 CI/CD Pipeline

**GitHub Actions示例**
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run test
      - run: npm run lint
      - run: npm run typecheck

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to server
        run: |
          # 部署脚本
          ssh user@server 'cd /app && git pull && docker-compose up -d --build'
```

## 8. 常见问题解决

### 8.1 开发环境问题

**端口占用**
```bash
# 查找占用端口的进程
lsof -i :3001
netstat -tulpn | grep 3001

# 杀死进程
kill -9 <PID>
```

**数据库连接问题**
```bash
# 检查MySQL服务状态
sudo systemctl status mysql

# 重置MySQL密码
sudo mysql
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'new_password';
FLUSH PRIVILEGES;
```

### 8.2 生产环境问题

**内存泄漏排查**
```bash
# 使用Node.js内置工具
node --inspect dist/index.js

# 使用PM2监控
pm2 monit

# 使用clinic.js分析
npm install -g clinic
clinic doctor -- node dist/index.js
```

**数据库性能问题**
```sql
-- 查看慢查询
SELECT * FROM information_schema.processlist WHERE time > 5;

-- 优化表
OPTIMIZE TABLE food_orders;

-- 分析表结构
ANALYZE TABLE products;
```

## 9. 扩展开发

### 9.1 添加新功能模块

1. 创建数据库表结构
2. 定义TypeScript类型
3. 创建控制器和路由
4. 编写前端组件
5. 添加测试用例
6. 更新文档

### 9.2 第三方服务集成

**支付服务集成**
```typescript
// PaymentService.ts
export class PaymentService {
  async processPayment(amount: number, paymentMethod: string) {
    // 集成Stripe、PayPal等支付服务
  }
}
```

**短信服务集成**
```typescript
// SMSService.ts
export class SMSService {
  async sendSMS(phone: string, message: string) {
    // 集成Twilio、阿里云短信等服务
  }
}
```

**推送通知服务**
```typescript
// PushService.ts
export class PushService {
  async sendPushNotification(userId: number, message: string) {
    // 集成Firebase、极光推送等服务
  }
}
```