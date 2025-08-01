import { Request, Response, NextFunction } from 'express';
import { config } from '@/utils/config';

// 自定义错误类
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// 异步错误捕获包装器
export const catchAsync = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// 全局错误处理中间件
export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let error = { ...err };
  error.message = err.message;

  // 记录错误
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString(),
  });

  // MySQL错误处理
  if (err.code === 'ER_DUP_ENTRY') {
    const message = '数据已存在';
    error = new AppError(message, 400);
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    const message = '引用的数据不存在';
    error = new AppError(message, 400);
  }

  // Validation错误处理
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors || {})
      .map((val: any) => val.message)
      .join(', ');
    error = new AppError(message, 400);
  }

  // JWT错误处理
  if (err.name === 'JsonWebTokenError') {
    const message = '无效的访问令牌';
    error = new AppError(message, 401);
  }

  if (err.name === 'TokenExpiredError') {
    const message = '访问令牌已过期';
    error = new AppError(message, 401);
  }

  // 文件上传错误处理
  if (err.code === 'LIMIT_FILE_SIZE') {
    const message = '文件大小超出限制';
    error = new AppError(message, 400);
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    const message = '不支持的文件类型';
    error = new AppError(message, 400);
  }

  // 默认错误
  const statusCode = error.statusCode || 500;
  const message = error.message || '服务器内部错误';

  const response: any = {
    success: false,
    error: message,
  };

  // 开发环境下返回错误堆栈
  if (config.server.nodeEnv === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

// 404错误处理
export const notFound = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    error: `请求的资源 ${req.originalUrl} 不存在`,
  });
};