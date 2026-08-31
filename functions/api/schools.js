// GET /api/schools?region=1 — 学校列表（可按地区过滤）
import { json, fail, options, intParam } from '../_shared.js';

export async function onRequestGet(context) {
  const { env, request } = context;
  const url = new URL(request.url);
  const region = intParam(url, 'region', 0);
  try {
    let stmt = 'SELECT * FROM schools';
    if (region) stmt += ' WHERE region_id = ?';
    stmt += ' ORDER BY sort ASC, id ASC';
    const res = region
      ? await env.DB.prepare(stmt).bind(region).all()
      : await env.DB.prepare(stmt).all();
    return json(res.results || []);
  } catch (e) {
    return fail('获取学校失败：' + e.message);
  }
}

export function onRequestOptions() {
  return options();
}
