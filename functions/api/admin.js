// /api/admin — 管理端（需 x-admin-password 请求头 = 环境变量 ADMIN_PASSWORD）
// 用法：POST /api/admin {action, data}
// action: check | list | save | delete
//         listCategories | saveCategory | deleteCategory
//         listSchools | saveSchool | deleteSchool
//         listNotices | saveNotice | deleteNotice
import { json, fail, options, readBody, isAdmin } from '../_shared.js';

export async function onRequestPost(context) {
  const { env, request } = context;
  if (!isAdmin(request, env)) return fail('无管理权限', 403);
  const body = await readBody(request);
  const { action, data } = body || {};

  try {
    switch (action) {
      case 'check':
        return json({ isAdmin: true });

      // ===== 商品 =====
      case 'list': {
        const res = await env.DB.prepare('SELECT * FROM products ORDER BY id ASC').all();
        const list = (res.results || []).map((p) => {
          let images = [], description = [];
          try { images = JSON.parse(p.images || '[]'); } catch (e) {}
          try { description = JSON.parse(p.description || '[]'); } catch (e) {}
          return { ...p, images, description };
        });
        return json(list);
      }
      case 'save': {
        if (!data || !data.name || data.price === undefined) return fail('商品名称和价格必填', 400);
        const images = JSON.stringify(Array.isArray(data.images) ? data.images.filter(Boolean).slice(0, 20) : []);
        const description = JSON.stringify(Array.isArray(data.description) ? data.description : []);
        if (data.id) {
          await env.DB.prepare(
            `UPDATE products SET name=?, category_id=?, price=?, original_price=?, image=?, images=?, description=?, status=? WHERE id=?`
          ).bind(
            String(data.name).slice(0, 100), Number(data.category_id) || 1, Number(data.price),
            data.original_price ? Number(data.original_price) : null,
            data.image || '', images, description, data.status === 0 ? 0 : 1, Number(data.id)
          ).run();
          return json({ id: Number(data.id) });
        }
        const res = await env.DB.prepare('SELECT MAX(id) as m FROM products').first();
        const id = (res && res.m ? res.m : 0) + 1;
        await env.DB.prepare(
          `INSERT INTO products (id, name, category_id, price, original_price, image, images, description, status) VALUES (?,?,?,?,?,?,?,?,?)`
        ).bind(
          id, String(data.name).slice(0, 100), Number(data.category_id) || 1, Number(data.price),
          data.original_price ? Number(data.original_price) : null,
          data.image || '', images, description, data.status === 0 ? 0 : 1
        ).run();
        return json({ id });
      }
      case 'delete': {
        if (!data || !data.id) return fail('缺少商品 ID', 400);
        await env.DB.prepare('DELETE FROM products WHERE id = ?').bind(Number(data.id)).run();
        return json({ ok: true });
      }

      // ===== 分类 =====
      case 'listCategories': {
        const res = await env.DB.prepare('SELECT * FROM categories ORDER BY sort ASC, id ASC').all();
        return json(res.results || []);
      }
      case 'saveCategory': {
        if (!data || !data.name || !String(data.name).trim()) return fail('分类名称不能为空', 400);
        const name = String(data.name).trim().slice(0, 20);
        const sort = Number(data.sort) || 0;
        if (data.id) {
          await env.DB.prepare('UPDATE categories SET name=?, sort=? WHERE id=?').bind(name, sort, Number(data.id)).run();
          return json({ id: Number(data.id) });
        }
        const res = await env.DB.prepare('SELECT MAX(id) as m FROM categories').first();
        const id = (res && res.m ? res.m : 0) + 1;
        await env.DB.prepare('INSERT INTO categories (id, name, sort) VALUES (?,?,?)').bind(id, name, sort).run();
        return json({ id });
      }
      case 'deleteCategory': {
        if (!data || !data.id) return fail('缺少分类 ID', 400);
        await env.DB.prepare('DELETE FROM categories WHERE id = ?').bind(Number(data.id)).run();
        await env.DB.prepare('UPDATE products SET category_id = 0 WHERE category_id = ?').bind(Number(data.id)).run();
        return json({ ok: true });
      }

      // ===== 学校 =====
      case 'listSchools': {
        const res = await env.DB.prepare('SELECT * FROM schools ORDER BY sort ASC, id ASC').all();
        return json(res.results || []);
      }
      case 'saveSchool': {
        if (!data || !data.name || !String(data.name).trim()) return fail('学校名称不能为空', 400);
        const name = String(data.name).trim().slice(0, 30);
        const region_id = Number(data.region_id) || 1;
        const wechat = String(data.wechat || '').trim().slice(0, 50);
        const sort = Number(data.sort) || 0;
        if (data.id) {
          await env.DB.prepare('UPDATE schools SET name=?, region_id=?, wechat=?, sort=? WHERE id=?')
            .bind(name, region_id, wechat, sort, Number(data.id)).run();
          return json({ id: Number(data.id) });
        }
        const res = await env.DB.prepare('SELECT MAX(id) as m FROM schools').first();
        const id = (res && res.m ? res.m : 0) + 1;
        await env.DB.prepare('INSERT INTO schools (id, name, region_id, wechat, sort) VALUES (?,?,?,?,?)')
          .bind(id, name, region_id, wechat, sort).run();
        return json({ id });
      }
      case 'deleteSchool': {
        if (!data || !data.id) return fail('缺少学校 ID', 400);
        await env.DB.prepare('DELETE FROM schools WHERE id = ?').bind(Number(data.id)).run();
        await env.DB.prepare('UPDATE users SET school_id = 0 WHERE school_id = ?').bind(Number(data.id)).run();
        return json({ ok: true });
      }

      // ===== 公告 =====
      case 'listNotices': {
        const res = await env.DB.prepare('SELECT * FROM notices ORDER BY sort ASC, id ASC').all();
        return json(res.results || []);
      }
      case 'saveNotice': {
        if (!data || !data.title || !String(data.title).trim()) return fail('公告标题不能为空', 400);
        const title = String(data.title).trim().slice(0, 100);
        const content = String(data.content || '').slice(0, 20000);
        const status = data.status === 0 ? 0 : 1;
        const sort = Number(data.sort) || 0;
        if (data.id) {
          await env.DB.prepare('UPDATE notices SET title=?, content=?, status=?, sort=? WHERE id=?')
            .bind(title, content, status, sort, Number(data.id)).run();
          return json({ id: Number(data.id) });
        }
        const res = await env.DB.prepare('SELECT MAX(id) as m FROM notices').first();
        const id = (res && res.m ? res.m : 0) + 1;
        await env.DB.prepare('INSERT INTO notices (id, title, content, status, sort) VALUES (?,?,?,?,?)')
          .bind(id, title, content, status, sort).run();
        return json({ id });
      }
      case 'deleteNotice': {
        if (!data || !data.id) return fail('缺少公告 ID', 400);
        await env.DB.prepare('DELETE FROM notices WHERE id = ?').bind(Number(data.id)).run();
        return json({ ok: true });
      }

      default:
        return fail('未知操作：' + action, 400);
    }
  } catch (e) {
    return fail('操作失败：' + e.message);
  }
}

export function onRequestOptions() {
  return options();
}
