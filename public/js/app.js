// 公共：游客身份、API 封装、Toast/Loading、学校/地区工具
(function () {
  const USER_KEY = 'sg_visitor_key';
  const ADMIN_KEY = 'sg_admin_pwd';

  // ===== 游客身份 =====
  function getVisitorKey() {
    let k = localStorage.getItem(USER_KEY);
    if (!k) {
      k = 'v_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(USER_KEY, k);
    }
    return k;
  }

  // ===== API 封装 =====
  async function api(path, opts = {}) {
    const { method = 'GET', data, admin = false } = opts;
    const url = '/api' + path + (method === 'GET' && data ? '?' + new URLSearchParams(data).toString() : '');
    const headers = { 'Content-Type': 'application/json' };
    if (admin) {
      const pwd = localStorage.getItem(ADMIN_KEY);
      if (pwd) headers['x-admin-password'] = pwd;
    }
    const res = await fetch(url, {
      method,
      headers,
      body: method !== 'GET' ? JSON.stringify(data || {}) : undefined,
    });
    const r = await res.json().catch(() => ({ code: 500, message: '网络错误' }));
    if (r.code === 0) return r.data;
    throw new Error(r.message || '请求失败');
  }

  // 带游客 user_key 的用户接口
  function userApi(path, data) {
    return api(path, { method: 'POST', data: { ...data, user_key: getVisitorKey() } });
  }
  function userGet() {
    return api('/profile?user_key=' + encodeURIComponent(getVisitorKey()));
  }

  // ===== Toast / Loading =====
  let toastTimer = null;
  function toast(title, icon) {
    const el = document.getElementById('toast');
    if (!el) { alert(title); return; }
    el.textContent = (icon === 'success' ? '✓ ' : '') + title;
    el.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.display = 'none'; }, 2000);
  }
  function showLoading(title) {
    const el = document.getElementById('loading');
    if (el) { el.textContent = title || '加载中...'; el.style.display = 'flex'; }
  }
  function hideLoading() {
    const el = document.getElementById('loading');
    if (el) el.style.display = 'none';
  }

  // ===== 学校工具 =====
  const REGIONS = [
    { id: 1, name: '济南' },
    { id: 2, name: '青岛' },
    { id: 3, name: '烟台' },
  ];
  function regionName(id) {
    const r = REGIONS.find((x) => x.id === Number(id));
    return r ? r.name : '未设置';
  }

  // ===== 图片上传（OSS 直传） =====
  async function uploadImage(file) {
    const p = await api('/oss/policy?ext=' + (file.name.split('.').pop() || 'png').toLowerCase());
    const fd = new FormData();
    fd.append('key', p.key);
    fd.append('policy', p.policy);
    fd.append('OSSAccessKeyId', p.accessKeyId);
    fd.append('signature', p.signature);
    fd.append('success_action_status', '200');
    fd.append('file', file);
    const res = await fetch(p.host, { method: 'POST', body: fd });
    if (res.status === 200) return p.url;
    throw new Error('OSS 上传失败 ' + res.status);
  }

  // 选一张图并上传
  function pickAndUpload(cb) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files && input.files[0];
      if (!file) return;
      showLoading('上传中...');
      uploadImage(file)
        .then((url) => { hideLoading(); cb(url); })
        .catch((e) => { hideLoading(); toast(e.message); });
    };
    input.click();
  }

  window.SG = { getVisitorKey, api, userApi, userGet, toast, showLoading, hideLoading, REGIONS, regionName, uploadImage, pickAndUpload };
})();
