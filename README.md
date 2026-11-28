<div align="center">

<!-- Animated Hero Banner -->
<a href="#overview">
  <img src="./docs/assets/hero-banner.svg" alt="NexaChat — Next-Gen Multi-Model AI Workspace" width="100%" />
</a>

<br />

<!-- Animated Typewriter Prompt Bar -->
<img src="./docs/assets/typing-bar.svg" alt="NexaChat Capabilities" width="82%" />

<br /><br />

<!-- Tech Stack Shields -->
<p>
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-16.2.10-0B112B?style=for-the-badge&logo=next.js&logoColor=38BDF8" alt="Next.js 16.2.10" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19.2.4-0B112B?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19.2.4" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.x-0B112B?style=for-the-badge&logo=typescript&logoColor=3178C6" alt="TypeScript 5" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-0B112B?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS 4" /></a>
  <a href="https://sdk.vercel.ai/"><img src="https://img.shields.io/badge/Vercel_AI_SDK-v7-0B112B?style=for-the-badge&logo=vercel&logoColor=FFFFFF" alt="Vercel AI SDK 7" /></a>
  <a href="https://openrouter.ai/"><img src="https://img.shields.io/badge/OpenRouter-Free_Models-0B112B?style=for-the-badge&logo=openai&logoColor=C084FC" alt="OpenRouter Free Models" /></a>
  <a href="https://www.better-auth.com/"><img src="https://img.shields.io/badge/Better_Auth-1.6-0B112B?style=for-the-badge&logo=github&logoColor=FBBF24" alt="Better Auth" /></a>
  <a href="https://www.prisma.io/"><img src="https://img.shields.io/badge/Prisma-7.9-0B112B?style=for-the-badge&logo=prisma&logoColor=34D399" alt="Prisma 7.9" /></a>
  <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-Adapter_PG-0B112B?style=for-the-badge&logo=postgresql&logoColor=60A5FA" alt="PostgreSQL" /></a>
  <a href="https://tanstack.com/query"><img src="https://img.shields.io/badge/TanStack_Query-v5-0B112B?style=for-the-badge&logo=reactquery&logoColor=F43F5E" alt="TanStack Query v5" /></a>
</p>

<!-- Quick Jump Navigation -->
<p>
  <a href="#overview"><b>Overview</b></a> •
  <a href="#key-features"><b>Features</b></a> •
  <a href="#multimodal-attachments--smart-failover"><b>Multimodal</b></a> •
  <a href="#adaptive-ai-personas"><b>Personas</b></a> •
  <a href="#system-architecture--data-flow"><b>Architecture</b></a> •
  <a href="#tech-stack"><b>Tech Stack</b></a> •
  <a href="#database-schema"><b>Database</b></a> •
  <a href="#api--server-actions-reference"><b>API &amp; Actions</b></a> •
  <a href="#project-structure"><b>Structure</b></a> •
  <a href="#environment-variables--security"><b>Security &amp; Env</b></a> •
  <a href="#getting-started"><b>Quick Start</b></a>
</p>

</div>

<p align="center">
  <img src="./docs/assets/divider.svg" alt="" width="100%" />
</p>

<!-- ====================================================================== -->
<!-- OVERVIEW -->
<!-- ====================================================================== -->

<a id="overview"></a>

<h2>
  <img src="./docs/assets/icons/sparkles.svg" width="28" height="28" align="absmiddle" alt="" />
  &nbsp;Overview
</h2>

**NexaChat** is a production-grade, full-stack **multi-model AI assistant workspace** built with **Next.js 16 App Router**, **React 19**, **Vercel AI SDK v7**, **OpenRouter**, **Better Auth**, and **Prisma 7 + PostgreSQL**.

It gives developers, students, and creators a sleek, ChatGPT/T3-style workspace that dynamically discovers **100% free OpenRouter LLMs** (including **Vision** and **Chain-of-Thought Reasoning** models), handles **multimodal attachments** (images, PDFs, and 30+ code/text formats) with automatic client compression and vision routing, adapts tone across **5 built-in AI personas**, and persists every multi-part conversation in PostgreSQL behind **GitHub OAuth**.

<br />

<div align="center">
  <img src="./docs/assets/workspace-preview.svg" alt="NexaChat Animated Dark Workspace Preview" width="100%" />
  <br />
  <sub><i>Animated preview of NexaChat's dark OKLCH workspace — collapsible sidebar, live reasoning accordion, Shiki syntax streaming, multimodal attachments &amp; floating composer.</i></sub>
</div>

<br />

<table>
  <tr>
    <td width="25%" valign="top">
      <img src="./docs/assets/icons/bolt.svg" width="26" height="26" alt="" /><br />
      <b>Zero-Cost Model Discovery</b><br />
      <sub>Live OpenRouter sync every 5 minutes strictly filtering <code>$0/$0</code> chat models with Vision &amp; Reasoning badges.</sub>
    </td>
    <td width="25%" valign="top">
      <img src="./docs/assets/icons/eye.svg" width="26" height="26" alt="" /><br />
      <b>Multimodal Native</b><br />
      <sub>Drag, drop, or paste images (auto-compressed), PDFs (<code>pdf-text</code> parser), and 30+ code file formats.</sub>
    </td>
    <td width="25%" valign="top">
      <img src="./docs/assets/icons/brain.svg" width="26" height="26" alt="" /><br />
      <b>Live Reasoning &amp; Rich UI</b><br />
      <sub>Collapsible Chain-of-Thought timers plus Streamdown rendering for Shiki code, KaTeX math, Mermaid &amp; CJK.</sub>
    </td>
    <td width="25%" valign="top">
      <img src="./docs/assets/icons/shield.svg" width="26" height="26" alt="" /><br />
      <b>Resilient &amp; Persistent</b><br />
      <sub>GitHub OAuth via Better Auth, 3-model OpenRouter failover, background stream drain, and Prisma 7 PostgreSQL storage.</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="./docs/assets/divider.svg" alt="" width="100%" />
</p>

<!-- ====================================================================== -->
<!-- KEY FEATURES -->
<!-- ====================================================================== -->

<a id="key-features"></a>

<h2>
  <img src="./docs/assets/icons/bolt.svg" width="28" height="28" align="absmiddle" alt="" />
  &nbsp;Key Features
</h2>

<table>
  <tr>
    <td width="50%" valign="top">
      <h3><img src="./docs/assets/icons/sparkles.svg" width="22" height="22" align="absmiddle" />&nbsp; Live Free OpenRouter Model Picker</h3>
      <ul>
        <li><b>Zero-cost enforcement</b>: Filters OpenRouter's live catalog so prompt, completion, and request pricing equal <code>0</code>, excluding non-chat audio/image/video/embedding models (<code>whisper</code>, <code>tts</code>, <code>flux</code>, <code>dall-e</code>, <code>sora</code>, <code>veo</code>, <code>lyria</code>, etc.).</li>
        <li><b>Smart priority ranking</b>: Promotes battle-tested free Vision &amp; Reasoning models (Nemotron 3.5 Super VL, OpenRouter Free Router, Nemotron 3 Nano Omni Reasoning, Nemotron 3.5 Lightning, Nemotron 3 Ultra 550B, Ernie 5.5 Flash, Particle-1, Google Gemma 4) then sorts by vision support &amp; context length.</li>
        <li><b>Interactive Model Selector</b>: Live search by name/description/ID, capability filter tabs (<b>All</b> · <b>Vision</b> · <b>Reasoning</b> with live counts), context window badges (<code>K</code>/<code>M ctx</code>), and a full <b>Model Specs Dialog</b>.</li>
        <li><b>Dual-layer caching</b>: 5-minute Next.js ISR (<code>next: { revalidate: 300 }</code>) + 5-minute TanStack Query <code>staleTime</code>.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3><img src="./docs/assets/icons/brain.svg" width="22" height="22" align="absmiddle" />&nbsp; Real-Time Streaming &amp; Reasoning</h3>
      <ul>
        <li><b>Vercel AI SDK v7 Streaming</b>: Uses <code>streamText()</code> + <code>toUIMessageStreamResponse({ sendReasoning: true })</code> paired with <code>useChat</code> &amp; <code>DefaultChatTransport</code>.</li>
        <li><b>Collapsible Reasoning Accordion</b>: Displays an animated <code>Shimmer</code> <i>"Thinking..."</i> status with live elapsed duration (<i>"Thought for Xs"</i>), auto-opening while thinking and auto-collapsing <code>900ms</code> after completion.</li>
        <li><b>Rich Streamdown Engine</b>: Renders streaming Markdown with <code>@streamdown/code</code> (Shiki syntax highlighting), <code>@streamdown/math</code> (KaTeX), <code>@streamdown/mermaid</code> (diagrams), and <code>@streamdown/cjk</code>.</li>
        <li><b>Resilient Stream Persistence</b>: Calls <code>result.consumeStream()</code> so responses finish and save to PostgreSQL even if the browser disconnects mid-stream.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3><img src="./docs/assets/icons/api.svg" width="22" height="22" align="absmiddle" />&nbsp; Full Conversation Lifecycle</h3>
      <ul>
        <li><b>Edit &amp; Resend Prompts</b>: Inline auto-resizing editor on any user message; preserves attached media, deletes downstream messages atomically via <code>deleteMessagesFrom()</code>, and re-streams from that turn.</li>
        <li><b>Regenerate &amp; Stop</b>: One-click regenerate on the latest assistant message (with DB cleanup) and instant <b>Stop Generation</b> control while streaming.</li>
        <li><b>Copy &amp; Feedback</b>: One-click clipboard copy with emerald check animation and rich Sonner toast notifications.</li>
        <li><b>Smooth Auto-Scroll</b>: Powered by <code>use-stick-to-bottom</code> with a floating jump-to-bottom button whenever you scroll up.</li>
        <li><b>Error Recovery</b>: Friendly provider error translation (429 rate-limit, 404 unavailable, media errors) paired with an inline <b>Retry</b> button.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3><img src="./docs/assets/icons/folder.svg" width="22" height="22" align="absmiddle" />&nbsp; Workspace UX, Sidebar &amp; Export</h3>
      <ul>
        <li><b>Categorized Welcome Launcher</b>: Personalized greeting with 4 interactive tabs — <b>Create</b>, <b>Explore</b>, <b>Code</b>, <b>Learn</b> (16 curated starter prompts).</li>
        <li><b>Responsive Collapsible Sidebar</b>: Switches smoothly between full panel (<code>w-64</code>), desktop icon rail (<code>w-12</code>), and mobile drawer with backdrop blur via <code>useSyncExternalStore</code>.</li>
        <li><b>Date Grouping &amp; Full-Text Search</b>: Groups threads into <b>Today</b>, <b>Yesterday</b>, <b>Last 7 Days</b>, and <b>Older</b>; searches both chat titles and JSON message contents instantly.</li>
        <li><b>Inline Rename, Delete &amp; Export</b>: Double-check delete modal, inline keyboard rename (<code>Enter</code>/<code>Esc</code>), and <b>one-click Markdown export</b> (<code>.md</code>) from the sticky header.</li>
        <li><b>Profile &amp; OKLCH Theme</b>: Edit display name &amp; upload custom avatar (&le; 2 MB) in <code>ProfileModal</code>; toggle dark/light OKLCH themes with animated Sun/Moon transitions.</li>
      </ul>
    </td>
  </tr>
</table>

<details>
  <summary><b>Keyboard Shortcuts &amp; Micro-Interactions Reference</b></summary>

  | Shortcut / Action | Behavior |
  | :--- | :--- |
  | <kbd>Enter</kbd> | Send prompt (composer) · Save rename (sidebar) · Resend edited message |
  | <kbd>Shift</kbd> + <kbd>Enter</kbd> | Insert a new line inside the auto-resizing composer (up to <code>220px</code> height) |
  | <kbd>Esc</kbd> | Cancel inline chat rename or cancel inline message edit |
  | <kbd>Ctrl</kbd> + <kbd>V</kbd> | Paste screenshots or files from clipboard directly into the attachment queue |
  | Drag &amp; Drop | Drops files onto the composer with a glowing frosted-glass drop overlay |
  | Click Image Bubble | Opens a full-resolution **Image Lightbox Zoom Modal** with one-click download |
  | Long Message (`> 800 chars`) | Automatically reveals a subtle live character counter in the composer |

</details>

<p align="center">
  <img src="./docs/assets/divider.svg" alt="" width="100%" />
</p>

<!-- ====================================================================== -->
<!-- MULTIMODAL PIPELINE -->
<!-- ====================================================================== -->

<a id="multimodal-attachments--smart-failover"></a>

<h2>
  <img src="./docs/assets/icons/eye.svg" width="28" height="28" align="absmiddle" alt="" />
  &nbsp;Multimodal Attachments &amp; Smart Failover
</h2>

NexaChat treats multimodal inputs as first-class citizens without breaking free-tier model limits or causing `400 Bad Request` errors when switching models mid-conversation.

<div align="center">
  <img src="./docs/assets/multimodal-pipeline.svg" alt="Multimodal Ingestion and 3-Model Failover Pipeline" width="100%" />
</div>

<br />

| Attachment Kind | Accepted Formats | Max File Size | Client &amp; Server Processing | Model Compatibility |
| :--- | :--- | :---: | :--- | :--- |
| **Images** | `PNG`, `JPEG`, `WebP`, `GIF` | **10 MB** raw | Browser `<canvas>` downscales dimensions `> 1600px` and compresses `> 1.2 MB` / WebP into `JPEG (0.9)` with a `#ffffff` background fill so transparent PNGs stay OCR-readable. Small GIFs stay intact. | Auto-switches to a free **Vision** model (`supportsVision: true`) + Lightbox zoom modal |
| **PDF Documents** | `application/pdf` (`.pdf`) | **4 MB** | Sent as native AI SDK `FileUIPart` data URLs; `/api/chat` auto-attaches OpenRouter's `file-parser` plugin (`{ id: "file-parser", pdf: { engine: "pdf-text" } }`). | Auto-routes through **Vision / Multimodal** pool |
| **Code &amp; Text (30+)** | `.txt`, `.md`, `.json`, `.csv`, `.js`, `.jsx`, `.ts`, `.tsx`, `.py`, `.java`, `.c`, `.cpp`, `.h`, `.cs`, `.go`, `.rs`, `.rb`, `.php`, `.html`, `.css`, `.scss`, `.sql`, `.xml`, `.yaml`, `.yml`, `.sh`, `.log` | **250 KB** | Read client-side and embedded cleanly as syntax-fenced Markdown blocks (capped at `24,000` chars per file) directly into the prompt payload. | Works on **100% of free text &amp; vision models** |

> **Limits &amp; Resilience Built-In**
> - Up to **4 attachments per message**, backed by `experimental.serverActions.bodySizeLimit: "10mb"` in [`next.config.ts`](./next.config.ts).
> - **3-Model Failover Chain**: Every `/api/chat` call passes up to 3 OpenRouter models (`chatSettings.models`) — selecting from `VISION_FALLBACK_MODELS` (`nemotron-3.5-super-vl:free` → `nemotron-3-nano-omni-30b-a3b-reasoning:free` → `openrouter/free`) or `TEXT_FALLBACK_MODELS` (`openrouter/free` → `nemotron-3.5-lightning:free` → `nemotron-3.5-super-vl:free`).
> - **History Sanitization**: Switching to a text-only model later in an image-heavy conversation automatically replaces older binary file parts with `[Previously attached file: <filename>]` placeholders (`stripFilePartsForTextOnly`) to prevent provider `400` rejections.
> - **Lightweight Sidebar Queries**: `getAllChats()` strips base64 `data:` payloads (`stripBinaryDataUrls`) so sidebar hydration stays instant even with dozens of image chats.

<p align="center">
  <img src="./docs/assets/divider.svg" alt="" width="100%" />
</p>

<!-- ====================================================================== -->
<!-- PERSONAS -->
<!-- ====================================================================== -->

<a id="adaptive-ai-personas"></a>

<h2>
  <img src="./docs/assets/icons/brain.svg" width="28" height="28" align="absmiddle" alt="" />
  &nbsp;Adaptive AI Personas
</h2>

Switch response behavior on the fly right from the composer using `PersonaSelector`. Each persona appends a targeted directive onto NexaChat's 10-part structured `CHAT_SYSTEM_PROMPT` inside [`lib/prompt.ts`](./lib/prompt.ts) and carries cleanly across new-chat redirects via `?autoTrigger=true&persona=<id>`.

<div align="center">
  <img src="./docs/assets/personas-banner.svg" alt="NexaChat 5 Adaptive Personas" width="100%" />
</div>

<br />

| Persona | ID | Behavior &amp; System Directive | Best Used For |
| :--- | :---: | :--- | :--- |
| **Balanced** | `default` | Uses NexaChat's core 10-guideline assistant prompt — direct 1–2 line summary first, then structured breakdown. | General Q&amp;A, architecture, everyday workflows |
| **Coder** | `coder` | Prioritizes clean, idiomatic, production-ready code with TypeScript/modern best practices &amp; edge-case handling. | Feature building, refactoring, bug hunting |
| **Concise** | `concise` | Enforces brief, scannable, direct bullet-point answers with zero unnecessary preamble. | Quick lookups, CLI flags, executive summaries |
| **Teacher** | `teacher` | Explains concepts step-by-step from first principles with clear analogies, concrete examples &amp; checks. | Learning new frameworks, DSA, system design |
| **Creative** | `creative` | Encourages divergent thinking, vivid hooks, original concepts, and audience-tailored copywriting. | Content strategy, pitches, UX microcopy |

<p align="center">
  <img src="./docs/assets/divider.svg" alt="" width="100%" />
</p>

<!-- ====================================================================== -->
<!-- ARCHITECTURE -->
<!-- ====================================================================== -->

<a id="system-architecture--data-flow"></a>

<h2>
  <img src="./docs/assets/icons/layers.svg" width="28" height="28" align="absmiddle" alt="" />
  &nbsp;System Architecture &amp; Data Flow
</h2>

<div align="center">
  <img src="./docs/assets/architecture.svg" alt="NexaChat End-to-End Animated System Architecture" width="100%" />
</div>

<br />

<details open>
  <summary><b>Interactive Sequence Diagram — New Chat Creation to Persisted Stream</b></summary>

```mermaid
sequenceDiagram
    autonumber
    actor User as User (Browser)
    participant UI as Next.js 16 Client<br/>(ChatMessageForm / ChatView)
    participant Auth as Better Auth<br/>(GitHub OAuth)
    participant Action as Server Action<br/>(createChatWithMessage)
    participant API as Route Handler<br/>(POST /api/chat)
    participant OR as OpenRouter Cloud<br/>(3-Model Failover)
    participant DB as PostgreSQL<br/>(Prisma 7 + pg Pool)

    User->>UI: Authenticate via GitHub
    UI->>Auth: /api/auth/sign-in/social
    Auth->>DB: Upsert User, Account & Session
    Auth-->>UI: HTTP-only Session Cookie

    User->>UI: Type prompt + Drop Image/PDF/Code + Pick Persona
    UI->>UI: Canvas compress image (<=1600px) & auto-switch Vision model
    UI->>Action: createChatWithMessage({ content, model, files })
    Action->>DB: Create Chat + initial USER Message (JSON parts)
    Action-->>UI: Return { chat.id }
    UI->>UI: router.push("/chat/:id?autoTrigger=true&persona=...")

    UI->>API: POST /api/chat (useChat regenerate, skipUserMessage: true)
    API->>Auth: Verify session & chat ownership in DB
    API->>API: Build 3-model failover chain + enable PDF plugin if needed
    API->>OR: streamText(openRouter.chat(primaryModel, { models, plugins }))
    OR-->>API: Stream reasoning & text deltas (SSE)
    API-->>UI: toUIMessageStreamResponse({ sendReasoning: true })
    UI-->>User: Render Shimmer Thinking + Streamdown Code/Math/Mermaid
    API->>DB: onFinish -> createMany(messages) & update Chat.updatedAt
    UI->>UI: TanStack Query invalidates ["chats"] & ["chat", chatId]
```

</details>

<p align="center">
  <img src="./docs/assets/divider.svg" alt="" width="100%" />
</p>

<!-- ====================================================================== -->
<!-- TECH STACK -->
<!-- ====================================================================== -->

<a id="tech-stack"></a>

<h2>
  <img src="./docs/assets/icons/cpu.svg" width="28" height="28" align="absmiddle" alt="" />
  &nbsp;Tech Stack
</h2>

| Layer | Technologies &amp; Exact Packages | Purpose in NexaChat |
| :--- | :--- | :--- |
| **Framework &amp; Runtime** | `next@16.2.10` · `react@19.2.4` · `react-dom@19.2.4` · `typescript@5` | App Router, React Server Components, Server Actions (`10mb` body limit), ISR caching |
| **AI &amp; Streaming** | `ai@7.0.37` · `@ai-sdk/react@4.0.40` · `@openrouter/ai-sdk-provider@3.0.0` | Multi-model streaming (`streamText`, `useChat`, `DefaultChatTransport`), reasoning deltas, 3-model failover |
| **Rich Markdown &amp; Media** | `streamdown@2.5.0` · `@streamdown/code` · `@streamdown/math` · `@streamdown/mermaid` · `@streamdown/cjk` · `shiki@4.3.1` | Streaming syntax-highlighted code blocks, KaTeX equations, Mermaid charts, CJK typography |
| **Authentication** | `better-auth@1.6.23` (`prismaAdapter` + GitHub OAuth) | Secure session cookies, OAuth callbacks (`/api/auth/[...all]`), server guards (`requireAuth`, `requireUnAuth`) |
| **Database &amp; ORM** | `prisma@7.8.0` · `@prisma/client@7.9.0` · `@prisma/adapter-pg@7.8.0` · `pg@8.22.0` | PostgreSQL persistence via Prisma 7 driver adapter (`prisma.config.ts`, generated client in `lib/generated/prisma`) |
| **State &amp; Data Fetching** | `@tanstack/react-query@5.101.3` · `date-fns@4.4.0` · `use-stick-to-bottom@1.1.6` | Cached model/chat queries, optimistic mutations, date-grouped sidebar, smooth chat auto-scroll |
| **UI, Styling &amp; Motion** | `tailwindcss@4` · `shadcn@4.13.0` (`base-lyra`) · `@base-ui/react` · `lucide-react` · `@remixicon/react` · `next-themes` · `sonner` · `tw-animate-css` · `motion@12` | OKLCH dark-first design system, `Plus Jakarta Sans` + `JetBrains Mono`, modals, popovers, toasts |
| **Pre-Bundled AI Elements** | `components/ai-elements/*` (45+ primitives) · `@xyflow/react` · `@rive-app/react-webgl2` · `tokenlens` · `cmdk` · `media-chrome` · `ansi-to-react` | Ready-to-wire UI building blocks for agents, artifacts, workflows, voice/speech, sandboxes &amp; tool calls |

<p align="center">
  <img src="./docs/assets/divider.svg" alt="" width="100%" />
</p>

<!-- ====================================================================== -->
<!-- DATABASE SCHEMA -->
<!-- ====================================================================== -->

<a id="database-schema"></a>

<h2>
  <img src="./docs/assets/icons/database.svg" width="28" height="28" align="absmiddle" alt="" />
  &nbsp;Database Schema
</h2>

Defined in [`prisma/schema.prisma`](./prisma/schema.prisma) and configured via [`prisma.config.ts`](./prisma.config.ts) with the Prisma 7 `prisma-client` generator outputting to `lib/generated/prisma` and connected through a singleton `pg` `Pool` + `PrismaPg` driver adapter in [`lib/db.ts`](./lib/db.ts).

```mermaid
erDiagram
    User ||--o{ Session : "has"
    User ||--o{ Account : "links OAuth"
    User ||--o{ Chat : "owns"
    Chat ||--o{ Message : "contains"

    User {
        String id PK
        String name
        String email UK
        Boolean emailVerified
        String image "nullable (URL or base64)"
        DateTime createdAt
        DateTime updatedAt
    }

    Session {
        String id PK
        String token UK
        DateTime expiresAt
        String ipAddress "nullable"
        String userAgent "nullable"
        String userId FK
        DateTime createdAt
        DateTime updatedAt
    }

    Account {
        String id PK
        String accountId
        String providerId "github"
        String userId FK
        String accessToken "nullable"
        String refreshToken "nullable"
        String scope "nullable"
        DateTime createdAt
        DateTime updatedAt
    }

    Verification {
        String id PK
        String identifier
        String value
        DateTime expiresAt
        DateTime createdAt
        DateTime updatedAt
    }

    Chat {
        String id PK "cuid()"
        String title
        String model "OpenRouter model ID"
        String userId FK
        DateTime createdAt
        DateTime updatedAt "indexed [userId, updatedAt]"
    }

    Message {
        String id PK "cuid() / msg_..."
        MessageRole messageRole "USER | ASSISTANT"
        MessageType messageType "NORMAL | ERROR | TOOL_CALL"
        String content "Text (JSON UIMessage parts[])"
        String model "nullable"
        String chatId FK
        DateTime createdAt "indexed [chatId, createdAt]"
        DateTime updatedAt
    }
```

- **Multi-Part Message Storage**: Every `Message.content` (`@db.Text`) stores serialized AI SDK `UIMessage.parts[]` JSON (text, reasoning, and file attachments) with backward-compatible plain-text fallback parsing (`parseMessageToUI`).
- **Cascading Integrity**: Deleting a `User` cascades `Session`, `Account`, and `Chat` rows; deleting a `Chat` cascades all associated `Message` rows.
- **Query Performance Indexes**: Composite indexes `@@index([userId, updatedAt])` on `chat` and `@@index([chatId, createdAt])` on `message` keep sidebar sorting and thread hydration fast.

<p align="center">
  <img src="./docs/assets/divider.svg" alt="" width="100%" />
</p>

<!-- ====================================================================== -->
<!-- API & SERVER ACTIONS -->
<!-- ====================================================================== -->

<a id="api--server-actions-reference"></a>

<h2>
  <img src="./docs/assets/icons/api.svg" width="28" height="28" align="absmiddle" alt="" />
  &nbsp;API &amp; Server Actions Reference
</h2>

### REST Route Handlers (`app/api/`)

| Endpoint | Method | Auth | Description |
| :--- | :---: | :---: | :--- |
| `/api/auth/[...all]` | `GET` / `POST` | Public | Better Auth catch-all handler (`toNextJsHandler(auth)`) powering GitHub OAuth sign-in, callback, session lookup, and sign-out. |
| `/api/ai/get-model` | `GET` | Public | Fetches live OpenRouter models (5m ISR), filters strictly free text-output chat models, detects `supportsVision` &amp; `supportsReasoning`, and returns a priority-sorted list. |
| `/api/chat` | `POST` | **Session + Owner** | Validates chat ownership, builds a 3-model OpenRouter failover list, handles vision auto-routing &amp; PDF `file-parser`, streams SSE tokens + reasoning, drains in background, and saves turns to Prisma on finish. |

<details>
  <summary><b>Example <code>POST /api/chat</code> Request Body</b></summary>

```json
{
  "chatId": "cm2x9ab120001...",
  "model": "nvidia/nemotron-3.5-super-vl:free",
  "supportsVision": true,
  "persona": "coder",
  "skipUserMessage": false,
  "messages": [
    {
      "id": "msg_abc123",
      "role": "user",
      "parts": [
        { "type": "text", "text": "Explain this architecture diagram." },
        { "type": "file", "filename": "arch.png", "mediaType": "image/jpeg", "url": "data:image/jpeg;base64,..." }
      ]
    }
  ]
}
```

</details>

### Next.js Server Actions &amp; TanStack Query Hooks

| Module | Function / Hook | Responsibility |
| :--- | :--- | :--- |
| [`modules/auth/actions/index.ts`](./modules/auth/actions/index.ts) | `currentUser()`, `requireAuth()`, `requireUnAuth()` | Reads Better Auth session via `next/headers`, fetches user record, enforces auth/unauth redirects on `(root)` &amp; `(auth)` layouts. |
| [`modules/actions/index.ts`](./modules/actions/index.ts) | `createChatWithMessage()` | Creates a `Chat` (auto-titled from prompt or filename, capped at 40 chars) + initial `USER` multi-part message, revalidates root layout. |
| [`modules/actions/index.ts`](./modules/actions/index.ts) | `getAllChats()`, `getChatById()` | Loads user-scoped chats sorted by `updatedAt DESC` (stripping binary `data:` URLs for sidebar speed) or full chat thread with messages. |
| [`modules/actions/index.ts`](./modules/actions/index.ts) | `renameChat()`, `deleteChat()` | Updates chat title or deletes chat + cascading messages for the authenticated owner. |
| [`modules/actions/index.ts`](./modules/actions/index.ts) | `deleteMessagesFrom()` | Truncates a target message and all newer messages (`createdAt >= target.createdAt`) to power **Edit &amp; Resend** and **Regenerate**. |
| [`modules/actions/index.ts`](./modules/actions/index.ts) | `updateUserProfile()` | Updates authenticated user's display `name` and avatar `image` (data URL or null). |
| [`modules/hooks/use-ai-models.ts`](./modules/hooks/use-ai-models.ts) | `useAIModels()` | Queries `/api/ai/get-model` with 5-minute `staleTime`. |
| [`modules/hooks/use-chats.ts`](./modules/hooks/use-chats.ts) | `useGetChats()`, `useGetChatById()`, `useCreateChat()`, `useRenameChat()`, `useDeleteChat()` | TanStack Query wrappers handling cache invalidation, `?autoTrigger=true&persona=...` redirects, active-chat deletion redirects, and toast errors. |

<p align="center">
  <img src="./docs/assets/divider.svg" alt="" width="100%" />
</p>

<!-- ====================================================================== -->
<!-- PROJECT STRUCTURE -->
<!-- ====================================================================== -->

<a id="project-structure"></a>

<h2>
  <img src="./docs/assets/icons/folder.svg" width="28" height="28" align="absmiddle" alt="" />
  &nbsp;Project Structure
</h2>

```text
NexaChat/
├── app/
│   ├── (auth)/
│   │   ├── layout.tsx                      # requireUnAuth() redirect guard
│   │   └── sign-in/page.tsx                # Branded GitHub OAuth sign-in screen + theme toggle
│   ├── (root)/
│   │   ├── layout.tsx                      # requireAuth() + SidebarProvider + ChatSidebar + Header
│   │   ├── page.tsx                        # Home workspace (ChatWelcomeTabs + ChatMessageForm)
│   │   └── chat/[chatId]/page.tsx          # Dynamic streaming conversation route
│   ├── api/
│   │   ├── ai/get-model/route.ts           # Free OpenRouter model discovery, filtering & ranking
│   │   ├── auth/[...all]/route.ts          # Better Auth catch-all route handler
│   │   └── chat/route.ts                   # Streaming LLM endpoint, 3-model failover, PDF parser & DB save
│   ├── globals.css                         # Tailwind v4, OKLCH light/dark tokens, Streamdown & typography styles
│   ├── layout.tsx                          # Plus Jakarta Sans, JetBrains Mono, ThemeProvider, QueryProvider, Sonner
│   └── loading.tsx                         # Custom animated branded loading splash screen
├── components/
│   ├── ai-elements/                        # 45+ Vercel AI Elements (conversation, message, reasoning, shimmer, ...)
│   ├── providers/                          # query-provider.tsx, sidebar-provider.tsx, theme-providers.tsx
│   ├── ui/                                 # 26+ shadcn (base-lyra) Base UI & Radix primitives
│   ├── delete-chat-model.tsx               # Destructive chat deletion confirmation modal
│   ├── header.tsx                          # Sticky workspace bar with dynamic title, .md export & theme toggle
│   ├── mode-toggle.tsx                     # Hydration-safe animated Sun/Moon dark-light toggle
│   └── profile-modal.tsx                   # Display name & avatar upload modal (<= 2 MB)
├── lib/
│   ├── attachments.ts                      # File validation, Canvas <=1600px compression & payload builder
│   ├── auth.ts & auth-client.ts            # Better Auth server (Prisma + GitHub) & React client
│   ├── db.ts                               # Prisma 7 singleton with pg Pool & @prisma/adapter-pg
│   ├── prompt.ts                           # 10-rule CHAT_SYSTEM_PROMPT & 5 adaptive CHAT_PERSONAS
│   ├── utils.ts                            # clsx + tailwind-merge cn() helper
│   └── generated/prisma/                   # Auto-generated Prisma 7 TypeScript client (gitignored)
├── modules/
│   ├── actions/index.ts                    # Chat, message truncation & profile Server Actions
│   ├── auth/
│   │   ├── actions/index.ts                # currentUser, requireAuth, requireUnAuth
│   │   └── components/user-button.tsx      # Avatar dropdown (Edit Profile, Sign Out)
│   ├── chat/
│   │   ├── components/
│   │   │   ├── chat-sidebar.tsx            # Collapsible rail/drawer, date groups, full-text search, inline rename
│   │   │   ├── chat-view/                  # chat-message-view, chat-welcome-tabs, chat-message-form,
│   │   │   │                               # model-selector, persona-selector, attachment-strip
│   │   │   └── messages/message-view-form.tsx  # Streaming useChat view, Reasoning, Edit/Resend, Regenerate
│   │   └── constant/index.ts               # 4 welcome categories x 4 starter prompts
│   └── hooks/                              # use-ai-models.ts & use-chats.ts (TanStack Query)
├── prisma/
│   ├── schema.prisma                       # PostgreSQL models & enums
│   └── migrations/                         # SQL migration history
├── public/                                 # logo.png, nexachat.png, github.svg
├── docs/assets/                            # Custom animated SVG banners, diagrams & icons for README
├── next.config.ts                          # Experimental Server Actions 10MB body size limit
├── prisma.config.ts                        # Prisma 7 datasource & migration configuration
└── package.json                            # Dependencies & scripts
```

<p align="center">
  <img src="./docs/assets/divider.svg" alt="" width="100%" />
</p>

<!-- ====================================================================== -->
<!-- ENVIRONMENT VARIABLES & SECURITY -->
<!-- ====================================================================== -->

<a id="environment-variables--security"></a>

<h2>
  <img src="./docs/assets/icons/shield.svg" width="28" height="28" align="absmiddle" alt="" />
  &nbsp;Environment Variables &amp; Security
</h2>

Create a `.env` file in the project root with the following variables (**never commit `.env` to Git**):

```env
# PostgreSQL Database (Prisma 7 + @prisma/adapter-pg)
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/nexachat?sslmode=require"

# Better Auth
BETTER_AUTH_SECRET="your-32-byte-random-secret"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# GitHub OAuth App (https://github.com/settings/developers)
GITHUB_CLIENT_ID="your-github-oauth-client-id"
GITHUB_CLIENT_SECRET="your-github-oauth-client-secret"

# OpenRouter API (https://openrouter.ai/keys)
OPENROUTER_API_KEY="sk-or-v1-..."
```

| Variable | Required | Where Used | Notes |
| :--- | :---: | :--- | :--- |
| `DATABASE_URL` | Yes | `lib/db.ts`, `prisma.config.ts` | PostgreSQL connection URL (local Postgres, Neon, Supabase, or Prisma Postgres) |
| `BETTER_AUTH_SECRET` | Yes | `lib/auth.ts` | Generate securely via `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | Yes | `lib/auth.ts` | Canonical backend origin (`http://localhost:3000` locally or production HTTPS URL) |
| `NEXT_PUBLIC_APP_URL` | Yes | `lib/auth-client.ts` | Public frontend origin consumed by `createAuthClient()` |
| `GITHUB_CLIENT_ID` | Yes | `lib/auth.ts` | GitHub OAuth App Client ID — set callback URL to `<APP_URL>/api/auth/callback/github` |
| `GITHUB_CLIENT_SECRET` | Yes | `lib/auth.ts` | GitHub OAuth App Client Secret |
| `OPENROUTER_API_KEY` | Yes | `app/api/chat/route.ts`, `app/api/ai/get-model/route.ts` | Free OpenRouter account key — NexaChat strictly filters zero-cost models |

**Security Safeguards Implemented:**
- Every workspace route under `app/(root)/` is server-guarded via `requireAuth()`.
- Every Server Action and `POST /api/chat` re-verifies the Better Auth session and scopes all Prisma queries strictly by `userId: session.user.id` (preventing IDOR access to other users' chats or messages).
- Client uploads validate MIME types, file extensions, attachment counts (`<= 4`), and size ceilings before reading.

<p align="center">
  <img src="./docs/assets/divider.svg" alt="" width="100%" />
</p>

<!-- ====================================================================== -->
<!-- GETTING STARTED -->
<!-- ====================================================================== -->

<a id="getting-started"></a>

<h2>
  <img src="./docs/assets/icons/terminal.svg" width="28" height="28" align="absmiddle" alt="" />
  &nbsp;Getting Started
</h2>

### Prerequisites

- **Node.js** `20+` and `npm` (or `pnpm` / `bun`)
- A **PostgreSQL** database (local instance, Docker, Neon, or Supabase)
- A **GitHub OAuth App** (Authorization callback URL: `http://localhost:3000/api/auth/callback/github`)
- An **OpenRouter API Key** (free tier works out of the box)

### Step-by-Step Local Setup

```bash
# 1. Clone the repository and navigate into NexaChat
git clone https://github.com/manishmotirale/NextJS_Course.git
cd "NextJS_Course/15.NexaChat Project/NexaChat"

# 2. Install dependencies
npm install

# 3. Configure environment variables (copy template above into .env)
# Fill in DATABASE_URL, BETTER_AUTH_*, GITHUB_CLIENT_*, and OPENROUTER_API_KEY

# 4. Generate Prisma 7 Client & apply database migrations
npx prisma generate
npx prisma migrate deploy   # or: npx prisma migrate dev

# 5. Launch the Next.js development server
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** — you'll be greeted by the branded GitHub Sign-In screen and redirected straight into your NexaChat workspace!

### Useful Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js 16 development server at `http://localhost:3000` |
| `npm run build` | Compile production bundle (`npx prisma generate` first in fresh CI environments) |
| `npm run start` | Run the compiled Next.js production server |
| `npm run lint` | Run ESLint v9 with `eslint-config-next` core-web-vitals + TypeScript rules |
| `npx prisma studio` | Launch interactive Prisma Studio browser to inspect PostgreSQL tables |

<p align="center">
  <img src="./docs/assets/divider.svg" alt="" width="100%" />
</p>

<!-- ====================================================================== -->
<!-- DEPLOYMENT & EXTENSIBILITY -->
<!-- ====================================================================== -->

<a id="deployment--roadmap"></a>

<h2>
  <img src="./docs/assets/icons/rocket.svg" width="28" height="28" align="absmiddle" alt="" />
  &nbsp;Deployment &amp; Extensibility
</h2>

### Deploying to Vercel

1. Push the repository to GitHub and import the **`15.NexaChat Project/NexaChat`** root directory into [Vercel](https://vercel.com/new).
2. Add all 7 environment variables from the [Environment Variables](#environment-variables--security) section, setting `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to your production domain (`https://your-domain.vercel.app`).
3. Update your **GitHub OAuth App** Homepage URL &amp; Authorization Callback URL to `https://your-domain.vercel.app/api/auth/callback/github`.
4. Set the Vercel Build Command to ensure the Prisma 7 client is generated before bundling:
   ```bash
   npx prisma generate && npm run build
   ```

### Built-In Foundation for Future Expansion

NexaChat already ships with **45+ Vercel AI Elements** inside [`components/ai-elements/`](./components/ai-elements/) (`agent`, `artifact`, `canvas`, `chain-of-thought`, `checkpoint`, `code-block`, `file-tree`, `inline-citation`, `jsx-preview`, `plan`, `sandbox`, `sources`, `speech-input`, `terminal`, `tool`, `voice-selector`, `web-preview`, and more) alongside `MessageType.TOOL_CALL` in Prisma — making it effortless to extend with:

- [ ] **Agentic Tool Calling &amp; Web Search** (using `MessageType.TOOL_CALL` + `tool.tsx` / `sources.tsx`)
- [ ] **Voice Input &amp; Speech Playback** (wiring `speech-input.tsx`, `mic-selector.tsx`, and `audio-player.tsx`)
- [ ] **Live Interactive Artifacts &amp; Sandboxes** (wiring `artifact.tsx`, `jsx-preview.tsx`, and `sandbox.tsx`)
- [ ] **Conversation Branching UI** (connecting `MessageBranch` already built into `components/ai-elements/message.tsx`)
- [ ] **Additional OAuth Providers** (Google / Discord via Better Auth `socialProviders`)

<br />

<div align="center">

<!-- Animated Wave Footer -->
<img src="./docs/assets/footer-wave.svg" alt="Built with Precision — NexaChat" width="100%" />

<br />

<sub>
  <a href="#overview">⬆ Back to Top</a>
  &nbsp;·&nbsp;
  Built with <b>Next.js 16</b>, <b>Vercel AI SDK v7</b>, <b>OpenRouter</b>, <b>Better Auth</b> &amp; <b>Prisma 7</b>
</sub>

</div>
