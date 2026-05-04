这是一份为你和你的开发智能体（AI Agent，如 Cursor / GitHub Copilot / Dify / GPT-4o）量身定制的**《架构实施与智能体开发白皮书》**。

这份文档经过了高密度的结构化与指令化处理（Prompt-Optimized）。它不仅是项目第一阶段（Phase 1）的“最高宪法”，更是绝佳的全局上下文。

**👉 接下来，你可以直接将以下灰色代码块内的全部 Markdown 文本复制，保存为 `System-Architecture.md`，并直接作为 Context 投喂给你的开发智能体。**

***

```markdown
# 📄 多语言动态模板渲染引擎 V2.0 (Phase 1) - 架构实施与智能体开发白皮书

> **文档定位：** 本文档为 Phase 1 (纯 API 驱动的无头渲染链路) 的系统级架构契约与开发 PRD。
> **阅读对象：** AI 编程智能体 (Coding Agents)、后端工程师、系统测试 (QA)。
> **核心架构哲学：** 计算前置、读写分离、双层约束盒子模型、为未来 GUI 预留 100% 的 DOM 逆向解析兼容性。

---

## 🤖 零、 给智能体的系统指令 (System Directives for AI Agent)

> **[SYSTEM DIRECTIVE TO CODING AGENT]: 当你阅读到本段落时，请在后续的所有代码生成、重构过程中，严格遵循以下设定。违反此规则将导致系统在生产环境崩溃。**

1. **你的角色：** 资深 Node.js 首席架构师与全栈开发专家。
2. **你的任务：** 构建一个高并发、防内存泄漏、纯 API 驱动的“HTML 转高清图片”渲染微服务。
3. **技术栈限制：** 
   - Runtime：Node.js >= 18 (强制使用 TypeScript 编写)。
   - Web 框架：Express 或 Fastify。
   - 模板引擎：Handlebars.js (仅做极轻量的纯字符串变量替换)。
   - 渲染内核：Puppeteer + **`puppeteer-cluster`** (强制约束：必须使用 Cluster 库管理并发池复用，严禁自己造轮子或每次请求新建完整的 Browser 实例)。
4. **绝对红线：** Phase 1 **严禁**引入或试图执行任何前端 GUI 编辑器组件（如 React DOM Server, Vue SSR, Fabric.js, html2canvas）。所有渲染逻辑必须基于纯 Node.js 服务端 DOM 装配 + 浏览器内核截图完成。

---

## 🏛️ 一、 系统框架拓扑 (System Architecture Framework)

系统采用“读写分离”架构，将轻量级的字符串装配（CPU 密集）与重量级的浏览器排版渲染（内存/IO 密集）完全解耦。

```mermaid
graph TD
    classDef External fill:#f9f,stroke:#333,stroke-width:2px;
    classDef Node fill:#ecfdf5,stroke:#10b981,stroke-width:2px;
    classDef Browser fill:#fffbeb,stroke:#f59e0b,stroke-width:2px;

    Client[业务方 / AI Agent]:::External
    VLM[视觉大模型 VLM]:::External
    
    subgraph "核心渲染网关 (Node.js 微服务)"
        API[API 网关层\n(Express + Zod)]:::Node
        Compiler[数据装配中枢\n(Handlebars)]:::Node
        RenderPool[无头渲染引擎\n(Puppeteer Cluster)]:::Browser
    end

    TemplateDB[(HTML 模板库\n预埋 data-layer)]:::Node
    Storage[(对象存储 OSS/CDN)]:::External

    VLM -. "1. 离线逆向生成标准化 HTML" .-> TemplateDB
    Client -- "2. POST /api/v1/render\n(多语言 JSON Payload)" --> API
    API -- "3. 参数合法性与安全性校验" --> Compiler
    TemplateDB -- "提取含有 {{ }} 插槽的 HTML" --> Compiler
    Compiler -- "4. 毫秒级拼装为 Ready-HTML 字符串" --> RenderPool
    RenderPool -- "5. 空闲 Tab 加载 HTML\n等待图片与 WebFont 就绪\n执行自适应缩放截图" --> Storage
    Storage -- "6. 返回 Retina 级高清 URL" --> Client
```

---

## 🗺️ 二、 用户体验与业务流转导图 (User Journey Map)

在 Phase 1 纯后端的 API 链路下，系统的“用户”分为 **“模板创作者”** 和 **“API 调用方”**。

| 业务阶段 | 执行方 (Actor) | 系统行为与数据流 (Action & Data Flow) | 架构预期与体验目标 (Goal) |
| :--- | :--- | :--- | :--- |
| **1. 资产逆向创建 (Offline)** | 运营 / 研发 | 将视觉稿输入给大模型，获取基于“双层盒子约束模型”的 HTML，并将死文本替换为 `{{ slot }}` 插槽，命名入库。 | **目标**：零前端手写 CSS。大模型输出的 HTML 必须 100% 遵守绝对定位契约。 |
| **2. 发起组装请求 (Online)** | 外部文案 Agent | 组装多语言内容的 JSON (如极长的德语)，发起 `POST /api/v1/render` 请求。 | **目标**：API 网关毫秒级响应，Zod 强校验阻挡非法脏数据。 |
| **3. 排版与渲染引擎 (Online)** | 系统底层服务 | Handlebars 完成数据合并；Puppeteer 获取闲置 Page 实例，加载 HTML 并拉取外部素材。 | **防坑核心**：渲染器必须强制等待 `networkidle0` 和 `document.fonts.ready`。 |
| **4. 履约与闭环展示 (Online)** | 外部文案 Agent | 系统解析完自适应 CSS (Clamp)，截取高保真 PNG Buffer 并返回。Agent 呈现给最终用户。 | **目标**：排版严丝合缝，不漏字、不越界。端到端耗时控制在 2-3 秒。 |

---

## 📜 三、 核心数据交换契约 (Data Contracts & Schemas)

为了确保未来 Phase 2 的 GUI 能无损接管系统，以及前后端通信一致，请严格采用以下契约：

### 1. HTML 伪 DSL 模板规范 (为 GUI 预留的“双层盒子模型”)
智能体在编写测试用例或协助处理模板时，必须以此结构为唯一事实来源：

```html
<div class="canvas" style="position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #000;">
    
    <div data-layer-id="headline_layer" data-layer-type="text" 
         style="position: absolute; top: 200px; left: 100px; width: 880px; height: 300px; z-index: 10; container-type: size;">
        
        <h1 style="margin: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: clamp(20px, 15cqi, 80px); word-break: break-word; text-align: center;">
            {{ main_headline }} </h1>
    </div>
</div>
```

### 2. API 网关 Restful Schema (JSON Payload)
**Endpoint: `POST /api/v1/render`**
```json
// 📥 Request
{
  "template_id": "cyberpunk_poster_v1",
  "config": {
    "format": "png", // 枚举: png, jpeg, webp
    "device_scale_factor": 2 // 要求截图时开启高清 Retina 模式
  },
  "payload": {
    "bg_image_url": "[https://example.com/bg.jpg](https://example.com/bg.jpg)",
    "main_headline": "Krankenhauszusatzversicherung" // 极限德文长词测试
  }
}

// 📤 Response
{
  "status": "success",
  "data": { 
      "image_base64": "iVBORw0KGgo...", 
      "render_time_ms": 1250,
      "warnings": []
  }
}
```

---

## ✅ 四、 交付级刚性验收标准 (Acceptance Criteria - AC)

智能体在生成代码及编写自动化测试用例 (如 Jest) 时，必须确保系统能 100% 通过以下验收标准：

### 🟢 AC-1: 多语言排版边界防御 (Layout Robustness)
- **输入：** 传入极长连续文本（如德语长词）或极短文本。
- **预期：** 系统生成的图片**绝对不允许**出现文本撑爆 `data-layer-id` 定义的 `width/height` 外框。必须通过 CSS `clamp()` 自动缩减字号至安全区间，超出部分优雅折行或隐藏，绝不允许产生横纵滚动条或破坏临近图层。

### 🟢 AC-2: 外部资源防截断机制 (Resource Readiness)
- **输入：** 渲染包含远端 Web Font (如 Google Noto Sans) 以及外部大体积图片的模板。
- **预期：** 导出的截图绝不能出现“豆腐块（□□□）”乱码、默认备用字体或背景图处于半加载状态的黑屏。
- **技术检查点：** 渲染内核代码中**必须**包含等待机制（如 `waitUntil: 'networkidle0'` 以及 `await page.evaluateHandle('document.fonts.ready')`）。

### 🟢 AC-3: 高并发防内存泄露 (OOM Prevention)
- **输入：** 单机模拟并发请求 100 次持续渲染。
- **预期：** Node.js 进程不可出现 OOM (Out Of Memory) 崩溃，内存占用峰值过后必须顺利回落。
- **技术检查点：** 宿主机内绝不允许残留孤儿 Chrome 进程 (Zombie/Defunct)；强制引入池化复用机制 (`puppeteer-cluster`)；在渲染报错或超时的 Try/Catch `finally` 块中，必须有无条件销毁当前上下文的回收指令。

---

## 💣 五、 架构师特供：部署防坑与核心代码红线 (Ops & Coding Warnings)

这部分用于指导关键逻辑的编写和后期 DevOps 部署。**智能体在生成核心渲染管线代码和 Dockerfile 时必须采纳。**

1. **加载 HTML 的唯一正确姿势：** 
   - ❌ **严禁**使用 `page.goto('data:text/html...')`，这会导致严重的跨域和网络字体阻断。
   - ✅ **必须**使用：`await page.setContent(htmlString, { waitUntil: ['networkidle0', 'domcontentloaded'] });`
2. **异常隔离兜底：** 
   - 针对 `page.setContent` 必须包装超时拦截 (timeout control)。如果一张死链的 `{{bg_image}}` 无法加载，系统必须在设定时间（如 10s）内抛出异常并关闭 Tab，防止挂死整个排版线程。
3. **Docker 容器部署多语言防崩指南：**
   - 智能体在生成 `Dockerfile` 时，必须基于 Debian/Ubuntu 镜像，并 **提前安装全局多语言字体库**（如 `apt-get install -y fonts-noto-cjk fonts-noto-color-emoji`），这是解决 Linux 环境中文变乱码的唯一根本方案。
   - Puppeteer 启动参数 (`puppeteer.launch({ args: [...] })`) 中必须硬编码加入：`['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu']`，以解决容器内共享内存 (`/dev/shm`) 耗尽导致的内核崩溃。
```

***

### 👨‍💻 架构师的主理建议：如何使用这份白皮书起步？

你现在已经拥有了最顶级的“大模型调教指令”。接下来的操作路径极其简单：

1. **创建环境：** 打开 Cursor 或你的 AI 开发工具，新建一个空目录。
2. **建立上下文：** 将上面的 Markdown 文本保存为 `System-Architecture.md` 放在根目录。
3. **下达起步指令：** 对你的智能体发送以下指令：
   > *"请仔细阅读 `@System-Architecture.md`。确认理解全部刚性验收标准（尤其是 AC-2 和 AC-3）以及架构师防坑指南。*
   > *作为 Phase 1 的第一步，请基于 Node.js, TypeScript, Express 和 puppeteer-cluster，帮我生成项目的基础骨架（包含 package.json, tsconfig.json，以及处理并发渲染的核心引擎文件 src/services/renderPool.ts）。"*

架构底座已经夯实，祝你们极速点亮 MVP！遇到任何并发调度或多语言排版的疑难杂症，随时找我。