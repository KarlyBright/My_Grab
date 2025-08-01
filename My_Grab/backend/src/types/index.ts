import { Request } from 'express';

// 用户角色枚举
export enum UserRole {
  CUSTOMER = 'customer',
  MERCHANT = 'merchant',
  DELIVERY = 'delivery',
  DRIVER = 'driver',
  ADMIN = 'admin'
}

// 用户状态枚举
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  BANNED = 'banned'
}

// 订单状态枚举
export enum OrderStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  PREPARING = 'preparing',
  DELIVERING = 'delivering',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

// 打车订单状态枚举
export enum RideStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  ARRIVING = 'arriving',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

// 扩展Request接口，添加用户信息
export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: UserRole;
  };
}

// API响应接口
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// 分页参数接口
export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

// 分页信息接口
export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// 数据库模型接口
export interface User {
  id: number;
  email: string;
  phone?: string;
  password_hash: string;
  role: UserRole;
  status: UserStatus;
  created_at: Date;
  updated_at: Date;
}

export interface Merchant {
  id: number;
  user_id: number;
  shop_name: string;
  shop_type: 'restaurant' | 'convenience';
  address: string;
  lat: number;
  lng: number;
  business_hours: object;
  status: 'pending' | 'approved' | 'suspended';
  created_at: Date;
  updated_at: Date;
}

export interface Product {
  id: number;
  merchant_id: number;
  category_id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface FoodOrder {
  id: number;
  order_no: string;
  user_id: number;
  merchant_id: number;
  delivery_person_id?: number;
  total_amount: number;
  platform_fee: number;
  delivery_address: string;
  scheduled_time?: Date;
  status: OrderStatus;
  created_at: Date;
  updated_at: Date;
}

export interface RideOrder {
  id: number;
  order_no: string;
  user_id: number;
  driver_id?: number;
  pickup_location: string;
  pickup_lat: number;
  pickup_lng: number;
  dropoff_location: string;
  dropoff_lat: number;
  dropoff_lng: number;
  distance: number;
  duration: number;
  fare: number;
  platform_fee: number;
  status: RideStatus;
  created_at: Date;
  updated_at: Date;
}

export interface Wallet {
  user_id: number;
  balance: number;
  created_at: Date;
  updated_at: Date;
}

export interface Transaction {
  id: number;
  user_id: number;
  type: 'recharge' | 'payment' | 'refund';
  amount: number;
  order_id?: string;
  remark?: string;
  created_at: Date;
}

// Socket.io事件接口
export interface SocketEvents {
  // 订单相关事件
  orderCreated: (orderId: string) => void;
  orderStatusUpdated: (orderId: string, status: string) => void;
  
  // 位置追踪事件
  locationUpdate: (data: { userId: number; lat: number; lng: number }) => void;
  
  // 实时通知事件
  notification: (data: { userId: number; message: string; type: string }) => void;
}

// 地理位置接口
export interface Location {
  lat: number;
  lng: number;
  address?: string;
}

// 验证规则接口
export interface ValidationRule {
  field: string;
  rules: string[];
  message?: string;
}