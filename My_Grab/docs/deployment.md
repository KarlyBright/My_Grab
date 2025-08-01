# My Grab 部署指南

## 1. 环境要求

### 系统要求
- **操作系统**: Ubuntu 20.04+ / CentOS 8+ / Docker环境
- **CPU**: 最少2核心，推荐4核心以上
- **内存**: 最少4GB，推荐8GB以上
- **存储**: 最少20GB可用空间

### 软件依赖
- **Docker**: 20.10+
- **Docker Compose**: 2.0+
- **Node.js**: 18+ (如果本地开发)
- **MySQL**: 8.0+
- **Redis**: 7.0+
- **Nginx**: 1.20+

## 2. 部署步骤

### 2.1 使用Docker快速部署（推荐）

1. **下载项目代码**
```bash
git clone <your-repository-url>
cd My_Grab
```

2. **配置环境变量**
```bash
# 复制环境变量配置文件
cp backend/.env.example backend/.env

# 编辑环境变量
nano backend/.env
```

必须修改的环境变量：
```env
# 数据库密码（必须修改）
DB_PASSWORD=your_secure_password

# JWT密钥（必须修改）
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters

# Google Maps API密钥
GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# 生产环境设置
NODE_ENV=production
```

3. **启动服务**
```bash
cd docker
docker-compose up -d
```

4. **初始化数据库**
```bash
# 数据库会自动初始化，包含测试数据
# 检查服务状态
docker-compose ps

# 查看日志
docker-compose logs -f backend
```

5. **访问应用**
- 前端应用: http://your-server-ip
- 后端API: http://your-server-ip/api/v1
- API健康检查: http://your-server-ip/api/v1/health

### 2.2 手动部署

#### 2.2.1 部署数据库

1. **安装MySQL**
```bash
# Ubuntu
sudo apt update
sudo apt install mysql-server

# 安全配置
sudo mysql_secure_installation
```

2. **创建数据库和用户**
```sql
CREATE DATABASE my_grab CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'my_grab_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON my_grab.* TO 'my_grab_user'@'localhost';
FLUSH PRIVILEGES;
```

3. **导入数据库结构**
```bash
mysql -u my_grab_user -p my_grab < database/schema.sql
mysql -u my_grab_user -p my_grab < database/seeds/01_system_data.sql
mysql -u my_grab_user -p my_grab < database/seeds/02_test_users.sql
mysql -u my_grab_user -p my_grab < database/seeds/03_test_products.sql
```

#### 2.2.2 部署Redis

```bash
# Ubuntu
sudo apt install redis-server

# 启动Redis
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

#### 2.2.3 部署后端

1. **安装Node.js**
```bash
# 使用NodeSource安装最新版本
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

2. **部署后端代码**
```bash
cd backend

# 安装依赖
npm ci --only=production

# 配置环境变量
cp .env.example .env
nano .env

# 构建项目
npm run build

# 使用PM2管理进程
npm install -g pm2

# 启动应用
pm2 start dist/index.js --name "my-grab-backend"
pm2 startup
pm2 save
```

#### 2.2.4 部署前端

1. **构建前端**
```bash
cd frontend

# 安装依赖
npm ci

# 构建生产版本
npm run build
```

2. **配置Nginx**
```bash
sudo apt install nginx

# 创建站点配置
sudo nano /etc/nginx/sites-available/my-grab
```

Nginx配置内容：
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/My_Grab/frontend/build;
    index index.html;

    # API代理
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Socket.IO代理
    location /socket.io/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    # 前端路由处理
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

3. **启用站点**
```bash
sudo ln -s /etc/nginx/sites-available/my-grab /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 3. SSL证书配置（可选）

### 使用Let's Encrypt免费证书

1. **安装Certbot**
```bash
sudo apt install certbot python3-certbot-nginx
```

2. **获取SSL证书**
```bash
sudo certbot --nginx -d your-domain.com
```

3. **自动续期**
```bash
sudo crontab -e
# 添加以下行
0 12 * * * /usr/bin/certbot renew --quiet
```

## 4. 监控和维护

### 4.1 健康检查

- **后端健康检查**: `GET /api/v1/health`
- **前端健康检查**: `GET /health`
- **数据库连接检查**: 查看后端日志

### 4.2 日志管理

```bash
# Docker环境
docker-compose logs -f backend
docker-compose logs -f frontend

# 手动部署
# 后端日志
pm2 logs my-grab-backend

# Nginx日志
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### 4.3 备份策略

1. **数据库备份**
```bash
# 创建备份脚本
#!/bin/bash
DATE=$(date +"%Y%m%d_%H%M%S")
mysqldump -u my_grab_user -p my_grab | gzip > /backup/my_grab_$DATE.sql.gz

# 设置定时任务
0 2 * * * /path/to/backup_script.sh
```

2. **文件备份**
```bash
# 备份上传的文件
tar -czf /backup/uploads_$(date +%Y%m%d).tar.gz /path/to/uploads/
```

### 4.4 性能优化

1. **数据库优化**
```sql
-- 添加必要的索引
-- 优化慢查询
-- 配置MySQL缓存
```

2. **Redis缓存策略**
```bash
# 配置Redis持久化
# 设置合适的内存限制
# 监控缓存命中率
```

3. **Nginx优化**
```nginx
# 启用Gzip压缩
# 配置静态资源缓存
# 设置连接池
```

## 5. 故障排除

### 5.1 常见问题

1. **数据库连接失败**
   - 检查数据库服务状态
   - 验证连接字符串和密码
   - 检查防火墙设置

2. **Redis连接失败**
   - 检查Redis服务状态
   - 验证Redis配置
   - 检查内存使用情况

3. **文件上传失败**
   - 检查uploads目录权限
   - 验证文件大小限制
   - 检查磁盘空间

4. **Socket.IO连接失败**
   - 检查Nginx代理配置
   - 验证WebSocket支持
   - 检查防火墙设置

### 5.2 性能问题

1. **响应速度慢**
   - 检查数据库查询性能
   - 优化Redis缓存策略
   - 检查服务器资源使用

2. **内存使用过高**
   - 检查Node.js内存泄漏
   - 优化Redis内存使用
   - 调整数据库缓存设置

## 6. 扩展部署

### 6.1 负载均衡

使用Nginx配置多个后端实例：

```nginx
upstream backend {
    server 127.0.0.1:3001;
    server 127.0.0.1:3002;
    server 127.0.0.1:3003;
}
```

### 6.2 数据库集群

配置MySQL主从复制或集群部署。

### 6.3 CDN配置

使用CDN加速静态资源访问。

## 7. 安全建议

1. **防火墙配置**
   - 只开放必要端口（80, 443, 22）
   - 限制数据库端口访问

2. **系统更新**
   - 定期更新系统补丁
   - 及时更新依赖包

3. **访问控制**
   - 使用强密码
   - 启用SSH密钥认证
   - 配置失败登录锁定

4. **数据加密**
   - 使用HTTPS
   - 加密敏感数据
   - 定期轮换密钥