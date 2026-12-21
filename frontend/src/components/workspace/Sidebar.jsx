import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../hooks/useTheme";
import { formatRelativeTime } from "../../utils/formatters";
import Dropdown from "../ui/Dropdown";
import Tooltip from "../ui/Tooltip";
import { Skeleton } from "../ui/Skeleton";
import {
  ChevronDownIcon,
  CloseIcon,
  FileTextIcon,
  LogoIcon,
  LogoutIcon,
  MessageIcon,
  MoonIcon,
  PanelLeftIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  SparklesIcon,
  SunIcon,
  TrashIcon,
} from "../ui/Icons";

export default function Sidebar({
  conversations = [],
  activeConversationId,
  isLoadingConversations = false,
  onNewChat,
  onSelectConversation,
  onRequestDeleteConversation,
  isCollapsed = false,
  onToggleCollapse,
  isMobileOpen = false,
  onCloseMobile,
}) {
  const { user, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const isWorkspaceRoute = location.pathname.startsWith("/workspace");
  const isDocumentsRoute = location.pathname.startsWith("/documents");

  const filteredConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return conversations;
    return conversations.filter((conv) =>
      (conv.title || "New Research Chat").toLowerCase().includes(query)
    );
  }, [conversations, searchQuery]);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const renderSidebarBody = (collapsed) => (
    <div className="flex h-full flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
      {/* Top branding + collapse toggle */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-[var(--border-subtle)] px-4 ${
          collapsed ? "justify-center" : "justify-between"
        }`}
      >
        {!collapsed && (
          <Link to="/workspace" className="flex items-center gap-2.5 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-violet-400/30 bg-[var(--accent-soft)] text-[var(--accent)]">
              <LogoIcon className="h-4 w-4" />
            </span>
            <span className="text-base tracking-tight text-[var(--text-primary)]">
              ResearchAI
            </span>
          </Link>
        )}

        {isMobileOpen ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="rounded-xl p-2 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] lg:hidden"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        ) : (
          <Tooltip label={collapsed ? "Expand sidebar" : "Collapse sidebar"} position="right">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden rounded-xl p-2 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] lg:inline-flex"
            >
              <PanelLeftIcon className="h-4 w-4" />
            </button>
          </Tooltip>
        )}
      </div>

      {/* Primary Actions & Navigation */}
      <div className="space-y-2 p-3">
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <Tooltip label="New Chat" position="right">
              <button
                type="button"
                onClick={onNewChat}
                aria-label="New Chat"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500 text-white shadow-sm transition-all hover:bg-violet-400"
              >
                <PlusIcon className="h-4 w-4" />
              </button>
            </Tooltip>
            <Tooltip label="Research Workspace" position="right">
              <Link
                to="/workspace"
                aria-label="Research Workspace"
                className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
                  isWorkspaceRoute
                    ? "nav-pill-active text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                }`}
              >
                <SparklesIcon className="h-4 w-4" />
              </Link>
            </Tooltip>
            <Tooltip label="My Documents" position="right">
              <Link
                to="/documents"
                aria-label="My Documents"
                className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
                  isDocumentsRoute
                    ? "nav-pill-active text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                }`}
              >
                <FileTextIcon className="h-4 w-4" />
              </Link>
            </Tooltip>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                onNewChat?.();
                onCloseMobile?.();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-[15px] font-medium text-white shadow-sm transition-all hover:bg-violet-400 active:scale-[0.99]"
            >
              <PlusIcon className="h-4 w-4" />
              <span>New Chat</span>
            </button>

            <nav className="space-y-1 pt-1" aria-label="Main navigation">
              <Link
                to="/workspace"
                onClick={onCloseMobile}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-medium transition-all ${
                  isWorkspaceRoute
                    ? "nav-pill-active text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                }`}
              >
                <SparklesIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span>Research Workspace</span>
              </Link>

              <Link
                to="/documents"
                onClick={onCloseMobile}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-medium transition-all ${
                  isDocumentsRoute
                    ? "nav-pill-active text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                }`}
              >
                <FileTextIcon className="h-4 w-4 shrink-0" />
                <span>My Documents</span>
              </Link>
            </nav>

            <div className="relative pt-1">
              <SearchIcon className="pointer-events-none absolute top-4 left-3.5 h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search history..."
                aria-label="Search conversations"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-3 pl-9 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] transition-colors focus:border-violet-400 focus:outline-none"
              />
            </div>
          </>
        )}
      </div>

      {/* Recent Conversations */}
      <div className="flex-1 overflow-y-auto px-3 py-1">
        {!collapsed && (
          <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Recent Conversations
          </p>
        )}

        {isLoadingConversations ? (
          <div className="space-y-2 py-1">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredConversations.length === 0 ? (
          !collapsed && (
            <p className="px-2 py-6 text-center text-sm text-[var(--text-muted)]">
              {searchQuery.trim()
                ? "No matching chats."
                : "No conversations yet."}
            </p>
          )
        ) : (
          <ul className="space-y-1">
            {filteredConversations.map((conv) => {
              const isActive = conv._id === activeConversationId;
              return (
                <li key={conv._id} className="group relative flex items-center">
                  {collapsed ? (
                    <Tooltip label={conv.title || "New Research Chat"} position="right">
                      <button
                        type="button"
                        onClick={() => onSelectConversation?.(conv._id)}
                        aria-label={conv.title || "New Research Chat"}
                        className={`flex w-full items-center justify-center rounded-xl py-2.5 transition-all ${
                          isActive
                            ? "nav-pill-active text-[var(--text-primary)]"
                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                        }`}
                      >
                        <MessageIcon className="h-4 w-4" />
                      </button>
                    </Tooltip>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectConversation?.(conv._id);
                          onCloseMobile?.();
                        }}
                        className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 pr-9 text-left transition-all ${
                          isActive
                            ? "nav-pill-active text-[var(--text-primary)]"
                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <MessageIcon className="mt-0.5 h-4 w-4 shrink-0 opacity-75" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-medium">
                            {conv.title || "New Research Chat"}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                            {formatRelativeTime(conv.lastMessageAt || conv.updatedAt)}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRequestDeleteConversation?.(conv);
                        }}
                        aria-label={`Delete ${conv.title || "conversation"}`}
                        className="absolute right-2 rounded-lg p-1.5 text-[var(--text-muted)] opacity-0 transition-opacity hover:bg-red-500/10 hover:text-[var(--error)] group-hover:opacity-100 focus:opacity-100"
                        title="Delete conversation"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Bottom: Settings + Theme + User Profile */}
      <div className="border-t border-[var(--border-subtle)] p-3 space-y-1.5">
        {collapsed ? (
          <div className="flex flex-col items-center gap-1.5">
            <Tooltip label="Toggle theme" position="right">
              <button
                type="button"
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                aria-label="Toggle color theme"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                {resolvedTheme === "dark" ? (
                  <SunIcon className="h-4 w-4" />
                ) : (
                  <MoonIcon className="h-4 w-4" />
                )}
              </button>
            </Tooltip>
            <Tooltip label="Settings" position="right">
              <Link
                to="/settings"
                aria-label="Settings"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <SettingsIcon className="h-4 w-4" />
              </Link>
            </Tooltip>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-1">
              <Link
                to="/settings"
                onClick={onCloseMobile}
                className="flex flex-1 items-center gap-3 rounded-xl px-3 py-2 text-[15px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <SettingsIcon className="h-4 w-4" />
                <span>Settings</span>
              </Link>

              <Tooltip
                label={resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
                position="top"
              >
                <button
                  type="button"
                  onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                  aria-label="Toggle color theme"
                  className="rounded-xl p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                >
                  {resolvedTheme === "dark" ? (
                    <SunIcon className="h-4 w-4" />
                  ) : (
                    <MoonIcon className="h-4 w-4" />
                  )}
                </button>
              </Tooltip>
            </div>

            <div className="pt-1 border-t border-[var(--border-subtle)]">
              <Dropdown
                align="left"
                direction="up"
                trigger={
                  <button
                    type="button"
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[var(--bg-elevated)]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-violet-400/30 bg-[var(--accent-soft)] text-sm font-semibold text-[var(--accent)]">
                        {(user?.name || "R").charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {user?.name || "Researcher"}
                        </p>
                        <p className="truncate text-xs text-[var(--text-muted)]">
                          {user?.email || ""}
                        </p>
                      </div>
                    </div>
                    <ChevronDownIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                  </button>
                }
                items={[
                  {
                    label: "My Documents",
                    icon: <FileTextIcon className="h-4 w-4" />,
                    onClick: () => navigate("/documents"),
                  },
                  {
                    label: "Settings",
                    icon: <SettingsIcon className="h-4 w-4" />,
                    onClick: () => navigate("/settings"),
                  },
                  { divider: true },
                  {
                    label: "Sign out",
                    icon: <LogoutIcon className="h-4 w-4" />,
                    danger: true,
                    onClick: handleLogout,
                  },
                ]}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop collapsible sidebar (272px expanded, 72px collapsed) */}
      <aside
        className={`hidden h-full shrink-0 transition-[width] duration-200 ease-out lg:block ${
          isCollapsed ? "w-[72px]" : "w-[272px]"
        }`}
      >
        {renderSidebarBody(isCollapsed)}
      </aside>

      {/* Mobile drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-[280px] max-w-[85vw]">
            {renderSidebarBody(false)}
          </aside>
        </div>
      )}
    </>
  );
}
