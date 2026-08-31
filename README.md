# 🛍️ 好物展示 · Web 版（Cloudflare 免费部署）

由微信小程序改造的移动端网站，功能一致：地区/学校选择、公告、分类商品展示、图文详情、管理端。**纯展示，无交易。**

## 架构（全部免费）

| 层 | 方案 | 费用 |
|---|---|---|
| 前端静态页 | Cloudflare Pages | ¥0 |
| 后端 API | Pages Functions（functions/ 目录） | ¥0（免费额度） |
| 数据库 | Cloudflare D1（SQLite） | ¥0（免费 5GB） |
| 图片存储 | 阿里云 OSS（复用现有） | 已有 |

## 目录结构

```
web/
├── public/            # 前端静态页（直接上传到 Pages）
│   ├── index.html     # 首页
│   ├── category.html  # 分类
│   ├── product.html   # 商品详情
│   ├── notice.html    # 公告详情
│   ├── mine.html      # 我的
│   ├── admin.html     # 管理端
│   ├── css/app.css
│   └── js/app.js
├── functions/         # 后端 API（Pages Functions）
│   ├── _shared.js
│   └── api/           # regions/schools/categories/products/notices/profile/oss/admin
├── schema.sql         # 建表
├── seed.sql           # 初始数据
├── wrangler.toml      # D1 绑定配置
└── README.md
```

## 部署步骤（约 15 分钟，全程免费）

### 1. 创建 Cloudflare 账号
访问 https://dash.cloudflare.com 注册（邮箱即可，无需信用卡）。

### 2. 创建 D1 数据库
1. 控制台 → 左侧「Workers 和 Pages」→「D1」
2. 点「创建数据库」，名称填 `show-goods`，创建后复制 **database_id**
3. 把 database_id 填入 `wrangler.toml`

### 3. 初始化表和数据
在本机安装 Node.js 后：
```bash
npm install -g wrangler
cd web
wrangler d1 execute show-goods --remote --file=schema.sql
wrangler d1 execute show-goods --remote --file=seed.sql
```
（Windows 下如果 `--file` 路径报错，用绝对路径）

### 4. 部署前端 + 后端到 Pages
**方式 A（推荐，git 联动）**：
1. 把 `web/` 目录推到 GitHub 仓库（public + functions + wrangler.toml）
2. 控制台 → Workers 和 Pages → 创建 → Pages → 连接 Git 仓库
3. 构建命令留空（纯静态），构建输出目录填 `public`
4. 部署后进入项目 → 设置 → 函数 → 绑定 D1（选 show-goods 数据库，变量名 `DB`）

**方式 B（直接上传，无 git）**：
1. 控制台 → Pages → 创建项目 → 直接上传
2. 需要先本地预览：`npx wrangler pages dev public`（本地跑通后）
3. 用 `npx wrangler pages deploy public` 上传（项目名如 show-goods）

### 5. 配置环境变量（Pages → 设置 → 环境变量）
- `ADMIN_PASSWORD`：管理端密码（如 `mypassword123`）
- `OSS_ACCESS_KEY_ID`：你的阿里云 AccessKey ID
- `OSS_ACCESS_KEY_SECRET`：你的阿里云 AccessKey Secret
- `OSS_BUCKET`：Bucket 名（如 `ji-nan-lun-hua`）
- `OSS_ENDPOINT`：如 `oss-cn-beijing.aliyuncs.com`
- `OSS_DIR`：上传目录前缀（如 `web/`）

### 6. 完成
访问 `https://你的项目名.pages.dev` 即可使用（自动 HTTPS）。

## 使用说明

- **游客模式**：打开即自动分配身份，无需注册；可设昵称/头像
- **强制选学校**：首次进入需先选地区（济南/青岛/烟台）再选学校，商家微信随学校变化
- **管理端**：我的 → 管理员登录 → 输入 `ADMIN_PASSWORD` → 可管理商品/学校/公告
- **图片**：管理端上传的图直传阿里云 OSS

## 从微信小程序迁移数据（可选）

如果小程序里已有真实数据，在微信云开发控制台导出 `products`、`categories`、`schools`、`notices` 集合的 JSON，然后：
1. 把 JSON 转成 INSERT 语句追加到 `seed.sql`
2. 重新执行 `wrangler d1 execute show-goods --remote --file=seed.sql`
（注意：先清空表再导入，或改用 upsert）

## 本地开发

```bash
cd web
npx wrangler pages dev public   # 本地起服务，自动加载 functions 和 D1
```
