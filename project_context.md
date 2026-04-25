# Project Context

## 项目定位

这是一个用于保研/套磁邮件管理的本地工具，核心目标是：

- 管理老师库
- 编写和保存联系邮件草稿
- 使用 `163 SMTP` 发送邮件
- 记录联系时间线与发送日志
- 维护个人信息与自定义模板

当前技术形态是：

- 前端：`React 19 + Vite 6 + Tailwind`
- 桌面壳：`Electron`
- 发信：`nodemailer`
- 本地持久化：浏览器 `localStorage` 或 Electron 桌面端本地 `JSON`

当前阶段以“网页端原型验证”为主，不再优先折腾 `release` 打包。

## 当前确认状态

- SMTP 发信已经测试通过，`163 SMTP` 正常
- AI 功能当前不需要继续改，先保持现状
- 这轮主要工作集中在网页端原型，方便继续测试交互
- 桌面端之前的 preload 注入问题已经修过，但当前不要求继续打包 release

## 已完成功能

### 老师库

老师数据模型已经改成：

- `name`
- `school`
- `email`
- `title`
- `homepage`
- `researchArea`
- `status`
- `tags`
- `firstContactDate`
- `lastContactDate`
- `notes`

其中：

- `姓名 / 学校 / 邮箱` 必填

老师库相关能力：

- 新增、编辑、删除、回收站恢复
- 搜索已同步按新字段检索
- 排序已同步按新字段排序
- 支持 Excel 导入
- 支持 Excel 导出为真实 `.xlsx`
- `.xlsx` 导入已升级，不是伪 CSV，而是本地解析 OOXML ZIP

联系日期相关：

- 当通过 SMTP 成功发信时，会自动补 `初次联系日期`
- 同时会更新 `最后联系日期`

### 写信台

写信台当前支持：

- 手动写信
- AI 生成初稿
- 邮件主题与正文编辑
- 草稿保存与继续编辑
- 邮件附件上传
- 邮件预览
- 预览发送

已做的重要调整：

- 关闭了“选中简历/文本后 AI 改写”的入口，不再作为当前重点功能
- SMTP 发送逻辑保留，不需要继续动

### 模板系统

模板系统已经从“预设模板 + 双语模板”改成“纯自定义模板”：

- 彻底移除英文切换的实际使用路径
- 不再依赖预设模板
- 模板改成用户自己新建、编辑、删除
- 模板支持显式占位符
- 模板支持预览
- 写信时改成手动导入模板，而不是旧的左侧预设模板列表

占位符规则已经明确化，避免“我的学校”和“老师学校”混淆：

- `{{user_name}}`
- `{{user_university}}`
- `{{prof_name}}`
- `{{prof_school}}`
- `{{prof_title}}`
- `{{prof_email}}`
- `{{research_area}}`

已经做过兼容迁移：

- 旧的 `{{school}}` 会迁移为 `{{prof_school}}`
- 部分旧占位符会自动迁移到新格式

### 模板页面结构

模板功能已经提升为主侧边栏一级页面，与这些页面同级：

- `写信台`
- `老师库`
- `回收站`
- `模板`
- `设置`

当前模板交互结构：

- 模板页负责：
  - 新建模板
  - 编辑模板
  - 删除模板
  - 预览模板
- 写信台负责：
  - 手动导入模板
  - 清除当前已套用模板
  - 邮件预览

### 设置页

设置页当前包括：

- 个人信息
- 163 SMTP 账号设置
- AI 配置

个人信息用于模板和默认草稿的占位符填充：

- 自己的姓名
- 自己的大学

### AI

AI 基础能力仍在：

- 支持 `Gemini`
- 支持 `OpenAI / ChatGPT`
- 支持多配置保存、激活、删除、测试
- 写信台右侧仍有聊天式 AI 助手

但当前产品方向是：

- AI 暂时不再继续扩展
- 不优先改 AI 相关 UI/能力

## 这轮最新改动

本轮已经完成的重点变更：

1. 去掉英文切换的实际使用路径
- `i18n` 在运行上固定为中文
- 侧边栏不再显示语言切换入口

2. 去掉预设模板
- `src/data/seedTemplates.ts` 已清空
- Electron 默认模板也已清空
- 旧预设模板 ID 会在模板存储层被清理

3. 增加模板一级页面
- 新增 `TemplatesPage`
- 侧边栏加入“模板”

4. 模板支持完整 CRUD
- 新建
- 编辑
- 删除
- 预览

5. 写信台改成手动导入模板
- 不再显示旧的右侧模板列表
- 改为按钮打开模板选择弹窗

6. 模板预览与邮件预览都已支持

## 关键文件

### 应用框架

- `src/App.tsx`
- `src/components/AppSidebar.tsx`

### 老师库

- `src/pages/ProfessorDirectoryPage.tsx`
- `src/components/ProfessorFormDialog.tsx`
- `src/lib/professors.ts`
- `src/types/professor.ts`
- `src/lib/xlsx.ts`

### 写信台

- `src/pages/EditorPage.tsx`
- `src/components/PreviewSendDialog.tsx`
- `src/components/MailPreviewDialog.tsx`
- `src/hooks/useDrafts.ts`

### 模板

- `src/pages/TemplatesPage.tsx`
- `src/components/TemplateEditorDialog.tsx`
- `src/components/TemplatePickerDialog.tsx`
- `src/hooks/useTemplates.ts`
- `src/lib/templates.ts`
- `src/types/template.ts`
- `src/data/seedTemplates.ts`

### 设置 / 用户资料 / SMTP / AI

- `src/pages/SettingsPage.tsx`
- `src/hooks/useUserProfile.ts`
- `src/lib/profile.ts`
- `src/hooks/useMailAccounts.ts`
- `src/hooks/useAiSettings.ts`
- `src/lib/ai.ts`
- `src/types/profile.ts`
- `src/types/ai.ts`

### Electron

- `electron/main.mjs`
- `electron/preload.mjs`
- `electron/preload.cjs`
- `src/lib/desktop.ts`

### 国际化

- `src/lib/i18n.tsx`

## 数据与安全

- 浏览器模式下使用本地存储做原型验证
- Electron 模式下使用本地 `JSON` 文件持久化
- 真实敏感能力都走 Electron 主进程
- 前端通过 `preload + IPC` 调用
- SMTP 授权码在 `electron/main.mjs` 里使用 `AES-256-GCM` 加密保存
- AI API Key 也按同样方式加密保存

## 已验证

以下检查已通过：

- `npm run lint`
- `npm run build`
- `node --check electron/main.mjs`
- `node --check electron/preload.mjs`
- `node --check electron/preload.cjs`

业务确认：

- SMTP 发送已测试成功

## 已知注意点

- 当前重点是网页端继续验证，不要默认进入打包流程
- 用户明确表示：暂时不用继续做 release 包
- 不要主动做 git 操作，除非用户明确要求
- `src/components/LanguageToggle.tsx` 已不再被使用，但物理文件删除时遇到 Windows 权限拒绝；这不影响当前功能

## 建议下一个会话直接接手的方式

可以对新的会话直接说：

“请先阅读根目录 `project_context.md`。这是一个 `React + Vite + Electron` 的保研邮件管理工具。老师库字段已经改成 `姓名/学校/邮箱/职称/主页/研究方向/状态/标签/初次联系日期/最后联系日期/备注`，并且 Excel 导入导出、SMTP 自动补联系日期、模板自定义化、模板一级页面、手动导入模板都已经做完。SMTP 已测试正常。当前以网页端继续测试为主，AI 暂时不要继续改，除非我明确提出。”
