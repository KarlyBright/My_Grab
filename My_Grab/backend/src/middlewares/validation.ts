import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { AppError } from './errorHandler';

// 验证中间件生成器
export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      allowUnknown: true,
      stripUnknown: true,
    });

    if (error) {
      const message = error.details
        .map((detail) => detail.message.replace(/"/g, ''))
        .join(', ');
      
      throw new AppError(message, 400);
    }

    next();
  };
};

// 查询参数验证中间件
export const validateQuery = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      allowUnknown: true,
      stripUnknown: true,
    });

    if (error) {
      const message = error.details
        .map((detail) => detail.message.replace(/"/g, ''))
        .join(', ');
      
      throw new AppError(message, 400);
    }

    req.query = value;
    next();
  };
};

// 路径参数验证中间件
export const validateParams = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.params, {
      abortEarly: false,
    });

    if (error) {
      const message = error.details
        .map((detail) => detail.message.replace(/"/g, ''))
        .join(', ');
      
      throw new AppError(message, 400);
    }

    next();
  };
};

// 常用验证规则
export const commonSchemas = {
  // 分页参数
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
  }),

  // ID参数
  id: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),

  // 邮箱
  email: Joi.string().email().required(),

  // 密码
  password: Joi.string().min(8).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).required()
    .messages({
      'string.pattern.base': '密码必须包含至少一个大写字母、一个小写字母和一个数字',
    }),

  // 手机号
  phone: Joi.string().pattern(/^[+]?[\d\s-()]+$/).required(),

  // 坐标
  coordinates: Joi.object({
    lat: Joi.number().min(-90).max(90).required(),
    lng: Joi.number().min(-180).max(180).required(),
  }),

  // 用户角色
  userRole: Joi.string().valid('customer', 'merchant', 'delivery', 'driver', 'admin'),

  // 订单状态
  orderStatus: Joi.string().valid('pending', 'accepted', 'preparing', 'delivering', 'completed', 'cancelled'),

  // 打车订单状态
  rideStatus: Joi.string().valid('pending', 'accepted', 'arriving', 'in_progress', 'completed', 'cancelled'),
};