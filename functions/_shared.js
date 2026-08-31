// 共享工具：JSON 响应 / CORS / 请求体 / HMAC / 管理员校验
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,x-admin-password',
};

export function json(data, status = 200) {
  return new Response(JSON.stringify({ code: 0, data }), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
  });
}

export function fail(message, status = 500) {
  return new Response(JSON.stringify({ code: status, message }), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
  });
}

export function options() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function readBody(request) {
  try {
    return await request.json();
  } catch (e) {
    return {};
  }
}

// 游客身份：从查询参数或请求体取 user_key
export function getUserKey(url, body) {
  const k = url.searchParams.get('user_key') || (body && body.user_key) || '';
  return String(k).slice(0, 64);
}

// 管理员校验：请求头 x-admin-password 必须等于环境变量 ADMIN_PASSWORD
export function isAdmin(request, env) {
  const pwd = request.headers.get('x-admin-password') || '';
  const expected = env.ADMIN_PASSWORD || '';
  return !!expected && pwd === expected;
}

// HMAC-SHA1 → base64（用于 OSS 签名）
export async function hmacSha1Base64(secret, data) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}

// 从查询参数取 int（带默认值）
export function intParam(url, name, def) {
  const v = Number(url.searchParams.get(name));
  return Number.isFinite(v) && v > 0 ? v : def;
}
