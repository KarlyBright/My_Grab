import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '@/utils/config';
import { DatabaseHelper, CacheHelper } from '@/utils/database';
import { AppError } from '@/middlewares/errorHandler';
import { AuthenticatedRequest, UserRole } from '@/types';

export class AuthController {
  // 生成JWT token
  private generateToken(userId: number, email: string, role: UserRole): string {
    return jwt.sign(
      { userId, email, role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
  }

  // 用户注册
  async register(req: Request, res: Response): Promise<void> {
    const {
      email,
      password,
      role,
      phone,
      shopName,
      shopType,
      address,
      licenseNumber,
      vehicleType,
      vehiclePlate,
    } = req.body;

    // 检查用户是否已存在
    const existingUser = await DatabaseHelper.queryOne(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser) {
      throw new AppError('该邮箱已被注册', 400);
    }

    // 密码加密
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // 开始事务
    const connection = await DatabaseHelper.beginTransaction();

    try {
      // 创建用户
      const userId = await DatabaseHelper.insert('users', {
        email,
        password_hash: passwordHash,
        role,
        phone: phone || null,
        status: 'active',
      });

      // 创建用户详细信息
      await DatabaseHelper.insert('user_profiles', {
        user_id: userId,
        language: 'zh',
      });

      // 根据角色创建相应的详细信息
      if (role === 'merchant') {
        await DatabaseHelper.insert('merchants', {
          user_id: userId,
          shop_name: shopName,
          shop_type: shopType,
          address,
          lat: 1.3521, // 默认新加坡坐标
          lng: 103.8198,
          business_hours: JSON.stringify({
            monday: { open: '09:00', close: '21:00', is_open: true },
            tuesday: { open: '09:00', close: '21:00', is_open: true },
            wednesday: { open: '09:00', close: '21:00', is_open: true },
            thursday: { open: '09:00', close: '21:00', is_open: true },
            friday: { open: '09:00', close: '22:00', is_open: true },
            saturday: { open: '09:00', close: '22:00', is_open: true },
            sunday: { open: '10:00', close: '20:00', is_open: true },
          }),
          status: 'pending',
        });
      } else if (role === 'driver') {
        await DatabaseHelper.insert('drivers', {
          user_id: userId,
          license_number: licenseNumber,
          vehicle_type: vehicleType,
          vehicle_plate: vehiclePlate,
          status: 'offline',
        });
      }

      // 提交事务
      await DatabaseHelper.commitTransaction(connection);

      // 生成token
      const token = this.generateToken(userId, email, role);

      // 缓存用户信息
      await CacheHelper.set(`user:${userId}`, {
        id: userId,
        email,
        role,
      }, 3600);

      res.status(201).json({
        success: true,
        data: {
          user: {
            id: userId,
            email,
            role,
            phone,
          },
          token,
        },
        message: '注册成功',
      });
    } catch (error) {
      // 回滚事务
      await DatabaseHelper.rollbackTransaction(connection);
      throw error;
    }
  }

  // 用户登录
  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body;

    // 查找用户
    const user = await DatabaseHelper.queryOne(
      'SELECT id, email, password_hash, role, status FROM users WHERE email = ?',
      [email]
    );

    if (!user) {
      throw new AppError('邮箱或密码错误', 401);
    }

    if (user.status !== 'active') {
      throw new AppError('账户已被禁用', 401);
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new AppError('邮箱或密码错误', 401);
    }

    // 生成token
    const token = this.generateToken(user.id, user.email, user.role);

    // 缓存用户信息
    await CacheHelper.set(`user:${user.id}`, {
      id: user.id,
      email: user.email,
      role: user.role,
    }, 3600);

    // 记录登录时间
    await DatabaseHelper.update(
      'users',
      { updated_at: new Date() },
      'id = ?',
      [user.id]
    );

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
        },
        token,
      },
      message: '登录成功',
    });
  }

  // 用户登出
  async logout(req: AuthenticatedRequest, res: Response): Promise<void> {
    if (req.user) {
      // 删除缓存的用户信息
      await CacheHelper.del(`user:${req.user.id}`);
    }

    res.json({
      success: true,
      message: '登出成功',
    });
  }

  // 刷新token
  async refreshToken(req: Request, res: Response): Promise<void> {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      throw new AppError('访问令牌缺失', 401);
    }

    try {
      const decoded = jwt.verify(token, config.jwt.secret, { ignoreExpiration: true }) as any;
      
      // 验证用户是否仍然存在
      const user = await DatabaseHelper.queryOne(
        'SELECT id, email, role, status FROM users WHERE id = ? AND status = "active"',
        [decoded.userId]
      );

      if (!user) {
        throw new AppError('用户不存在或已被禁用', 401);
      }

      // 生成新token
      const newToken = this.generateToken(user.id, user.email, user.role);

      res.json({
        success: true,
        data: {
          token: newToken,
        },
        message: 'Token刷新成功',
      });
    } catch (error) {
      throw new AppError('无效的访问令牌', 401);
    }
  }

  // 请求重置密码
  async requestPasswordReset(req: Request, res: Response): Promise<void> {
    const { email } = req.body;

    const user = await DatabaseHelper.queryOne(
      'SELECT id, email FROM users WHERE email = ? AND status = "active"',
      [email]
    );

    if (!user) {
      // 为了安全，即使用户不存在也返回成功
      res.json({
        success: true,
        message: '如果邮箱存在，重置密码链接已发送',
      });
      return;
    }

    // 生成重置token
    const resetToken = jwt.sign(
      { userId: user.id, type: 'password_reset' },
      config.jwt.secret,
      { expiresIn: '1h' }
    );

    // 缓存重置token
    await CacheHelper.set(`password_reset:${user.id}`, resetToken, 3600);

    // TODO: 发送重置密码邮件
    // await sendPasswordResetEmail(user.email, resetToken);

    res.json({
      success: true,
      message: '重置密码链接已发送到您的邮箱',
    });
  }

  // 验证重置密码token
  async verifyResetToken(req: Request, res: Response): Promise<void> {
    const { token } = req.body;

    try {
      const decoded = jwt.verify(token, config.jwt.secret) as any;
      
      if (decoded.type !== 'password_reset') {
        throw new AppError('无效的重置令牌', 400);
      }

      // 检查缓存的token
      const cachedToken = await CacheHelper.get(`password_reset:${decoded.userId}`);
      if (cachedToken !== token) {
        throw new AppError('重置令牌已失效', 400);
      }

      res.json({
        success: true,
        message: '重置令牌有效',
      });
    } catch (error) {
      throw new AppError('无效或已过期的重置令牌', 400);
    }
  }

  // 更新密码
  async updatePassword(req: AuthenticatedRequest, res: Response): Promise<void> {
    const { currentPassword, newPassword } = req.body;

    if (!req.user) {
      throw new AppError('未认证用户', 401);
    }

    // 获取当前密码
    const user = await DatabaseHelper.queryOne(
      'SELECT password_hash FROM users WHERE id = ?',
      [req.user.id]
    );

    // 验证当前密码
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isCurrentPasswordValid) {
      throw new AppError('当前密码错误', 400);
    }

    // 加密新密码
    const saltRounds = 12;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // 更新密码
    await DatabaseHelper.update(
      'users',
      { password_hash: newPasswordHash },
      'id = ?',
      [req.user.id]
    );

    res.json({
      success: true,
      message: '密码更新成功',
    });
  }

  // 验证邮箱
  async verifyEmail(req: Request, res: Response): Promise<void> {
    // TODO: 实现邮箱验证逻辑
    res.json({
      success: true,
      message: '邮箱验证功能待实现',
    });
  }

  // 发送验证邮件
  async sendVerificationEmail(req: Request, res: Response): Promise<void> {
    // TODO: 实现发送验证邮件逻辑
    res.json({
      success: true,
      message: '验证邮件发送功能待实现',
    });
  }
}