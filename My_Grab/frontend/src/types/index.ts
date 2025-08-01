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

// 基础用户信息接口
export interface User {
  id: number;
  email: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
}

// 商家信息接口
export interface Merchant {
  id: number;
  user_id: number;
  shop_name: string;
  shop_type: 'restaurant' | 'convenience';
  address: string;
  lat: number;
  lng: number;
  business_hours: BusinessHours;
  status: 'pending' | 'approved' | 'suspended';
  created_at: string;
}

// 营业时间接口
export interface BusinessHours {
  [key: string]: {
    open: string;
    close: string;
    is_open: boolean;
  };
}

// 商品信息接口
export interface Product {
  id: number;
  merchant_id: number;
  category_id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  created_at: string;
}

// 外卖订单接口
export interface FoodOrder {
  id: number;
  order_no: string;
  user_id: number;
  merchant_id: number;
  delivery_person_id?: number;
  total_amount: number;
  platform_fee: number;
  delivery_address: string;
  scheduled_time?: string;
  status: OrderStatus;
  created_at: string;
  items: OrderItem[];
}

// 订单项接口
export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  price: number;
  product: Product;
}

// 打车订单接口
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
  created_at: string;
}

// 位置信息接口
export interface Location {
  lat: number;
  lng: number;
  address?: string;
}

// 虚拟钱包接口
export interface Wallet {
  user_id: number;
  balance: number;
  created_at: string;
  updated_at: string;
}

// 交易记录接口
export interface Transaction {
  id: number;
  user_id: number;
  type: 'recharge' | 'payment' | 'refund';
  amount: number;
  order_id?: string;
  remark?: string;
  created_at: string;
}

// API响应接口
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// 分页接口
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// 分页响应接口
export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: Pagination;
  message?: string;
}