-- 系统基础数据
USE my_grab;

-- 插入商品分类
INSERT INTO product_categories (name, name_en, sort_order) VALUES
('主食', 'Main Dishes', 1),
('饮品', 'Beverages', 2),
('小食', 'Snacks', 3),
('甜品', 'Desserts', 4),
('日用品', 'Daily Necessities', 5),
('零食', 'Snacks & Candy', 6);

-- 插入系统配置
INSERT INTO system_configs (config_key, config_value, description) VALUES
('platform_fee_food', '0.04', '外卖平台抽成比例 (4%)'),
('platform_fee_ride', '0.08', '打车平台抽成比例 (8%)'),
('delivery_fee_base', '2.50', '基础配送费 (SGD)'),
('ride_fare_base', '3.50', '打车起步价 (SGD)'),
('ride_fare_per_km', '0.80', '打车每公里费用 (SGD)'),
('ride_fare_per_minute', '0.20', '打车每分钟费用 (SGD)'),
('max_delivery_distance', '15', '最大配送距离 (km)'),
('default_language', 'zh', '默认语言'),
('currency_symbol', 'S$', '货币符号'),
('timezone', 'Asia/Singapore', '时区设置');

-- 插入优惠券
INSERT INTO coupons (code, name, description, type, value, min_amount, usage_limit, start_date, end_date) VALUES
('WELCOME10', '新用户优惠券', '新用户首单立减10元', 'fixed', 10.00, 20.00, 1000, '2025-01-01 00:00:00', '2025-12-31 23:59:59'),
('FOOD5OFF', '外卖5元券', '外卖订单满30元减5元', 'fixed', 5.00, 30.00, 5000, '2025-01-01 00:00:00', '2025-06-30 23:59:59'),
('RIDE20PCT', '打车8折券', '打车订单8折优惠，最高减10元', 'percentage', 20.00, 10.00, 3000, '2025-01-01 00:00:00', '2025-03-31 23:59:59');