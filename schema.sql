-- ============ 好物展示 · Cloudflare D1 (SQLite) 建表脚本 ============

-- 地区（固定：1 济南 / 2 青岛 / 3 烟台）
CREATE TABLE IF NOT EXISTS regions (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  sort INTEGER DEFAULT 0
);

-- 学校（region_id 所属地区，wechat 该学校的商家微信号）
CREATE TABLE IF NOT EXISTS schools (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  region_id INTEGER DEFAULT 1,
  wechat TEXT DEFAULT '',
  sort INTEGER DEFAULT 0
);

-- 分类
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  sort INTEGER DEFAULT 0
);

-- 商品（image 封面，images 轮播图 JSON 数组，description 图文介绍 JSON 数组）
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category_id INTEGER DEFAULT 1,
  price REAL NOT NULL DEFAULT 0,
  original_price REAL,
  image TEXT DEFAULT '',
  images TEXT DEFAULT '[]',
  description TEXT DEFAULT '[]',
  status INTEGER DEFAULT 1
);

-- 公告
CREATE TABLE IF NOT EXISTS notices (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT DEFAULT '',
  status INTEGER DEFAULT 1,
  sort INTEGER DEFAULT 0
);

-- 用户（游客模式：user_key 为浏览器本地生成的唯一标识）
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_key TEXT UNIQUE NOT NULL,
  nickname TEXT DEFAULT '',
  avatar TEXT DEFAULT '',
  school_id INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now', 'localtime'))
);
