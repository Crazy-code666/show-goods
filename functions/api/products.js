// GET /api/products?category=1 — 上架商品列表（可按分类过滤）
import { json, fail, options, intParam } from '../_shared.js';

export async function onRequestGet(context) {
  const { env, request } = context;
  const url = new URL(request.url);
  const category = intParam(url, 'category', 0);
  try {
    let stmt = 'SELECT * FROM products WHERE status = 1';
    if (category) stmt += ' AND category_id = ?';
    stmt += ' ORDER BY id ASC';
    const res = category
      ? await env.DB.prepare(stmt).bind(category).all()
      : await env.DB.prepare(stmt).all();
    // 解析 JSON 字段
    const list = (res.results || []).map(normalize);
    return json(list);
  } catch (e) {
    return fail('获取商品失败：' + e.message);
  }
}

function normalize(p) {
  let images = [];
  let description = [];
  try { images = JSON.parse(p.images || '[]'); } catch (e) {}
  try { description = JSON.parse(p.description || '[]'); } catch (e) {}
  return { ...p, images, description };
}

export function onRequestOptions() {
  return options();
}
