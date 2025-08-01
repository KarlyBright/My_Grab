import { Server as SocketIOServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import { config } from '@/utils/config';
import { DatabaseHelper } from '@/utils/database';

interface AuthenticatedSocket extends Socket {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

export const setupSocketIO = (io: SocketIOServer): void => {
  // Socket.IO认证中间件
  io.use(async (socket: any, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, config.jwt.secret) as any;
      
      // 验证用户
      const user = await DatabaseHelper.queryOne(
        'SELECT id, email, role FROM users WHERE id = ? AND status = "active"',
        [decoded.userId]
      );

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    if (!socket.user) return;

    console.log(`用户 ${socket.user.email} 已连接 Socket.IO`);

    // 用户加入对应的房间
    socket.join(`user:${socket.user.id}`);
    socket.join(`role:${socket.user.role}`);

    // 如果是司机或配送员，加入位置追踪房间
    if (socket.user.role === 'driver' || socket.user.role === 'delivery') {
      socket.join('location_tracking');
    }

    // 处理位置更新
    socket.on('location_update', async (data: { lat: number; lng: number }) => {
      try {
        const { lat, lng } = data;
        
        // 更新数据库中的位置信息
        if (socket.user!.role === 'driver') {
          await DatabaseHelper.update(
            'drivers',
            {
              current_lat: lat,
              current_lng: lng,
              last_location_update: new Date(),
            },
            'user_id = ?',
            [socket.user!.id]
          );
        }

        // 广播位置更新给相关用户
        socket.to('location_tracking').emit('location_updated', {
          userId: socket.user!.id,
          role: socket.user!.role,
          lat,
          lng,
          timestamp: new Date(),
        });
      } catch (error) {
        console.error('位置更新错误:', error);
        socket.emit('error', { message: '位置更新失败' });
      }
    });

    // 处理订单状态更新
    socket.on('order_status_update', async (data: { orderId: string; status: string; type: 'food' | 'ride' }) => {
      try {
        const { orderId, status, type } = data;
        
        // 验证权限和更新数据库
        let order;
        if (type === 'food') {
          order = await DatabaseHelper.queryOne(
            'SELECT user_id, merchant_id, delivery_person_id FROM food_orders WHERE order_no = ?',
            [orderId]
          );
        } else {
          order = await DatabaseHelper.queryOne(
            'SELECT user_id, driver_id FROM ride_orders WHERE order_no = ?',
            [orderId]
          );
        }

        if (!order) {
          socket.emit('error', { message: '订单不存在' });
          return;
        }

        // 通知相关用户
        io.to(`user:${order.user_id}`).emit('order_status_changed', {
          orderId,
          status,
          type,
          timestamp: new Date(),
        });

        // 通知商家或司机
        if (type === 'food' && order.merchant_id) {
          io.to(`user:${order.merchant_id}`).emit('order_status_changed', {
            orderId,
            status,
            type,
            timestamp: new Date(),
          });
        } else if (type === 'ride' && order.driver_id) {
          io.to(`user:${order.driver_id}`).emit('order_status_changed', {
            orderId,
            status,
            type,
            timestamp: new Date(),
          });
        }

        console.log(`订单 ${orderId} 状态更新为 ${status}`);
      } catch (error) {
        console.error('订单状态更新错误:', error);
        socket.emit('error', { message: '订单状态更新失败' });
      }
    });

    // 处理司机上线/下线
    socket.on('driver_status_change', async (data: { isOnline: boolean }) => {
      try {
        if (socket.user!.role !== 'driver') {
          socket.emit('error', { message: '权限不足' });
          return;
        }

        const status = data.isOnline ? 'available' : 'offline';
        
        await DatabaseHelper.update(
          'drivers',
          { 
            status,
            is_online: data.isOnline,
            last_location_update: new Date(),
          },
          'user_id = ?',
          [socket.user!.id]
        );

        // 通知管理员
        io.to('role:admin').emit('driver_status_changed', {
          driverId: socket.user!.id,
          status,
          timestamp: new Date(),
        });

        console.log(`司机 ${socket.user!.id} 状态更新为 ${status}`);
      } catch (error) {
        console.error('司机状态更新错误:', error);
        socket.emit('error', { message: '状态更新失败' });
      }
    });

    // 处理新订单通知
    socket.on('new_order_notification', (data: { orderId: string; type: 'food' | 'ride' }) => {
      // 通知相应角色的用户
      if (data.type === 'food') {
        io.to('role:delivery').emit('new_order_available', {
          orderId: data.orderId,
          type: data.type,
          timestamp: new Date(),
        });
      } else {
        io.to('role:driver').emit('new_order_available', {
          orderId: data.orderId,
          type: data.type,
          timestamp: new Date(),
        });
      }
    });

    // 处理聊天消息
    socket.on('send_message', async (data: { 
      recipientId: number; 
      message: string; 
      orderId?: string; 
    }) => {
      try {
        // 发送消息给指定用户
        io.to(`user:${data.recipientId}`).emit('new_message', {
          senderId: socket.user!.id,
          senderEmail: socket.user!.email,
          message: data.message,
          orderId: data.orderId,
          timestamp: new Date(),
        });

        console.log(`消息从 ${socket.user!.id} 发送到 ${data.recipientId}`);
      } catch (error) {
        console.error('消息发送错误:', error);
        socket.emit('error', { message: '消息发送失败' });
      }
    });

    // 断开连接处理
    socket.on('disconnect', async () => {
      console.log(`用户 ${socket.user!.email} 已断开 Socket.IO 连接`);
      
      // 如果是司机，更新状态为离线
      if (socket.user!.role === 'driver') {
        try {
          await DatabaseHelper.update(
            'drivers',
            { 
              status: 'offline',
              is_online: false,
            },
            'user_id = ?',
            [socket.user!.id]
          );
        } catch (error) {
          console.error('更新司机离线状态错误:', error);
        }
      }
    });

    // 错误处理
    socket.on('error', (error) => {
      console.error('Socket错误:', error);
    });
  });

  console.log('✅ Socket.IO服务已设置完成');
};