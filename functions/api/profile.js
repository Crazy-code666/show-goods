// /api/profile — 游客用户资料
// GET ?user_key=xxx → 获取资料
// POST {user_key, nickname?, avatar?, school_id?} → 保存资料
import { json, fail, options, readBody, getUserKey } from '../_shared.js';

export async function onRequestGet(context) {
  const { env, request } = context;
  const url = new URL(request.url);
  const userKey = getUserKey(url, {});
  if (!userKey) return json(null);
  try {
    const row = await env.DB.prepare('SELECT * FROM users WHERE user_key = ?').bind(userKey).first();
    if (!row) return json(null);
    return json({ nickname: row.nickname || '', avatar: row.avatar || '', school_id: row.school_id || 0 });
  } catch (e) {
    return fail('获取用户信息失败：' + e.message);
  }
}

export async function onRequestPost(context) {
  const { env, request } = context;
  const body = await readBody(request);
  const userKey = getUserKey(new URL(request.url), body);
  if (!userKey) return fail('缺少用户标识', 400);
  try {
    const data = {};
    if (body.nickname !== undefined) data.nickname = String(body.nickname || '').trim().slice(0, 20);
    if (body.avatar !== undefined) data.avatar = String(body.avatar || '');
    if (body.school_id !== undefined) data.school_id = Number(body.school_id) || 0;
    if (!Object.keys(data).length) return fail('没有可保存的内容', 400);

    const exist = await env.DB.prepare('SELECT id FROM users WHERE user_key = ?').bind(userKey).first();
    if (exist) {
      const cols = Object.keys(data).map((k) => `${k} = ?`).join(', ');
      await env.DB.prepare(`UPDATE users SET ${cols} WHERE user_key = ?`)
        .bind(...Object.values(data), userKey)
        .run();
    } else {
      await env.DB.prepare(
        'INSERT INTO users (user_key, nickname, avatar, school_id) VALUES (?, ?, ?, ?)'
      ).bind(
        userKey,
        data.nickname || '',
        data.avatar || '',
        data.school_id || 0
      ).run();
    }
    return json({
      nickname: data.nickname || '',
      avatar: data.avatar || '',
      school_id: data.school_id || 0,
    });
  } catch (e) {
    return fail('保存失败：' + e.message);
  }
}

export function onRequestOptions() {
  return options();
}
