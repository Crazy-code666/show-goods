-- ============ 初始数据 seed ============

INSERT INTO regions (id, name, sort) VALUES
  (1, '济南', 1),
  (2, '青岛', 2),
  (3, '烟台', 3);

INSERT INTO schools (id, name, region_id, wechat, sort) VALUES
  (1, '济南大学', 1, 'SJK041023', 1),
  (2, '山东大学', 1, 'SJK041023', 2),
  (3, '齐鲁工业大学', 1, 'SJK041023', 3),
  (4, '中国海洋大学', 2, 'SJK041023', 1),
  (5, '青岛大学', 2, 'SJK041023', 2),
  (6, '烟台大学', 3, 'SJK041023', 1),
  (7, '鲁东大学', 3, 'SJK041023', 2);

INSERT INTO categories (id, name, sort) VALUES
  (1, '运动鞋', 1),
  (2, '数码潮品', 2),
  (3, '箱包服饰', 3),
  (4, '生活好物', 4);

-- 商品示例（image 封面、images 轮播、description 图文 JSON）
INSERT INTO products (id, name, category_id, price, original_price, image, images, description, status) VALUES
  (1, '轻便透气跑步鞋', 1, 299, 399, 'https://dummyimage.com/600x600/4a90d9/ffffff&text=Shoes+1', '["https://dummyimage.com/600x600/4a90d9/ffffff&text=Shoes+1","https://dummyimage.com/600x600/4a90d9/ffffff&text=Shoes+1b"]', '[{"type":"text","text":"网面透气鞋面，轻量缓震中底，日常跑步、通勤百搭。"},{"type":"image","url":"https://dummyimage.com/600x600/4a90d9/ffffff&text=Detail+1"}]', 1),
  (2, '复古休闲板鞋', 1, 259, 329, 'https://dummyimage.com/600x600/50b87a/ffffff&text=Shoes+2', '[]', '[{"type":"text","text":"经典复古版型，帆布鞋面，简约百搭。"}]', 1),
  (3, '旗舰智能手机', 2, 2999, 3299, 'https://dummyimage.com/600x600/e67e22/ffffff&text=Phone', '[]', '[{"type":"text","text":"高刷全面屏，旗舰影像系统，长续航快充。"}]', 1),
  (4, '商务智能手表', 2, 899, 1099, 'https://dummyimage.com/600x600/8e44ad/ffffff&text=Watch', '[]', '[{"type":"text","text":"金属表壳，健康监测，消息提醒。"}]', 1);

INSERT INTO notices (id, title, content, status, sort) VALUES
  (1, '欢迎使用好物展示', '本网站仅作信息展示使用，无下单与支付功能。如有意向可联系当前学校对应的商家微信。', 1, 1),
  (2, '新品上架提醒', '运动鞋、数码潮品等分类已上新，欢迎前往分类页浏览。', 1, 2);
