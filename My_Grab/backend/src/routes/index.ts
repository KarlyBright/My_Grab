import { Express } from 'express';
import authRoutes from './auth';
import userRoutes from './users';
import merchantRoutes from './merchants';
import productRoutes from './products';
import orderRoutes from './orders';
import rideRoutes from './rides';
import walletRoutes from './wallet';
import adminRoutes from './admin';
import uploadRoutes from './upload';

export const setupRoutes = (app: Express, apiPrefix: string): void => {
  // 认证路由
  app.use(`${apiPrefix}/auth`, authRoutes);
  
  // 用户路由
  app.use(`${apiPrefix}/users`, userRoutes);
  
  // 商家路由
  app.use(`${apiPrefix}/merchants`, merchantRoutes);
  
  // 商品路由
  app.use(`${apiPrefix}/products`, productRoutes);
  
  // 外卖订单路由
  app.use(`${apiPrefix}/orders`, orderRoutes);
  
  // 打车订单路由
  app.use(`${apiPrefix}/rides`, rideRoutes);
  
  // 钱包路由
  app.use(`${apiPrefix}/wallet`, walletRoutes);
  
  // 管理员路由
  app.use(`${apiPrefix}/admin`, adminRoutes);
  
  // 文件上传路由
  app.use(`${apiPrefix}/upload`, uploadRoutes);
};