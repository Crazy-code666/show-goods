// GET /api/notices — 上架公告列表
import { json, fail, options } from '../_shared.js';

export async function onRequestGet(context) {
  const { env } = context;
  try {
    const res = await env.DB.prepare(
      'SELECT * FROM notices WHERE status = 1 ORDER BY sort ASC, id ASC'
    ).all();
    return json(res.results || []);
  } catch (e) {
    return fail('获取公告失败：' + e.message);
  }
}

export function onRequestOptions() {
  return options();
}
