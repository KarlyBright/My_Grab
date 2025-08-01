import { Router } from 'express';
import Joi from 'joi';
import { AuthController } from '@/controllers/AuthController';
import { validate } from '@/middlewares/validation';
import { catchAsync } from '@/middlewares/errorHandler';

const router = Router();
const authController = new AuthController();

// 注册验证规则
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  role: Joi.string().valid('customer', 'merchant', 'delivery', 'driver').required(),
  phone: Joi.string().pattern(/^[+]?[\d\s-()]+$/).optional(),
  // 商家特有字段
  shopName: Joi.when('role', {
    is: 'merchant',
    then: Joi.string().required(),
    otherwise: Joi.forbidden(),
  }),
  shopType: Joi.when('role', {
    is: 'merchant',
    then: Joi.string().valid('restaurant', 'convenience').required(),
    otherwise: Joi.forbidden(),
  }),
  address: Joi.when('role', {
    is: Joi.string().valid('merchant', 'delivery', 'driver'),
    then: Joi.string().required(),
    otherwise: Joi.optional(),
  }),
  // 司机特有字段
  licenseNumber: Joi.when('role', {
    is: 'driver',
    then: Joi.string().required(),
    otherwise: Joi.forbidden(),
  }),
  vehicleType: Joi.when('role', {
    is: 'driver',
    then: Joi.string().required(),
    otherwise: Joi.forbidden(),
  }),
  vehiclePlate: Joi.when('role', {
    is: 'driver',
    then: Joi.string().required(),
    otherwise: Joi.forbidden(),
  }),
});

// 登录验证规则
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// 重置密码验证规则
const resetPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

// 更新密码验证规则
const updatePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).required(),
});

// 用户注册
router.post('/register', 
  validate(registerSchema),
  catchAsync(authController.register.bind(authController))
);

// 用户登录
router.post('/login',
  validate(loginSchema),
  catchAsync(authController.login.bind(authController))
);

// 用户登出
router.post('/logout',
  catchAsync(authController.logout.bind(authController))
);

// 刷新token
router.post('/refresh',
  catchAsync(authController.refreshToken.bind(authController))
);

// 重置密码请求
router.post('/reset-password',
  validate(resetPasswordSchema),
  catchAsync(authController.requestPasswordReset.bind(authController))
);

// 验证重置密码token
router.post('/verify-reset-token',
  catchAsync(authController.verifyResetToken.bind(authController))
);

// 更新密码
router.post('/update-password',
  validate(updatePasswordSchema),
  catchAsync(authController.updatePassword.bind(authController))
);

// 验证邮箱
router.post('/verify-email',
  catchAsync(authController.verifyEmail.bind(authController))
);

// 发送验证邮件
router.post('/send-verification',
  catchAsync(authController.sendVerificationEmail.bind(authController))
);

export default router;