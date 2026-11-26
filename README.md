# 人才匹配平台 · 前端

基于 **Vue 3 + TypeScript + Vite** 构建的 AI 智能招聘匹配平台前端，面向「求职者 / 企业 / 管理员」三类角色，覆盖简历解析、岗位发布、智能推荐、人才图谱与候选人对比等完整业务闭环。

> 当前版本内置 Mock 数据层，**无需后端即可完整运行和演示**。

## 在线演示

**https://2125924413188616192.app.workbuddy.host/?sharecode=J7KX4XTCJV**

打开后可直接使用下方演示账号登录体验。

## 功能特性

### 求职者端（personal）

| 模块 | 说明 |
| --- | --- |
| 工作台 | 投递进度、推荐岗位、数据概览 |
| 个人资料 | 基本信息、求职意向、教育经历 |
| 简历文档 | 上传简历、解析状态、解析结果查看 |
| 人才图谱 | 基于 ECharts / G6 的能力图谱可视化 |
| 智能推荐 | 岗位匹配度推荐、匹配详情解读 |
| 我的投递 | 投递记录与状态跟踪 |
| 收藏与消息 | 收藏岗位、站内消息 |
| 个人中心 | 账号与偏好设置 |

### 企业端（enterprise）

| 模块 | 说明 |
| --- | --- |
| 企业工作台 | 招聘数据总览、待办事项 |
| 企业资料 | 公司信息、联系方式维护 |
| 岗位管理 | 岗位发布、编辑、上下架 |
| 推荐候选人 | 按岗位查看匹配候选人及匹配度 |
| 收到简历 | 简历筛选与处理 |
| 能力图谱 | 岗位能力模型可视化 |
| 候选人对比 | 多候选人能力维度横向对比 |
| 站内消息 | 与候选人沟通 |

### 管理端（admin）

| 模块 | 说明 |
| --- | --- |
| 管理台 | 平台核心指标概览 |
| 用户管理 | 用户列表、状态管理 |
| 岗位管理 | 全平台岗位审核与维护 |

## 技术栈

| 分类 | 技术 |
| --- | --- |
| 框架 | Vue 3.4（Composition API + `<script setup>`） |
| 语言 | TypeScript 5.5 |
| 构建 | Vite 5.4 |
| 路由 | Vue Router 4（History 模式 + 全局路由守卫） |
| 状态管理 | Pinia 2 + pinia-plugin-persistedstate |
| UI 组件 | Ant Design Vue 4.2 |
| 图表 | ECharts 5.5、AntV G6 4.8 |
| 请求 | Axios（请求/响应拦截器、Token 自动刷新） |

## 快速开始

### 环境要求

- Node.js ≥ 18
- npm ≥ 9

### 安装与启动

```bash
# 安装依赖
npm install

# 启动开发服务器（默认 http://localhost:3000）
npm run dev
```

### 构建与预览

```bash
# 类型检查 + 生产构建，产物在 dist/
npm run build

# 本地预览生产构建
npm run preview
```

## 演示账号

Mock 模式下已内置三类角色账号，密码统一为 `12345678`：

| 角色 | 邮箱 | 密码 |
| --- | --- | --- |
| 求职者 | `zhangsan@example.com` | `12345678` |
| 企业 | `hr@example.com` | `12345678` |
| 管理员 | `admin@example.com` | `12345678` |

## 目录结构

```
.
├── public/                 # 静态资源（logo 等）
├── design-system/          # 设计变量（颜色、间距等）
├── src/
│   ├── api/                # 接口层
│   │   ├── client.ts       # Axios 实例、拦截器、Mock 开关
│   │   ├── index.ts        # 按业务域划分的 API 定义
│   │   └── mock.ts         # Mock 数据与请求拦截实现
│   ├── components/         # 通用组件
│   │   ├── common/         # 聊天抽屉等
│   │   └── graph/          # 能力图谱组件与节点样式
│   ├── layouts/            # 布局（公共布局 / 侧边栏布局）
│   ├── pages/              # 页面
│   │   ├── home/           # 首页
│   │   ├── auth/           # 登录、注册
│   │   ├── positions/      # 岗位列表、岗位详情
│   │   ├── personal/       # 求职者端页面
│   │   ├── enterprise/     # 企业端页面
│   │   └── admin/          # 管理端页面
│   ├── router/             # 路由配置与权限守卫
│   ├── stores/             # Pinia 状态（登录态等）
│   ├── styles/             # 全局样式
│   ├── types/              # TypeScript 类型定义
│   ├── utils/              # 工具函数
│   ├── App.vue             # 根组件（主题配置）
│   └── main.ts             # 应用入口
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Mock 数据说明

项目默认运行在 Mock 模式，全部接口由前端拦截模拟，数据持久化在浏览器 `localStorage` 中，刷新不会丢失。

切换真实后端：编辑 `src/api/client.ts`，将开关改为 `false`：

```ts
const USE_MOCK = false
```

随后在 `.env.development` 中配置后端地址：

```bash
VITE_API_BASE_URL=/api/v1
```

开发环境已配置 `/api` 代理到 `http://localhost:8000`（见 `vite.config.ts`）。

## 部署

`npm run build` 生成的 `dist/` 为纯静态产物，可部署到任意静态托管服务。

> 注意：路由使用 History 模式，部署时需将未匹配的路径回退到 `index.html`，否则直接访问二级路径会 404。

## 说明

- 本项目为毕业设计 / 课程实践作品，Mock 数据仅用于功能演示。
- 上传简历等操作的数据保存在浏览器本地，不会上传到服务器。
