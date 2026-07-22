# Dual AI Chat (双模协作智能)

<p align="center">
  <a href="./README.md">中文</a> | <a href="./README.en.md">English</a>
</p>

<div align="center">

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev/)
[![OpenAI API](https://img.shields.io/badge/OpenAI_API-compatible-green?logo=openai)](https://platform.openai.com/docs/api-reference)
[![Vite](https://img.shields.io/badge/Vite-6.0+-purple?logo=vite)](https://vitejs.dev/)

**通过辩证思维，解锁 AI 的深层潜力。**

[在线体验](#-在线体验-live-demos) • [核心特性](#-核心特性) • [本地部署](#-本地部署) • [配置指南](#-配置指南)

</div>

**Dual AI Chat** 是一个基于 React 19 构建的下一代 AI 聊天应用。它引入了 **“协作智能”** 的概念，通过两个性格迥异的 AI 代理——**Cognito (逻辑)** 和 **Muse (创意)**——之间的内部辩论与协作，为您提供比单一模型更准确、更全面、经过深思熟虑的答案。

---

## 🌐 在线体验 (Live Demos)

无需安装，立即体验 Dual AI Chat 的强大功能：

| 平台 | 链接 | 说明 |
| :--- | :--- | :--- |
| **Cloudflare Pages** | [**🌐 网页版 Demo**](https://c3d98006.dual-ai-chat-dvb.pages.dev/) | **纯净版**。需在右上角设置中填入您自己的 OpenAI API 配置。 |

---

## ✨ 核心特性

### 🧠 双 AI 辩证系统
用户的一个问题，会触发两个 AI 的即时协作：
*   **Cognito (逻辑引擎):** 负责事实核查、逻辑推理、结构化分析和最终答案的综合。
*   **Muse (创意引擎):** 负责横向思维、挑战假设、补充盲点和提供创新视角。

### ⚡ OpenAI API 驱动
通过 OpenAI Chat Completions 兼容接口连接云端或本地模型：
*   **模型 ID 可配置:** Cognito 和 Muse 可分别指定模型。
*   **兼容本地服务:** 可连接 Ollama、LM Studio 等兼容 `/v1/chat/completions` 的端点。

### 📝 智能协作记事本
记事本不仅是输出区域，更是 AI 的共享工作区：
*   **状态保持:** 两个 AI 均可读取并修改记事本，作为长对话的“外部记忆”。
*   **Diff 视图:** 新增差异对比模式，清晰展示 AI 对代码或文本的每一次修改（新增/删除）。
*   **全功能编辑器:** 支持 Markdown 预览、源码编辑及多步撤销/重做。

### 🔌 OpenAI 兼容后端架构
*   **OpenAI API:** 支持官方 API Key 与 Base URL。
*   **兼容接口:** 无缝对接 **DeepSeek**、**Ollama**、**LM Studio** 等本地或第三方大模型服务。

### 📱 现代化 UI/UX
*   **React 19 内核:** 利用最新的 React Hook 和并发特性构建，性能极致流畅。
*   **移动端适配:** 响应式布局，手机端自动切换为底部导航模式。
*   **多模态交互:** 支持图片上传与理解，AI 可基于视觉信息进行讨论。

---

## 💻 本地部署

### 1. 环境要求
*   Node.js v18+
*   npm 或 yarn

### 2. 安装项目
```bash
git clone https://github.com/yeahhe365/Dual-AI-Chat.git
cd Dual-AI-Chat/dual-ai-chat
npm install
```

### 3. 配置 API
启动后在网页 UI 的设置中填写 OpenAI API 基地址、API Key 和 Cognito/Muse 模型 ID。

### 4. 启动开发服务器
```bash
npm run dev
```
访问终端显示的地址（通常为 `http://localhost:3000`）。

### Docker 部署
Docker 镜像默认以服务端代理模式构建：浏览器只请求同源的 `/api/ai/generate`，OpenAI API 请求由容器内 Node 服务转发，上游 API Key 不会出现在浏览器请求体中。

```bash
cd Dual-AI-Chat/dual-ai-chat
docker compose up --build
```

常用环境变量：

| 变量 | 用途 |
| :--- | :--- |
| `OPENAI_API_KEY`、`OPENAI_COMPAT_API_KEY` 或 `OPENAI_COMPATIBLE_API_KEY` | OpenAI 兼容接口的服务端密钥；Ollama/LM Studio 这类无密钥本地端点可不设置 |
| `PROXY_MAX_BODY_BYTES` | 本地代理请求体大小上限，默认 15 MB |

示例：

```bash
OPENAI_API_KEY="sk-..." docker compose up --build
```

如果 OpenAI 兼容服务运行在宿主机（例如 Ollama），容器内的 Base URL 通常填写 `http://host.docker.internal:11434/v1`。

Cloudflare Pages 或普通静态构建无需设置 `VITE_API_TRANSPORT`，仍然保持浏览器直连模式，不会受 Docker 代理影响。

---

## ⚙️ 模型与 API 配置指南

本项目使用 OpenAI Chat Completions 兼容接口，您可以在界面右上角的 **设置 (⚙️)** 面板中配置：

| 配置项 | 用途 | 示例 |
| :--- | :--- | :--- |
| **API 基地址** | OpenAI 或兼容服务端点 | `https://api.openai.com/v1`、`http://localhost:11434/v1` |
| **API Key** | 云端服务密钥，本地无密钥端点可留空 | `sk-...` |
| **模型 ID** | Cognito/Muse 分别使用的模型 | `gpt-4o`、`deepseek-chat`、`llama3` |

> **提示:** 您可以为 Cognito 和 Muse 分别指定不同的模型 ID。例如：让 Cognito 使用擅长推理的模型，让 Muse 使用擅长创意的模型。
>
> Docker 部署时，界面会隐藏浏览器侧 API Key 输入；请通过容器环境变量配置密钥。Base URL、模型 ID、提示词和图片仍由浏览器发送给本地代理。

---

## 🛠️ 技术栈详情

*   **Core:** React 19, TypeScript, Vite
*   **AI Integration:** OpenAI Chat Completions compatible API
*   **Styling:** Tailwind CSS, Lucide React (Icons)
*   **Utilities:**
    *   `marked` & `dompurify`: 安全的 Markdown 渲染
    *   `katex`: 数学公式渲染
    *   `diff`: 文本差异对比算法

---

## 友链

- [Linux.do](https://linux.do/)：也称 L 站，是一个活跃的中文技术社区，围绕 AI、软件开发、资源分享与前沿资讯展开讨论；社区愿景是“新的理想型社区”，社区文化是“真诚、友善、团结、专业，共建你我引以为荣之社区”。
