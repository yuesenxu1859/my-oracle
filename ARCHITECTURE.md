# Quantum Oracle 架构文档

## 一、技术栈

| 层级        | 技术                         | 版本 | 说明            |
| --------- | -------------------------- | -- | ------------- |
| **前端框架**  | React                      | 18 | 组件化开发         |
| **构建工具**  | Vite                       | 8  | 快速构建          |
| **样式框架**  | Tailwind CSS               | 3  | 原子化 CSS       |
| **后端运行时** | Cloudflare Pages Functions | -  | Serverless 函数 |
| **数据库**   | Cloudflare D1              | -  | SQLite 云数据库   |
| **AI 引擎** | DeepSeek API               | -  | 易经解读          |
| **认证方案**  | JWT + HttpOnly Cookie      | -  | 安全会话          |

***

## 二、架构图

```
┌─────────────────────────────────────────────────────────────┐
│                      前端 (React)                           │
├─────────────────────────────────────────────────────────────┤
│  AuthModal    │  App         │  HistoryPage  │  ShareCard  │
│  (登录/注册)   │  (主界面)    │  (历史记录)   │  (分享)     │
└───────────────────────┬─────────────────────────────────────┘
                        │ HTTP API
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                  Cloudflare Functions                       │
├─────────────────────────────────────────────────────────────┤
│  /api/auth/login    /api/auth/register    /api/auth/me     │
│  /api/auth/logout   /api/chat             /api/history     │
│  /api/avatar                                               │
└───────────────────────┬─────────────────────────────────────┘
                        │ SQL
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                     Cloudflare D1                          │
├─────────────────────────────────────────────────────────────┤
│  users: id, username, password_hash, avatar, created_at    │
│  messages: id, user_id, role, content, created_at          │
└─────────────────────────────────────────────────────────────┘
```

***

## 三、核心模块

### 3.1 用户认证模块

| 文件路径                             | 功能        |
| -------------------------------- | --------- |
| `functions/api/auth/login.js`    | 用户登录      |
| `functions/api/auth/register.js` | 用户注册      |
| `functions/api/auth/me.js`       | 获取用户信息    |
| `functions/api/auth/logout.js`   | 用户登出      |
| `lib/jwt.js`                     | JWT 签名/验证 |
| `lib/password.js`                | 密码哈希      |

### 3.2 熵源系统

| 文件路径                                 | 功能     |
| ------------------------------------ | ------ |
| `src/utils/entropy.js`               | 三种熵源实现 |
| `src/components/EntropySelector.jsx` | 熵源选择器  |

### 3.3 易经占卜模块

| 文件路径                    | 功能       |
| ----------------------- | -------- |
| `functions/api/chat.js` | AI 对话与占卜 |
| `src/App.jsx`           | 主界面与占卜逻辑 |

### 3.4 历史记录模块

| 文件路径                             | 功能       |
| -------------------------------- | -------- |
| `functions/api/history.js`       | 历史记录 API |
| `src/components/HistoryPage.jsx` | 历史记录页面   |

### 3.5 头像系统

| 文件路径                              | 功能       |
| --------------------------------- | -------- |
| `functions/api/avatar.js`         | 头像设置 API |
| `src/components/AvatarPicker.jsx` | 头像选择器    |

### 3.6 分享功能

| 文件路径                           | 功能     |
| ------------------------------ | ------ |
| `src/components/ShareCard.jsx` | 分享卡片组件 |

***

## 四、三种熵源

| 类型         | 实现方式       | API/方法                            | 特点       |
| ---------- | ---------- | --------------------------------- | -------- |
| **本地硬件熵**  | CSPRNG     | `window.crypto.getRandomValues()` | 操作系统级随机  |
| **交互时间叠加** | 硬件熵 + 用户操作 | `performance.now()` + 事件时间戳       | 用户参与感    |
| **量子实验室**  | 远程 API     | ANU QRNG                          | 真随机，失败降级 |

***

## 五、数据库表结构

### 5.1 users 表

| 字段              | 类型      | 说明       |
| --------------- | ------- | -------- |
| `id`            | INTEGER | 主键       |
| `username`      | TEXT    | 用户名      |
| `password_hash` | TEXT    | 密码哈希     |
| `avatar`        | TEXT    | 头像 emoji |
| `created_at`    | TEXT    | 创建时间     |

### 5.2 messages 表

| 字段           | 类型      | 说明                  |
| ------------ | ------- | ------------------- |
| `id`         | INTEGER | 主键                  |
| `user_id`    | INTEGER | 用户 ID               |
| `role`       | TEXT    | 角色 (user/assistant) |
| `content`    | TEXT    | 内容                  |
| `created_at` | TEXT    | 创建时间                |

***

## 六、部署流程

```bash
# 开发
npm run dev

# 构建
npm run build

# 部署
npm run deploy
```

***

## 七、安全特性

- ✅ JWT 无状态认证
- ✅ HttpOnly Cookie 防 XSS
- ✅ bcrypt 密码哈希
- ✅ 同源策略保护
- ✅ 后端输入验证

***

## 八、项目亮点

1. **量子随机性**：融合量子物理与易经智慧
2. **仪式感 UI**：控制台日志营造神秘氛围
3. **响应式设计**：完美适配移动端与桌面端
4. **Serverless 架构**：零运维成本
5. **前端分享**：无需后端存储即可生成分享图片

