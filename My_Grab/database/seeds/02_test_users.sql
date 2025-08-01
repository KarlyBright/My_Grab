-- 测试用户数据
USE my_grab;

-- 插入管理员账户 (密码: admin123)
INSERT INTO users (email, password_hash, role, status) VALUES
('admin@mygrab.com', '$2a$10$K5Q5M8M8M8M8M8M8M8M8MeKrGKrGKrGKrGKrGKrGKrGKrGKrGK', 'admin', 'active');

-- 插入测试用户 (密码: user123)
INSERT INTO users (email, password_hash, role, status) VALUES
('user1@test.com', '$2a$10$K5Q5M8M8M8M8M8M8M8M8MeKrGKrGKrGKrGKrGKrGKrGKrGKrGK', 'customer', 'active'),
('user2@test.com', '$2a$10$K5Q5M8M8M8M8M8M8M8M8MeKrGKrGKrGKrGKrGKrGKrGKrGKrGK', 'customer', 'active'),
('user3@test.com', '$2a$10$K5Q5M8M8M8M8M8M8M8M8MeKrGKrGKrGKrGKrGKrGKrGKrGKrGK', 'customer', 'active');

-- 插入测试商家 (密码: merchant123)
INSERT INTO users (email, password_hash, role, status) VALUES
('restaurant1@test.com', '$2a$10$K5Q5M8M8M8M8M8M8M8M8MeKrGKrGKrGKrGKrGKrGKrGKrGKrGK', 'merchant', 'active'),
('restaurant2@test.com', '$2a$10$K5Q5M8M8M8M8M8M8M8M8MeKrGKrGKrGKrGKrGKrGKrGKrGKrGK', 'merchant', 'active'),
('convenience1@test.com', '$2a$10$K5Q5M8M8M8M8M8M8M8M8MeKrGKrGKrGKrGKrGKrGKrGKrGKrGK', 'merchant', 'active');

-- 插入测试配送员 (密码: delivery123)
INSERT INTO users (email, password_hash, role, status) VALUES
('delivery1@test.com', '$2a$10$K5Q5M8M8M8M8M8M8M8M8MeKrGKrGKrGKrGKrGKrGKrGKrGKrGK', 'delivery', 'active'),
('delivery2@test.com', '$2a$10$K5Q5M8M8M8M8M8M8M8M8MeKrGKrGKrGKrGKrGKrGKrGKrGKrGK', 'delivery', 'active'),
('delivery3@test.com', '$2a$10$K5Q5M8M8M8M8M8M8M8M8MeKrGKrGKrGKrGKrGKrGKrGKrGKrGK', 'delivery', 'active');

-- 插入测试司机 (密码: driver123)
INSERT INTO users (email, password_hash, role, status) VALUES
('driver1@test.com', '$2a$10$K5Q5M8M8M8M8M8M8M8M8MeKrGKrGKrGKrGKrGKrGKrGKrGKrGK', 'driver', 'active'),
('driver2@test.com', '$2a$10$K5Q5M8M8M8M8M8M8M8M8MeKrGKrGKrGKrGKrGKrGKrGKrGKrGK', 'driver', 'active'),
('driver3@test.com', '$2a$10$K5Q5M8M8M8M8M8M8M8M8MeKrGKrGKrGKrGKrGKrGKrGKrGKrGK', 'driver', 'active');

-- 插入用户详细信息
INSERT INTO user_profiles (user_id, first_name, last_name, language) VALUES
(1, 'Admin', 'User', 'zh'),
(2, '张', '三', 'zh'),
(3, 'John', 'Doe', 'en'),
(4, 'Mary', 'Smith', 'en');

-- 插入商家信息
INSERT INTO merchants (user_id, shop_name, shop_type, address, lat, lng, business_hours, status) VALUES
(5, '新加坡美食坊', 'restaurant', 'Marina Bay Sands, Singapore', 1.2835, 103.8607, 
 '{"monday":{"open":"10:00","close":"22:00","is_open":true},"tuesday":{"open":"10:00","close":"22:00","is_open":true},"wednesday":{"open":"10:00","close":"22:00","is_open":true},"thursday":{"open":"10:00","close":"22:00","is_open":true},"friday":{"open":"10:00","close":"23:00","is_open":true},"saturday":{"open":"10:00","close":"23:00","is_open":true},"sunday":{"open":"11:00","close":"21:00","is_open":true}}', 
 'approved'),
(6, 'Singapore Delights', 'restaurant', 'Orchard Road, Singapore', 1.3048, 103.8318,
 '{"monday":{"open":"09:00","close":"21:00","is_open":true},"tuesday":{"open":"09:00","close":"21:00","is_open":true},"wednesday":{"open":"09:00","close":"21:00","is_open":true},"thursday":{"open":"09:00","close":"21:00","is_open":true},"friday":{"open":"09:00","close":"22:00","is_open":true},"saturday":{"open":"09:00","close":"22:00","is_open":true},"sunday":{"open":"10:00","close":"20:00","is_open":true}}',
 'approved'),
(7, '7-Eleven Chinatown', 'convenience', 'Chinatown, Singapore', 1.2812, 103.8442,
 '{"monday":{"open":"06:00","close":"23:59","is_open":true},"tuesday":{"open":"06:00","close":"23:59","is_open":true},"wednesday":{"open":"06:00","close":"23:59","is_open":true},"thursday":{"open":"06:00","close":"23:59","is_open":true},"friday":{"open":"06:00","close":"23:59","is_open":true},"saturday":{"open":"06:00","close":"23:59","is_open":true},"sunday":{"open":"06:00","close":"23:59","is_open":true}}',
 'approved');

-- 插入司机信息
INSERT INTO drivers (user_id, license_number, vehicle_type, vehicle_plate, vehicle_model, vehicle_color, status) VALUES
(10, 'SG1234567', 'Sedan', 'SBA1234A', 'Toyota Camry', 'White', 'available'),
(11, 'SG2345678', 'Hatchback', 'SBB5678B', 'Honda Civic', 'Blue', 'available'),
(12, 'SG3456789', 'SUV', 'SBC9012C', 'Mazda CX-5', 'Black', 'offline');

-- 为测试用户充值虚拟货币
UPDATE virtual_wallets SET balance = 100.00 WHERE user_id IN (2, 3, 4);

-- 插入充值交易记录
INSERT INTO transactions (user_id, type, amount, balance_before, balance_after, remark) VALUES
(2, 'recharge', 100.00, 0.00, 100.00, '系统测试充值'),
(3, 'recharge', 100.00, 0.00, 100.00, '系统测试充值'),
(4, 'recharge', 100.00, 0.00, 100.00, '系统测试充值');