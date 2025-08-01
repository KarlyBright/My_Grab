import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '@/utils/config';
import { AuthenticatedRequest, UserRole } from '@/types';
import { DatabaseHelper } from '@/utils/database';

// JWT认证中间件
export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({
        success: false,
        error: '访问令牌缺失',
      });
      return;
    }

    const decoded = jwt.verify(token, config.jwt.secret) as any;
    
    // 验证用户是否仍然存在且状态正常
    const user = await DatabaseHelper.queryOne(
      'SELECT id, email, role, status FROM users WHERE id = ? AND status = "active"',
      [decoded.userId]
    );

    if (!user) {
      res.status(401).json({
        success: false,
        error: '用户不存在或已被禁用',
      });
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        success: false,
        error: '无效的访问令牌',
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: '服务器内部错误',
    });
  }
};

// 角色权限中间件
export const authorizeRoles = (...roles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: '未认证用户',
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: '权限不足',
      });
      return;
    }

    next();
  };
};

// 管理员权限中间件
export const requireAdmin = authorizeRoles(UserRole.ADMIN);

// 商家权限中间件
export const requireMerchant = authorizeRoles(UserRole.MERCHANT, UserRole.ADMIN);

// 配送员权限中间件
export const requireDelivery = authorizeRoles(UserRole.DELIVERY, UserRole.ADMIN);

// 司机权限中间件
export const requireDriver = authorizeRoles(UserRole.DRIVER, UserRole.ADMIN);

// 用户权限中间件
export const requireCustomer = authorizeRoles(UserRole.CUSTOMER, UserRole.ADMIN);

// 可选认证中间件（允许匿名访问，但如果有token则验证）
export const optionalAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      next();
      return;
    }

    const decoded = jwt.verify(token, config.jwt.secret) as any;
    
    const user = await DatabaseHelper.queryOne(
      'SELECT id, email, role, status FROM users WHERE id = ? AND status = "active"',
      [decoded.userId]
    );

    if (user) {
      req.user = {
        id: user.id,
        email: user.email,
        role: user.role,
      };
    }

    next();
  } catch (error) {
    // 如果token无效，继续请求但不设置用户信息
    next();
  }
};