import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { Server } from 'socket.io';
import { createServer } from 'http';
import { config, validateConfig } from '@/utils/config';
import { initializeDatabase, closeDatabaseConnections } from '@/utils/database';
import { errorHandler } from '@/middlewares/errorHandler';
import { setupRoutes } from '@/routes';
import { setupSocketIO } from '@/services/socketService';

class Application {
  private app: express.Application;
  private server: any;
  private io: Server;

  constructor() {
    this.app = express();
    this.server = createServer(this.app);
    this.io = new Server(this.server, {
      cors: {
        origin: config.socket.corsOrigin,
        credentials: true,
      },
    });
  }

  private setupMiddlewares(): void {
    // 安全中间件
    this.app.use(helmet());
    
    // CORS配置
    this.app.use(cors({
      origin: config.cors.origin,
      credentials: true,
    }));

    // 压缩中间件
    this.app.use(compression());

    // 请求日志
    if (config.server.nodeEnv === 'development') {
      this.app.use(morgan('dev'));
    } else {
      this.app.use(morgan('combined'));
    }

    // 解析JSON和URL编码的请求体
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // 限流中间件
    const limiter = rateLimit({
      windowMs: config.rateLimit.windowMs,
      max: config.rateLimit.maxRequests,
      message: {
        success: false,
        error: '请求过于频繁，请稍后再试',
      },
    });
    this.app.use(limiter);

    // 静态文件服务
    this.app.use('/uploads', express.static(config.upload.directory));
  }

  private setupRoutes(): void {
    // 健康检查路由
    this.app.get('/health', (req, res) => {
      res.json({
        success: true,
        message: 'My Grab API Server is running',
        timestamp: new Date().toISOString(),
        environment: config.server.nodeEnv,
      });
    });

    // API路由
    setupRoutes(this.app, config.server.apiPrefix);

    // 404处理
    this.app.use('*', (req, res) => {
      res.status(404).json({
        success: false,
        error: '请求的资源不存在',
      });
    });

    // 错误处理中间件
    this.app.use(errorHandler);
  }

  private setupSocketIO(): void {
    setupSocketIO(this.io);
  }

  private setupGracefulShutdown(): void {
    const gracefulShutdown = async (signal: string) => {
      console.log(`\n收到 ${signal} 信号，正在优雅关闭服务器...`);
      
      // 关闭HTTP服务器
      this.server.close(async () => {
        console.log('✅ HTTP服务器已关闭');
        
        // 关闭数据库连接
        await closeDatabaseConnections();
        
        console.log('👋 服务器已优雅关闭');
        process.exit(0);
      });

      // 强制关闭超时
      setTimeout(() => {
        console.error('❌ 强制关闭服务器');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  }

  public async start(): Promise<void> {
    try {
      // 验证配置
      validateConfig();
      console.log('✅ 配置验证通过');

      // 初始化数据库
      await initializeDatabase();

      // 设置中间件
      this.setupMiddlewares();
      console.log('✅ 中间件设置完成');

      // 设置路由
      this.setupRoutes();
      console.log('✅ 路由设置完成');

      // 设置Socket.IO
      this.setupSocketIO();
      console.log('✅ Socket.IO设置完成');

      // 设置优雅关闭
      this.setupGracefulShutdown();

      // 启动服务器
      this.server.listen(config.server.port, () => {
        console.log(`🚀 My Grab API服务器启动成功`);
        console.log(`📍 服务地址: http://localhost:${config.server.port}`);
        console.log(`📍 API基础路径: ${config.server.apiPrefix}`);
        console.log(`🌍 运行环境: ${config.server.nodeEnv}`);
        console.log(`⏰ 启动时间: ${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Singapore' })}`);
      });

    } catch (error) {
      console.error('❌ 服务器启动失败:', error);
      process.exit(1);
    }
  }
}

// 启动应用
const app = new Application();
app.start();