-- 测试商品数据
USE my_grab;

-- 插入新加坡美食坊的商品
INSERT INTO products (merchant_id, category_id, name, name_en, description, description_en, price, is_available) VALUES
-- 主食类
(1, 1, '海南鸡饭', 'Hainanese Chicken Rice', '正宗新加坡海南鸡饭，配香米饭', 'Authentic Singaporean Hainanese Chicken Rice with fragrant rice', 8.50, true),
(1, 1, '叉烧饭', 'Char Siu Rice', '港式叉烧配白米饭', 'Hong Kong style char siu with steamed rice', 9.00, true),
(1, 1, '咖喱鸡饭', 'Curry Chicken Rice', '马来咖喱鸡配香米饭', 'Malaysian curry chicken with fragrant rice', 8.00, true),
(1, 1, '排骨面', 'Pork Rib Noodles', '新鲜排骨汤面', 'Fresh pork rib soup noodles', 7.50, true),

-- 饮品类
(1, 2, '拉茶', 'Teh Tarik', '马来传统拉茶', 'Traditional Malaysian pulled tea', 2.50, true),
(1, 2, '咖啡乌', 'Kopi O', '传统新加坡黑咖啡', 'Traditional Singaporean black coffee', 2.00, true),
(1, 2, '柠檬茶', 'Lemon Tea', '新鲜柠檬茶', 'Fresh lemon tea', 3.00, true),
(1, 2, '青柠汽水', 'Lime Juice', '新鲜青柠汁', 'Fresh lime juice', 3.50, true),

-- 甜品类
(1, 4, '红豆冰', 'Ice Kachang', '传统新加坡红豆冰', 'Traditional Singaporean shaved ice dessert', 4.50, true),
(1, 4, '椰浆饭布丁', 'Coconut Rice Pudding', '椰浆制作的米布丁', 'Rice pudding made with coconut milk', 3.50, true);

-- 插入Singapore Delights的商品
INSERT INTO products (merchant_id, category_id, name, name_en, description, description_en, price, is_available) VALUES
-- 主食类
(2, 1, '肉骨茶', 'Bak Kut Teh', '新加坡传统肉骨茶', 'Traditional Singaporean pork rib soup', 12.00, true),
(2, 1, '福建炒面', 'Hokkien Mee', '传统福建炒面', 'Traditional Hokkien fried noodles', 6.50, true),
(2, 1, '炒粿条', 'Char Kway Teow', '湿炒河粉', 'Wet fried flat rice noodles', 7.00, true),
(2, 1, '椰浆饭', 'Nasi Lemak', '马来椰浆饭套餐', 'Malaysian coconut rice set', 8.50, true),

-- 饮品类
(2, 2, '薏米水', 'Barley Water', '清热薏米水', 'Cooling barley water', 2.50, true),
(2, 2, '甘蔗汁', 'Sugar Cane Juice', '新鲜甘蔗汁', 'Fresh sugar cane juice', 3.00, true),
(2, 2, '美禄', 'Milo', '热美禄饮品', 'Hot Milo drink', 2.80, true),

-- 小食类
(2, 3, '咖喱角', 'Curry Puff', '酥脆咖喱角', 'Crispy curry puff', 2.00, true),
(2, 3, '春卷', 'Spring Roll', '新鲜蔬菜春卷', 'Fresh vegetable spring roll', 3.00, true),
(2, 3, '薄饼', 'Popiah', '传统薄饼卷', 'Traditional popiah roll', 4.50, true);

-- 插入7-Eleven的商品
INSERT INTO products (merchant_id, category_id, name, name_en, description, description_en, price, is_available) VALUES
-- 日用品类
(3, 5, '矿泉水 500ml', 'Mineral Water 500ml', '纯净矿泉水', 'Pure mineral water', 1.50, true),
(3, 5, '面包', 'Bread', '新鲜白面包', 'Fresh white bread', 2.80, true),
(3, 5, '牛奶 1L', 'Milk 1L', '全脂牛奶', 'Full cream milk', 3.50, true),
(3, 5, '鸡蛋 6个装', 'Eggs 6pcs', '新鲜鸡蛋', 'Fresh chicken eggs', 4.20, true),

-- 零食类
(3, 6, '薯片', 'Potato Chips', '原味薯片', 'Original flavor potato chips', 2.50, true),
(3, 6, '巧克力', 'Chocolate Bar', '牛奶巧克力', 'Milk chocolate bar', 3.00, true),
(3, 6, '饼干', 'Biscuits', '消化饼干', 'Digestive biscuits', 2.20, true),
(3, 6, '口香糖', 'Chewing Gum', '薄荷口香糖', 'Mint chewing gum', 1.80, true),

-- 饮品类
(3, 2, '可乐 330ml', 'Coca Cola 330ml', '经典可口可乐', 'Classic Coca Cola', 2.00, true),
(3, 2, '橙汁 250ml', 'Orange Juice 250ml', '纯天然橙汁', 'Pure orange juice', 2.50, true),
(3, 2, '绿茶 500ml', 'Green Tea 500ml', '无糖绿茶', 'Sugar-free green tea', 2.20, true),
(3, 2, '运动饮料', 'Sports Drink', '电解质运动饮料', 'Electrolyte sports drink', 3.20, true);