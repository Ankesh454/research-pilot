# Frontend Redesign Progress — ResearchAI

Last updated: 2026-12-21

## Completed Tasks
- [x] **CSS Design System & Typography** (`frontend/index.html`, `frontend/src/index.css`, `frontend/src/context/ThemeContext.jsx`)
  - Deep midnight dark theme defaults (`#070710`, `#0D0D18`, `#13131F`, `#191926`, `#A78BFA`, `#F4F4F8`, `#A6A6B5`, `#858598`).
  - Full-viewport sizing (`width: 100%`, `min-height: 100dvh`, `overflow-x: hidden`).
  - Base typography scaled to `16px` body, `16.5px` chat responses, `15–16px` sidebar nav, `28–36px` headings, `1.6` line height.
  - CSS animations (`orbFloat`, `fadeInUp`, `scaleIn`, `pulseDot`) with `prefers-reduced-motion` support.
  - Ambient dot-matrix background, glowing active sidebar pill (`.nav-pill-active`), and metallic 3D AI orb (`.ai-orb`).
- [x] **Core UI Primitives** (`frontend/src/components/ui/`)
  - Upgraded `Button.jsx`, `Input.jsx`, `Modal.jsx`, `ConfirmDialog.jsx`, `Dropdown.jsx`, `ToastContainer.jsx`, `Tooltip.jsx`, `Skeleton.jsx`.
- [x] **Chat Components** (`frontend/src/components/chat/`)
  - Upgraded `MarkdownRenderer.jsx` (pure React JSX, safe rendering, no `dangerouslySetInnerHTML`, `16.5px` reading text).
  - Upgraded `MessageBubble.jsx` (clean layout without heavy assistant card wrapper, inline `[S1]` citation badges, copy action).
  - Upgraded `SuggestedQuestions.jsx` (interactive prompt pills).
- [x] **Workspace Redesign & Upload-to-Chat Flow**
  - `frontend/src/components/workspace/UploadedDocumentCard.jsx`: Real upload/indexing/ready/failed status card with retry/dismiss.
  - `frontend/src/components/workspace/Sidebar.jsx`: Collapsible `272px` / `72px` rail + mobile drawer, glowing active nav items, searchable history, theme toggle, user profile dropdown.
  - `frontend/src/components/workspace/ChatPanel.jsx`: Empty welcome screen with animated AI orb, `"Your Research Starts Here."`, glowing auto-resizing composer, `+` PDF attachment button, drag-and-drop overlay, active document context chips.
  - `frontend/src/components/workspace/SourcesPanel.jsx`: Collapsible right panel (collapsed by default), paper selection, citation cards with similarity bar and auto-scroll.
  - `frontend/src/pages/WorkspacePage.jsx`: URL persistence (`?docs=id1,id2`), automatic association of uploaded PDFs, real backend status handling, optimistic chat submission with error rollback.
- [x] **Remaining Pages Redesigned**
  - `frontend/src/pages/DocumentsPage.jsx`: Full-width dark layout, drag-and-drop upload, **automatic navigation to `/workspace?docs=<id>` on successful indexing**, per-document **Ask Questions** button, grid/list toggle, search, status filters, skeletons, delete confirmation.
  - `frontend/src/pages/LoginPage.jsx` & `frontend/src/pages/RegisterPage.jsx`: Split-screen ambient dark layout with AI orb, `16px` inputs, password visibility toggle, inline validation.
  - `frontend/src/pages/SettingsPage.jsx`: Dark design system, profile details, `Dark`/`Light`/`System` theme cards, logout.
  - `frontend/src/pages/LandingPage.jsx`: Hero with animated AI orb, `"Your Research Starts Here."`, interactive preview with clickable citations, workflow and features sections.

## Root Cause & Fix — Document Upload Navigation Issue
- **Root cause**: `DocumentsPage.jsx` previously called `fetchDocumentsList()` after `uploadDocument()` succeeded and remained on `/documents`, requiring users to manually select the uploaded PDF and click to open `/workspace`.
- **Fix**: On successful upload where `res.data.status === "indexed"`, `DocumentsPage.jsx` now calls `openChatWithDocuments([uploadedDoc._id], uploadedDocState)`, navigating automatically to `/workspace?docs=<id>` with the real backend document ID and `UploadedDocumentCard` ready state. Indexed documents also have a direct **Ask Questions** button in both grid and list views.

## Verification Results
- **Production Build**: `cd frontend && npm run build` — **Passed** (`119 modules`, `dist/assets/index-D6fZ7k99.css` `50.32 kB`, `dist/assets/index-Dv05JsqO.js` `427.31 kB`, `114ms`).
- **Live Services**: Vite (`http://localhost:5173/` -> `200`), Express (`http://localhost:5001/api/health` -> `200`), FastAPI (`http://127.0.0.1:8000/api/health` -> `200`).
- **Dependencies**: No new dependencies added. ESLint and unused template files were previously removed.

## Known Limitations
- Backend does not expose an endpoint to add documents to an *existing* conversation in-place (conversation `documentIds` are fixed at creation). When a user uploads a new PDF while inside an existing conversation, the frontend preserves the prior `documentIds`, merges the new ID without duplicates, and opens a new scoped workspace session (`/workspace?docs=...`).
- Interactive Chrome DevTools browser automation previously reported `DevToolsActivePort` unavailable unless Chrome remote debugging is enabled locally; manual visual review at `http://localhost:5173` is recommended.

## Exact Next Step (if resuming)
- Open `http://localhost:5173` in Chrome with remote debugging enabled (if automated visual testing is desired), or manually smoke-test upload-to-chat, citation clicking, light/dark toggle, and responsive breakpoints (`1280px`, `1440px`, `1920px`, mobile).
