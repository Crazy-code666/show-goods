// GET /api/oss/policy?ext=png — 阿里云 OSS 上传签名（POST policy）
// 环境变量：OSS_ACCESS_KEY_ID / OSS_ACCESS_KEY_SECRET / OSS_BUCKET / OSS_ENDPOINT / OSS_DIR
import { json, fail, options, hmacSha1Base64 } from '../_shared.js';

export async function onRequestGet(context) {
  const { env, request } = context;
  const url = new URL(request.url);
  const OSS_AK = env.OSS_ACCESS_KEY_ID || '';
  const OSS_SK = env.OSS_ACCESS_KEY_SECRET || '';
  const OSS_BUCKET = env.OSS_BUCKET || '';
  const OSS_ENDPOINT = env.OSS_ENDPOINT || '';
  const OSS_DIR = env.OSS_DIR || 'web/';

  if (!OSS_AK || !OSS_SK || !OSS_BUCKET || !OSS_ENDPOINT) {
    return fail('OSS 未配置：请在 Pages 环境变量中配置 OSS_ACCESS_KEY_ID 等', 500);
  }
  try {
    const ext = (url.searchParams.get('ext') || 'png').replace(/[^a-zA-Z0-9]/g, '');
    const date = new Date();
    const dayDir = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    const key = `${OSS_DIR}${dayDir}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const expireTime = Math.floor(Date.now() / 1000) + 300;
    const policyText = JSON.stringify({
      expiration: new Date(expireTime * 1000).toISOString(),
      conditions: [
        { bucket: OSS_BUCKET },
        { key },
        { 'success_action_status': '200' },
        ['content-length-range', 0, 10485760],
      ],
    });
    const policy = btoa(policyText);
    const signature = await hmacSha1Base64(OSS_SK, policy);

    return json({
      host: `https://${OSS_BUCKET}.${OSS_ENDPOINT}`,
      key,
      policy,
      signature,
      accessKeyId: OSS_AK,
      url: `https://${OSS_BUCKET}.${OSS_ENDPOINT}/${key}`,
      expire: expireTime,
    });
  } catch (e) {
    return fail('生成签名失败：' + e.message);
  }
}

export function onRequestOptions() {
  return options();
}
