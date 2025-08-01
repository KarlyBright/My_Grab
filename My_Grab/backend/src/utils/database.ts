import mysql from 'mysql2/promise';
import Redis from 'redis';
import { config } from './config';

// MySQL连接池
export const pool = mysql.createPool({
  host: config.database.host,
  port: config.database.port,
  user: config.database.user,
  password: config.database.password,
  database: config.database.name,
  waitForConnections: true,
  connectionLimit: 10,
  acquireTimeout: 60000,
  timeout: 60000,
  reconnect: true,
});

// Redis客户端
export const redisClient = Redis.createClient({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
});

// 初始化数据库连接
export const initializeDatabase = async (): Promise<void> => {
  try {
    // 测试MySQL连接
    const connection = await pool.getConnection();
    console.log('✅ MySQL连接成功');
    connection.release();

    // 连接Redis
    await redisClient.connect();
    console.log('✅ Redis连接成功');
  } catch (error) {
    console.error('❌ 数据库连接失败:', error);
    process.exit(1);
  }
};

// 关闭数据库连接
export const closeDatabaseConnections = async (): Promise<void> => {
  try {
    await pool.end();
    await redisClient.disconnect();
    console.log('✅ 数据库连接已关闭');
  } catch (error) {
    console.error('❌ 关闭数据库连接时出错:', error);
  }
};

// 数据库查询辅助函数
export class DatabaseHelper {
  // 执行查询
  static async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    try {
      const [rows] = await pool.execute(sql, params);
      return rows as T[];
    } catch (error) {
      console.error('数据库查询错误:', error);
      throw error;
    }
  }

  // 执行单个查询
  static async queryOne<T = any>(sql: string, params?: any[]): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows.length > 0 ? rows[0] : null;
  }

  // 插入数据
  static async insert(table: string, data: Record<string, any>): Promise<number> {
    const fields = Object.keys(data);
    const placeholders = fields.map(() => '?').join(', ');
    const values = fields.map(field => data[field]);
    
    const sql = `INSERT INTO ${table} (${fields.join(', ')}) VALUES (${placeholders})`;
    
    try {
      const [result] = await pool.execute(sql, values);
      return (result as any).insertId;
    } catch (error) {
      console.error('数据库插入错误:', error);
      throw error;
    }
  }

  // 更新数据
  static async update(table: string, data: Record<string, any>, condition: string, conditionParams?: any[]): Promise<number> {
    const fields = Object.keys(data);
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const values = fields.map(field => data[field]);
    
    const sql = `UPDATE ${table} SET ${setClause} WHERE ${condition}`;
    const params = [...values, ...(conditionParams || [])];
    
    try {
      const [result] = await pool.execute(sql, params);
      return (result as any).affectedRows;
    } catch (error) {
      console.error('数据库更新错误:', error);
      throw error;
    }
  }

  // 删除数据
  static async delete(table: string, condition: string, conditionParams?: any[]): Promise<number> {
    const sql = `DELETE FROM ${table} WHERE ${condition}`;
    
    try {
      const [result] = await pool.execute(sql, conditionParams);
      return (result as any).affectedRows;
    } catch (error) {
      console.error('数据库删除错误:', error);
      throw error;
    }
  }

  // 开始事务
  static async beginTransaction(): Promise<mysql.PoolConnection> {
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    return connection;
  }

  // 提交事务
  static async commitTransaction(connection: mysql.PoolConnection): Promise<void> {
    await connection.commit();
    connection.release();
  }

  // 回滚事务
  static async rollbackTransaction(connection: mysql.PoolConnection): Promise<void> {
    await connection.rollback();
    connection.release();
  }
}

// Redis缓存辅助函数
export class CacheHelper {
  // 设置缓存
  static async set(key: string, value: any, ttl: number = 3600): Promise<void> {
    try {
      const serializedValue = JSON.stringify(value);
      await redisClient.setEx(key, ttl, serializedValue);
    } catch (error) {
      console.error('Redis设置缓存错误:', error);
      throw error;
    }
  }

  // 获取缓存
  static async get<T = any>(key: string): Promise<T | null> {
    try {
      const value = await redisClient.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Redis获取缓存错误:', error);
      throw error;
    }
  }

  // 删除缓存
  static async del(key: string): Promise<void> {
    try {
      await redisClient.del(key);
    } catch (error) {
      console.error('Redis删除缓存错误:', error);
      throw error;
    }
  }

  // 判断缓存是否存在
  static async exists(key: string): Promise<boolean> {
    try {
      const result = await redisClient.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Redis检查缓存存在性错误:', error);
      throw error;
    }
  }
}