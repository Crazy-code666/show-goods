// GET /api/categories — 分类列表
import { json, fail, options } from '../_shared.js';

export async function onRequestGet(context) {
  const { env } = context;
  try {
    const res = await env.DB.prepare('SELECT * FROM categories ORDER BY sort ASC, id ASC').all();
    return json(res.results || []);
  } catch (e) {
    return fail('获取分类失败：' + e.message);
  }
}

export function onRequestOptions() {
  return options();
}
