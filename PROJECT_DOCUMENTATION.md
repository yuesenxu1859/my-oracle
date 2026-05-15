# Quantum Oracle · 量子易经占卜系统

## 完整项目文档

***

## 一、项目概述

**Quantum Oracle** 是一个基于 Cloudflare 全栈架构的在线易经占卜应用，融合量子随机性与古老易经智慧，提供数字卦占卜、AI解读、历史记录、统计分析等功能。

**项目地址**：`https://my-oracle.pages.dev`

***

## 二、技术路线

### 2.1 技术栈全景

| 层级        | 技术                            | 版本            | 用途                |
| --------- | ----------------------------- | ------------- | ----------------- |
| **前端框架**  | React                         | 19.x          | 组件化UI开发           |
| **构建工具**  | Vite                          | 8.x           | 快速构建与热更新          |
| **样式框架**  | Tailwind CSS                  | 3.x           | 原子化CSS，响应式设计      |
| **后端运行时** | Cloudflare Pages Functions    | -             | Serverless 无服务器函数 |
| **数据库**   | Cloudflare D1 (SQLite)        | -             | 关系型云数据库           |
| **AI引擎**  | DeepSeek API                  | deepseek-chat | 易经卦象解读            |
| **认证方案**  | JWT (jose库) + HttpOnly Cookie | 6.x           | 无状态安全认证           |
| **密码加密**  | Web Crypto API (PBKDF2)       | -             | 密码哈希存储            |
| **随机数源**  | ANU QRNG API                  | -             | 量子真空涨落真随机数        |
| **分享截图**  | html2canvas                   | 1.4.x         | 卦象分享卡片生成          |

### 2.2 架构图

```
┌──────────────────────────────────────────────────────────────────┐
│                        前端 (React)                              │
├──────────────────────────────────────────────────────────────────┤
│  AuthModal    │  App (主界面)  │  HistoryPage  │  ShareCard     │
│  (登录/注册)   │  (占卜/对话)  │  (历史记录)   │  (分享卡片)    │
│  AvatarPicker │  EntropySelector │  StatisticsPage  │  GuideOverlay│
│  (头像选择)    │  (熵源选择)    │  (统计分析)    │  (新手指引)    │
└──────────────────────────┬───────────────────────────────────────┘
                           │ HTTP API (fetch, credentials: 'include')
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                    Cloudflare Pages Functions                    │
├──────────────────────────────────────────────────────────────────┤
│  /api/auth/login     POST  用户登录 (速率限制: 5次/5分钟)        │
│  /api/auth/register  POST  用户注册 (速率限制: 3次/5分钟)        │
│  /api/auth/me        GET   获取当前用户信息                       │
│  /api/auth/logout    POST  用户登出 (清除Cookie)                  │
│  /api/chat           POST  AI对话/占卜 (记录上限: 100条/用户)     │
│  /api/history        GET   历史记录 (分页: 10条/页)               │
│  /api/stats          GET   统计分析 (全部历史数据)                 │
│  /api/avatar         PUT   头像设置                               │
└──────────────────────────┬───────────────────────────────────────┘
                           │ SQL
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                       Cloudflare D1 数据库                        │
├──────────────────────────────────────────────────────────────────┤
│  users 表: id, username, password_hash, password_salt, avatar,   │
│           created_at                                             │
│  messages 表: id, user_id, role, content, extra, created_at      │
│  rate_limits 表: id, ip, endpoint, created_at                    │
└──────────────────────────────────────────────────────────────────┘
```

***

## 三、部署方案

### 3.1 部署架构

```
用户浏览器 → Cloudflare CDN → Cloudflare Pages (静态资源)
                              → Cloudflare Pages Functions (API)
                              → Cloudflare D1 (数据库)
                              → DeepSeek API (AI解读)
                              → ANU QRNG (量子随机数)
```

### 3.2 部署命令

```bash
# 开发环境
npm run dev              # 启动本地开发服务器

# 构建
npm run build            # Vite构建，输出到 dist/ 目录

# 预览
npm run preview          # 构建 + wrangler本地预览

# 部署到生产环境
npm run deploy           # 构建 + wrangler pages deploy
```

### 3.3 配置文件详解

**`wrangler.jsonc`** - Cloudflare Pages 核心配置：

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "my-oracle",                    // 项目名称，用于部署
  "compatibility_date": "2026-05-06",     // 兼容性日期，决定运行时特性
  "observability": { "enabled": true },   // 启用可观测性
  "assets": {
    "not_found_handling": "single-page-application"  // SPA路由支持
  },
  "compatibility_flags": ["nodejs_compat"],  // Node.js兼容模式
  "d1_databases": [{
    "binding": "DB",                       // 数据库绑定名称
    "database_name": "aaa_001",            // 数据库名称
    "database_id": "aa185943-..."          // 数据库ID
  }]
}
```

**`vite.config.js`** - Vite构建配置：

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import { cloudflare } from "@cloudflare/vite-plugin"

// 自定义插件：构建时自动复制 functions 目录到 dist
function copyFunctionsPlugin() { ... }

export default defineConfig({
  plugins: [react(), cloudflare(), copyFunctionsPlugin()],
  css: {
    transformer: 'postcss',
    postcss: {
      plugins: [tailwindcss(), autoprefixer()]
    }
  }
})
```

**`package.json`** - 脚本与依赖：

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "deploy": "npm run build && wrangler pages deploy dist --project-name=my-oracle"
  }
}
```

### 3.4 环境变量

| 变量名                | 用途                | 来源                       |
| ------------------ | ----------------- | ------------------------ |
| `JWT_SECRET`       | JWT签名密钥           | Cloudflare Pages Secrets |
| `DEEPSEEK_API_KEY` | DeepSeek AI API密钥 | Cloudflare Pages Secrets |
| `DB`               | D1数据库绑定           | wrangler.jsonc配置         |

***

## 四、遇到的难题与解决方案

### 难题1：网页只显示纯文本，无样式无交互

**问题现象**：
部署到 Cloudflare Pages 后，网页只显示纯文本内容，CSS 和 JavaScript 完全没有加载。

**排查过程**：

1. 本地 `npm run dev` 运行正常
2. `npm run build` 构建成功，`dist/` 目录包含完整静态资源
3. 部署后检查浏览器控制台，发现 CSS/JS 文件 404
4. 检查 Cloudflare Pages 部署日志，发现只上传了 `functions/` 目录

**根本原因**：
Cloudflare Pages 默认的构建输出目录是 `public`，但 Vite 的构建输出目录是 `dist`。部署时没有正确配置构建输出目录，导致静态资源没有被部署。

**解决方案**：
在 `wrangler.jsonc` 中添加：

```jsonc
{
  "pages_build_output_dir": "dist"
}
```

或者在部署命令中指定：

```bash
wrangler pages deploy dist --project-name=my-oracle
```

**经验教训**：

- Cloudflare Pages 需要明确指定构建输出目录
- Vite 默认输出到 `dist/`，必须与 Pages 配置一致
- 部署后应检查浏览器开发者工具确认资源加载

***

### 难题2：`wrangler.jsonc` 配置兼容性问题

**问题现象**：
部署时出现 `compatibility_date` 相关警告或错误，某些 API 无法使用。

**根本原因**：
`compatibility_date` 设置过旧，导致一些新特性（如 `nodejs_compat`）无法使用。

**解决方案**：
更新 `compatibility_date` 到当前日期：

```jsonc
{
  "compatibility_date": "2026-05-06",
  "compatibility_flags": ["nodejs_compat"]
}
```

**经验教训**：

- `compatibility_date` 应保持较新，以使用最新的 Workers 运行时特性
- `nodejs_compat` 标志启用 Node.js 兼容 API（如 crypto、Buffer 等）

***

### 难题3：JWT 认证库选择与实现

**问题现象**：
需要实现无状态 JWT 认证，但 Cloudflare Workers 环境不支持 Node.js 的 `jsonwebtoken` 库。

**根本原因**：
Cloudflare Workers 运行在 Service Worker 环境中，没有 Node.js 的 `crypto` 模块（除非启用 `nodejs_compat`），且 `jsonwebtoken` 依赖 Node.js 内置模块。

**解决方案**：
使用 `jose` 库（纯 JavaScript 实现，兼容 Web Crypto API）：

```javascript
import { SignJWT, jwtVerify } from 'jose';

// 签名
export async function signJWT(secret, payload) {
  const secretKey = new TextEncoder().encode(secret);
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secretKey);
}

// 验证
export async function verifyJWT(secret, token) {
  try {
    const secretKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretKey);
    return payload;
  } catch {
    return null;
  }
}
```

**经验教训**：

- Cloudflare Workers 环境需要选择兼容的库
- `jose` 是 JWT 在 Workers 环境的最佳选择
- 启用 `nodejs_compat` 标志可解锁更多 Node.js API

***

### 难题4：密码加密方案选择

**问题现象**：
需要在 Workers 环境中安全存储用户密码，但 `bcrypt` 库不兼容 Workers 环境。

**根本原因**：
`bcrypt` 依赖 Node.js 的 C++ 原生模块，无法在 Workers 的 JavaScript 运行时中使用。

**解决方案**：
使用 Web Crypto API 的 PBKDF2 算法：

```javascript
export async function hashPassword(password, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(password),
    { name: 'PBKDF2' }, false, ['deriveBits']
  );
  const actualSalt = salt || crypto.getRandomValues(new Uint8Array(16));
  const derivedBits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: actualSalt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial, 256
  );
  // 转换为十六进制字符串
  const hashArray = Array.from(new Uint8Array(derivedBits));
  return {
    hash: hashArray.map(b => b.toString(16).padStart(2, '0')).join(''),
    salt: Array.from(actualSalt).map(b => b.toString(16).padStart(2, '0')).join('')
  };
}
```

**经验教训**：

- Workers 环境优先使用 Web Crypto API
- PBKDF2 + SHA-256 是 Workers 环境的最佳密码哈希方案
- 迭代次数 100000 是安全与性能的平衡点

***

### 难题5：Vite 构建时 Functions 目录未复制

**问题现象**：
`npm run build` 后，`dist/` 目录中没有 `functions/` 子目录，导致部署后 API 路由 404。

**根本原因**：
Vite 默认只构建前端资源，不会自动复制 `functions/` 目录到输出目录。

**解决方案**：
创建 Vite 插件，在 `closeBundle` 钩子中手动复制：

```javascript
function copyFunctionsPlugin() {
  return {
    name: 'copy-functions',
    closeBundle() {
      const srcDir = resolve(__dirname, 'functions');
      const destDir = resolve(__dirname, 'dist', 'functions');
      // 递归复制目录
      function copyDir(src, dest) {
        if (!existsSync(dest)) mkdirSync(dest, { recursive: true });
        const files = readdirSync(src);
        files.forEach(file => {
          const srcPath = join(src, file);
          const destPath = join(dest, file);
          if (statSync(srcPath).isDirectory()) {
            copyDir(srcPath, destPath);
          } else {
            copyFileSync(srcPath, destPath);
          }
        });
      }
      if (existsSync(srcDir)) copyDir(srcDir, destDir);
    }
  };
}
```

**经验教训**：

- Vite 插件系统可以扩展构建流程
- `closeBundle` 钩子在构建完成后执行
- Cloudflare Pages Functions 需要手动复制到输出目录

***

### 难题6：统计功能数据与占卜手札不一致

**问题现象**：
统计页面显示的卦象种类少于占卜手札中的实际记录，例如占卜手札有"天火同人"，但统计中未显示。

**排查过程**：

1. 检查 `stats.js` 的 SQL 查询，发现 `LIMIT 100` 限制
2. 检查 `history.js` 的 SQL 查询，使用分页可以访问所有数据
3. 统计只分析最近100条，而手札可以查看全部

**根本原因**：
`stats.js` 中 `LIMIT 100` 硬限制导致只统计最近100条占卜记录，更早的记录被忽略。

**解决方案**：
移除 `LIMIT 100` 限制，统计所有历史数据：

```sql
-- 修改前
SELECT extra FROM messages WHERE user_id = ? AND role = 'assistant' AND extra IS NOT NULL ORDER BY created_at DESC LIMIT 100

-- 修改后
SELECT extra FROM messages WHERE user_id = ? AND role = 'assistant' AND extra IS NOT NULL ORDER BY created_at DESC
```

同时，卦象排行榜只显示前5个的问题：

```javascript
// 修改前 - 只取前5个
const topHexagrams = Object.entries(hexagramStats)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 5)
  .map(([name, count]) => ({ name, count }));

// 修改后 - 全部显示
const topHexagrams = Object.entries(hexagramStats)
  .sort((a, b) => b[1] - a[1])
  .map(([name, count]) => ({ name, count }));
```

**经验教训**：

- 统计功能应统计全部数据，而非部分数据
- 前端展示可以限制显示数量（如TOP5饼图、TOP10排行榜）
- 后端应返回完整数据，前端控制展示逻辑

***

### 难题7：AI返回的卦辞句号重复

**问题现象**：
AI返回的卦辞、爻辞等字段本身已包含句号，代码拼接时又在每个字段后添加句号，导致出现"。。"。

**解决方案**：
在拼接前去除每个字段末尾的句号：

```javascript
const cleanText = (text) => text?.replace(/。+$/, '') || '';
replyText = `您占得《${aiJson.name}》卦。卦辞：${cleanText(aiJson.judgment)}。${cleanText(aiJson.line)}。大象传：${cleanText(aiJson.xiang_big)}。小象传：${cleanText(aiJson.xiang_small)}。`;
```

***

### 难题8：新手指引弹窗定位问题

**问题现象**：
指引弹窗一直显示在左上角，点击"下一步"后仍然在左上角，无法跟随目标元素移动。

**根本原因**：
弹窗位置没有根据目标元素的 DOM 位置动态计算。

**解决方案**：
使用 `getBoundingClientRect()` 获取目标元素位置，动态计算弹窗位置：

```javascript
const updatePosition = () => {
  const step = STEPS[currentStep];
  const target = document.querySelector(step.target);
  if (target && tooltipRef.current) {
    const targetRect = target.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    
    let left = targetRect.left + (targetRect.width / 2) - (tooltipRect.width / 2);
    let top;
    const gap = 24;
    
    if (step.position === 'top') {
      top = targetRect.top - tooltipRect.height - gap;
      if (top < 20) top = targetRect.bottom + gap; // 边界处理
    } else {
      top = targetRect.bottom + gap;
      if (top + tooltipRect.height > window.innerHeight - 20)
        top = targetRect.top - tooltipRect.height - gap;
    }
    
    left = Math.max(20, Math.min(left, window.innerWidth - tooltipRect.width - 20));
    top = Math.max(20, Math.min(top, window.innerHeight - tooltipRect.height - 20));
    
    setPosition({ left, top });
  }
};

// 窗口大小变化时重新定位
window.addEventListener('resize', updatePosition);
```

**经验教训**：

- 弹窗定位必须基于目标元素的实时 DOM 位置
- 需要处理边界情况（弹窗超出屏幕）
- 窗口大小变化时需要重新计算位置

***

### 难题9：页面自动滚动问题

**问题现象**：
发送消息或AI回复后，页面会自动滚动到底部，用户无法自由查看历史消息。

**根本原因**：
代码中使用了 `scrollIntoView` 自动滚动到消息列表底部。

**解决方案**：
移除自动滚动逻辑，让用户手动控制滚动位置。

***

### 难题10：占卜记录上限实现

**问题现象**：
需要限制每个用户的占卜记录数量，但之前的实现限制了所有消息（包括普通聊天）。

**根本原因**：
`messageLimit.js` 中的 SQL 查询没有区分占卜记录和普通聊天记录。

**解决方案**：
只对占卜记录进行限制：

```javascript
const MAX_DIVINATION_RECORDS = 100;

export async function enforceMessageLimit(env, userId) {
  const count = await env.DB.prepare(
    'SELECT COUNT(*) as count FROM messages WHERE user_id = ? AND role = "assistant" AND extra IS NOT NULL'
  ).bind(userId).first();
  
  if (count?.count >= MAX_DIVINATION_RECORDS) {
    await env.DB.prepare(
      'DELETE FROM messages WHERE user_id = ? AND role = "assistant" AND extra IS NOT NULL ORDER BY created_at ASC LIMIT 1'
    ).bind(userId).run();
  }
}
```

***

## 五、技术注意要点

### 5.1 Cloudflare Pages 部署要点

| 要点                 | 说明                                                        |
| ------------------ | --------------------------------------------------------- |
| **构建输出目录**         | 必须指定为 `dist`（Vite默认输出目录）                                  |
| **SPA路由**          | 设置 `not_found_handling: "single-page-application"` 支持前端路由 |
| **兼容性日期**          | 保持较新日期，使用最新运行时特性                                          |
| **nodejs\_compat** | 启用后可使用 Node.js 兼容 API                                     |
| **Functions目录**    | 需要手动复制到构建输出目录                                             |
| **环境变量**           | 敏感信息使用 Pages Secrets，非敏感用环境变量                             |
| **数据库绑定**          | 在 `wrangler.jsonc` 中配置 D1 数据库绑定                           |

### 5.2 安全要点

| 要点        | 实现方式                                   |
| --------- | -------------------------------------- |
| **密码存储**  | PBKDF2 + SHA-256，100000次迭代，随机盐值        |
| **会话管理**  | JWT + HttpOnly Cookie，7天过期             |
| **XSS防护** | HttpOnly Cookie 防止 JavaScript 读取 Token |
| **速率限制**  | 注册3次/5分钟，登录5次/5分钟                      |
| **输入验证**  | 前后端双重验证用户名和密码格式                        |
| **CSP策略** | Content-Security-Policy 限制资源加载来源       |
| **数据库限制** | 每个用户最多100条占卜记录，自动清理最旧的                 |

### 5.3 数据库要点

| 要点          | 说明                                           |
| ----------- | -------------------------------------------- |
| **表结构**     | users、messages、rate\_limits 三张表              |
| **索引**      | rate\_limits 表按 ip+endpoint 建立索引             |
| **数据清理**    | rate\_limits 每天清理24小时前的记录                    |
| **记录上限**    | messages 表每个用户最多100条占卜记录                     |
| **extra字段** | 存储 JSON 格式的卦象数据（name, n1, n2, n3, judgment等） |
| **时间字段**    | 使用 ISO 8601 格式存储时间                           |

### 5.4 前端要点

| 要点        | 说明                                         |
| --------- | ------------------------------------------ |
| **状态管理**  | 使用 React useState/useEffect，无外部状态库         |
| **样式方案**  | Tailwind CSS + 自定义 CSS（index.css）          |
| **响应式设计** | 使用 sm:/lg: 断点适配移动端和桌面端                     |
| **动画**    | CSS @keyframes 实现页面过渡、卦象显现等动画              |
| **字体**    | Google Fonts: Inter（英文）+ Noto Serif SC（中文） |
| **熵源**    | 三种随机数生成方式：本地硬件、交互时间、ANU量子                  |
| **新手指引**  | localStorage 记录是否已查看，仅首次访问显示               |

### 5.5 API 要点

| 端点                   | 方法   | 认证  | 速率限制   | 说明                |
| -------------------- | ---- | --- | ------ | ----------------- |
| `/api/auth/register` | POST | 无   | 3次/5分钟 | 注册新用户             |
| `/api/auth/login`    | POST | 无   | 5次/5分钟 | 用户登录，返回JWT Cookie |
| `/api/auth/me`       | GET  | JWT | 无      | 获取当前用户信息          |
| `/api/auth/logout`   | POST | 无   | 无      | 清除Cookie          |
| `/api/chat`          | POST | JWT | 无      | AI对话或占卜           |
| `/api/history`       | GET  | JWT | 无      | 分页获取历史记录          |
| `/api/stats`         | GET  | JWT | 无      | 获取统计分析数据          |
| `/api/avatar`        | PUT  | JWT | 无      | 更新用户头像            |

### 5.6 统计功能要点

| 维度        | 数据来源       | 计算方式                                                    |
| --------- | ---------- | ------------------------------------------------------- |
| **总占卜次数** | messages表  | `COUNT(*) WHERE role='assistant' AND extra IS NOT NULL` |
| **本周占卜**  | messages表  | 同上 + `created_at > 7天前`                                 |
| **卦象分布**  | extra.name | 统计所有卦名出现次数，前端显示TOP5                                     |
| **下卦分布**  | extra.n1   | `n1 % 8` 映射到八卦                                          |
| **上卦分布**  | extra.n2   | `n2 % 8` 映射到八卦                                          |
| **动爻频率**  | extra.n3   | `n3 % 6` 映射到六爻                                          |
| **卦象排行榜** | extra.name | 按出现次数排序，前端显示TOP10                                       |

### 5.7 占卜逻辑要点

| 步骤           | 说明                           |
| ------------ | ---------------------------- |
| **1. 生成随机数** | 前端根据熵源模式生成3个三位数 (n1, n2, n3) |
| **2. 计算卦象**  | n1%8=下卦，n2%8=上卦，n3%6=动爻      |
| **3. 请求AI**  | 将卦象信息发送给 DeepSeek API        |
| **4. 解析结果**  | AI返回JSON格式的卦辞、爻辞、大象传、小象传     |
| **5. 存储记录**  | 将用户消息和AI回复存入数据库              |
| **6. 显示结果**  | 前端渲染卦象名称、数理数字、经文内容           |

### 5.8 熵源系统要点

| 熵源模式        | 实现方式                       | 特点                |
| ----------- | -------------------------- | ----------------- |
| **本地硬件熵**   | `crypto.getRandomValues()` | 操作系统级CSPRNG，快速可靠  |
| **交互时间叠加**  | 硬件熵 + `performance.now()`  | 用户操作时间戳参与随机数生成    |
| **远程量子实验室** | ANU QRNG API               | 量子真空涨落真随机数，失败自动降级 |

***

## 六、项目文件结构

```
my-oracle/
├── public/
│   └── _headers              # HTTP安全头配置
├── src/
│   ├── main.jsx              # React入口
│   ├── App.jsx               # 主应用组件
│   ├── index.css             # 全局样式 + 动画
│   ├── utils/
│   │   └── entropy.js        # 熵源系统（三种随机数生成）
│   └── components/
│       ├── AuthModal.jsx     # 登录/注册弹窗
│       ├── AvatarPicker.jsx  # 头像选择器
│       ├── EntropySelector.jsx # 熵源选择器
│       ├── GuideOverlay.jsx  # 新手指引
│       ├── HistoryPage.jsx   # 占卜手札页面
│       ├── ShareCard.jsx     # 分享卡片
│       └── StatisticsPage.jsx # 统计分析页面
├── functions/
│   └── api/
│       ├── chat.js           # AI对话/占卜API
│       ├── history.js        # 历史记录API
│       ├── stats.js          # 统计分析API
│       ├── avatar.js         # 头像设置API
│       └── auth/
│           ├── login.js      # 登录API
│           ├── register.js   # 注册API
│           ├── me.js         # 用户信息API
│           └── logout.js     # 登出API
├── lib/
│   ├── jwt.js                # JWT签名/验证
│   ├── password.js           # 密码哈希/验证
│   ├── rateLimit.js          # 速率限制
│   └── messageLimit.js       # 消息数量限制
├── index.html                # HTML入口
├── vite.config.js            # Vite配置
├── wrangler.jsonc            # Cloudflare配置
├── tailwind.config.js        # Tailwind配置
├── postcss.config.js         # PostCSS配置
├── package.json              # 依赖管理
├── ARCHITECTURE.md           # 架构文档
└── PROJECT_DOCUMENTATION.md  # 本文件
```

***

## 七、资源使用与免费额度

| 资源        | 免费额度    | 预估使用          | 占比     |
| --------- | ------- | ------------- | ------ |
| 带宽        | 100GB/月 | \~1-5GB/月     | 1-5%   |
| 请求次数      | 100万次/月 | \~1-5万次/月     | 1-5%   |
| 构建时间      | 500分钟/月 | \~1分钟/次       | 0.2%   |
| Workers执行 | 10万次/天  | \~500-1000次/天 | 0.5-1% |
| D1存储      | 5GB     | <1MB          | 0.02%  |
| D1读写      | 500万次/天 | \~500-1000次/天 | 0.01%  |

**结论**：当前网站消耗极低，完全在免费额度内，可以再部署个人博客。

***

## 八、版本历史

| 版本  | 日期 | 变更内容            |
| --- | -- | --------------- |
| 1.0 | -  | 基础占卜功能 + 用户系统   |
| 1.1 | -  | 统计分析页面 + 数据可视化  |
| 1.2 | -  | 新手指引 + 动画效果优化   |
| 1.3 | -  | 统计功能修复 + 记录上限实现 |
| 1.4 | -  | 手机端适配 + 页面过渡动画  |

