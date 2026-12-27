import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlignLeft,
  Bold,
  Check,
  CheckSquare,
  Code2,
  Eye,
  EyeOff,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  List,
  ListOrdered,
  Lock,
  LockOpen,
  MessageSquareQuote,
  Minus,
  Palette,
  Pin,
  Plus,
  Quote,
  RemoveFormatting,
  Search,
  ShieldCheck,
  Strikethrough,
  Trash2,
  Underline,
  X,
} from "lucide-react";
import {
  decryptJournal,
  encryptJournal,
  type EncryptedBlob,
} from "../lib/journalCrypto";
import { readStored, writeStored } from "../services/storage";
import { Modal } from "./ui";

type JournalEntry = {
  id: string;
  title: string;
  html: string;
  plain: string;
  tag: string;
  pinned?: boolean;
  createdAt: number;
  updatedAt: number;
};

type StoredWrapper =
  | { locked: false; entries: JournalEntry[] }
  | { locked: true; blob: EncryptedBlob };

const STORAGE_KEY = "tdrop.journal.v1";

const TEXT_COLORS = [
  { name: "Default", value: "" },
  { name: "Slate", value: "#64748b" },
  { name: "Pine", value: "#2c5b43" },
  { name: "Amber", value: "#b45309" },
  { name: "Clay", value: "#a85634" },
  { name: "Plum", value: "#7e22ce" },
  { name: "Ocean", value: "#0369a1" },
] as const;

const HIGHLIGHT_COLORS = [
  { name: "None", value: "" },
  { name: "Butter", value: "rgba(250, 204, 21, 0.28)" },
  { name: "Sage", value: "rgba(74, 158, 112, 0.24)" },
  { name: "Peach", value: "rgba(234, 138, 100, 0.26)" },
  { name: "Sky", value: "rgba(56, 189, 248, 0.22)" },
  { name: "Lavender", value: "rgba(167, 139, 250, 0.24)" },
  { name: "Rose", value: "rgba(244, 114, 182, 0.22)" },
] as const;

const TAGS = ["Reflection", "Gratitude", "Ideas", "Work", "Personal"] as const;

type SlashCmd = {
  id: string;
  label: string;
  hint: string;
  icon: typeof Heading1;
  keywords: string;
};

const SLASH_COMMANDS: readonly SlashCmd[] = [
  { id: "h1", label: "Heading 1", hint: "Large section title", icon: Heading1, keywords: "h1 title large" },
  { id: "h2", label: "Heading 2", hint: "Medium heading", icon: Heading2, keywords: "h2 subtitle heading" },
  { id: "h3", label: "Heading 3", hint: "Small heading", icon: Heading3, keywords: "h3 small heading" },
  { id: "p", label: "Text", hint: "Plain paragraph", icon: AlignLeft, keywords: "text paragraph body" },
  { id: "ul", label: "Bullet list", hint: "Simple bulleted points", icon: List, keywords: "bullet ul list" },
  { id: "ol", label: "Numbered list", hint: "Ordered steps", icon: ListOrdered, keywords: "number ol list" },
  { id: "todo", label: "Checklist item", hint: "Checkable task row", icon: CheckSquare, keywords: "todo task check" },
  { id: "quote", label: "Quote", hint: "Indented reflection", icon: Quote, keywords: "quote blockquote" },
  { id: "callout", label: "Callout box", hint: "Highlighted note card", icon: MessageSquareQuote, keywords: "callout note box" },
  { id: "code", label: "Code block", hint: "Monospace snippet", icon: Code2, keywords: "code mono" },
  { id: "hr", label: "Divider", hint: "Horizontal rule", icon: Minus, keywords: "divider line hr" },
  { id: "hl-sage", label: "Sage highlight", hint: "Mark text green", icon: Highlighter, keywords: "highlight green sage color" },
  { id: "hl-butter", label: "Butter highlight", hint: "Mark text warm yellow", icon: Highlighter, keywords: "highlight yellow warm color" },
];

function stripHtml(html: string): string {
  const div = document.createElement("div");
  div.innerHTML = html;
  return (div.textContent ?? "").replace(/\s+/g, " ").trim();
}

function sanitizeHtml(html: string): string {
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  for (const el of Array.from(tpl.content.querySelectorAll("script,style,iframe,object,embed"))) {
    el.remove();
  }
  for (const el of Array.from(tpl.content.querySelectorAll("*"))) {
    for (const attr of Array.from(el.attributes)) {
      if (/^on/i.test(attr.name)) el.removeAttribute(attr.name);
      if (attr.name === "href" && /^\s*javascript:/i.test(attr.value)) {
        el.removeAttribute(attr.name);
      }
    }
  }
  return tpl.innerHTML;
}

function createStarterEntry(): JournalEntry {
  const now = Date.now();
  const html =
    `<p>Write freely — type <b>/</b> anywhere for Notion-style blocks, or use the toolbar above for text colors and highlights.</p>` +
    `<div class="jn-callout" contenteditable="true">💡 Tip: Enable <b>Password lock</b> in the top right to encrypt every entry on this device with AES-256.</div>` +
    `<p><br></p>`;
  return {
    id: crypto.randomUUID(),
    title: "Welcome to your journal",
    html,
    plain: stripHtml(html),
    tag: "Reflection",
    pinned: false,
    createdAt: now,
    updatedAt: now,
  };
}

function loadRawWrapper(): StoredWrapper {
  const fallback: StoredWrapper = { locked: false, entries: [createStarterEntry()] };
  const unified = readStored<StoredWrapper>("journal", fallback);
  if (localStorage.getItem("tdrop.v1.journal") !== null) return unified;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as StoredWrapper;
    if (parsed && parsed.locked === true && parsed.blob?.ciphertext) {
      writeStored("journal", parsed);
      return parsed;
    }
    if (parsed && Array.isArray((parsed as { entries?: unknown }).entries)) {
      const migrated: StoredWrapper = {
        locked: false,
        entries: (parsed as { entries: JournalEntry[] }).entries,
      };
      writeStored("journal", migrated);
      return migrated;
    }
  } catch {
    // Fallback cleanly
  }
  return fallback;
}

function wordCount(text: string) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function formatEntryDate(ms: number) {
  return new Date(ms).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function formatTimestamp(ms: number) {
  return new Date(ms).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function JournalPage() {
  const initial = useMemo(() => loadRawWrapper(), []);
  const [hasLock, setHasLock] = useState(initial.locked);
  const [isLocked, setIsLocked] = useState(initial.locked);
  const [passwordInMemory, setPasswordInMemory] = useState<string | null>(null);
  const [encryptedBlob, setEncryptedBlob] = useState<EncryptedBlob | null>(
    initial.locked ? initial.blob : null,
  );
  const [entries, setEntries] = useState<JournalEntry[]>(
    initial.locked ? [] : initial.entries,
  );
  const [activeId, setActiveId] = useState<string | null>(
    initial.locked ? null : initial.entries[0]?.id ?? null,
  );
  const [search, setSearch] = useState("");
  const [saveLabel, setSaveLabel] = useState("Saved locally");

  // Unlock screen state
  const [unlockInput, setUnlockInput] = useState("");
  const [unlockShow, setUnlockShow] = useState(false);
  const [unlockError, setUnlockError] = useState("");
  const [unlockBusy, setUnlockBusy] = useState(false);

  // Security modal state
  const [securityOpen, setSecurityOpen] = useState(false);
  const [secCurrent, setSecCurrent] = useState("");
  const [secNext, setSecNext] = useState("");
  const [secConfirm, setSecConfirm] = useState("");
  const [secError, setSecError] = useState("");
  const [secBusy, setSecBusy] = useState(false);

  // Color menus & slash command menu
  const [openMenu, setOpenMenu] = useState<"text" | "highlight" | null>(null);
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashQuery, setSlashQuery] = useState("");
  const [slashIndex, setSlashIndex] = useState(0);

  const editorRef = useRef<HTMLDivElement>(null);
  const saveTimerRef = useRef<number | null>(null);
  const skipSyncRef = useRef(false);

  const activeEntry = useMemo(
    () => entries.find((e) => e.id === activeId) ?? entries[0] ?? null,
    [entries, activeId],
  );

  // Persist entries (encrypted if password is enabled)
  const persistEntries = useCallback(
    async (nextEntries: JournalEntry[], pwd: string | null) => {
      try {
        if (pwd) {
          const blob = await encryptJournal(nextEntries, pwd);
          writeStored("journal", { locked: true, blob });
          setEncryptedBlob(blob);
          setSaveLabel(`Encrypted · ${formatTimestamp(Date.now())}`);
        } else {
          writeStored("journal", { locked: false, entries: nextEntries });
          setSaveLabel(`Saved · ${formatTimestamp(Date.now())}`);
        }
      } catch {
        setSaveLabel("Save failed");
      }
    },
    [],
  );

  const schedulePersist = useCallback(
    (nextEntries: JournalEntry[]) => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      setSaveLabel("Saving…");
      saveTimerRef.current = window.setTimeout(() => {
        void persistEntries(nextEntries, passwordInMemory);
      }, 280);
    },
    [persistEntries, passwordInMemory],
  );

  // Sync editor DOM only when switching entries or unlocking
  const resolvedActiveId = activeEntry?.id;
  const activeEntryRef = useRef(activeEntry);
  useEffect(() => {
    activeEntryRef.current = activeEntry;
  }, [activeEntry]);
  useEffect(() => {
    const el = editorRef.current;
    const entry = activeEntryRef.current;
    if (!el || isLocked || !entry) return;
    if (skipSyncRef.current) {
      skipSyncRef.current = false;
      return;
    }
    const safe = sanitizeHtml(entry.html);
    if (el.innerHTML !== safe) {
      el.innerHTML = safe;
    }
  }, [resolvedActiveId, isLocked]);

  // Close popovers on outside click
  useEffect(() => {
    if (!openMenu) return;
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element)?.closest?.(".jn-color-wrap")) {
        setOpenMenu(null);
      }
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, [openMenu]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries
      .filter(
        (e) =>
          !q ||
          e.title.toLowerCase().includes(q) ||
          e.plain.toLowerCase().includes(q) ||
          e.tag.toLowerCase().includes(q),
      )
      .sort(
        (a, b) =>
          Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
          b.updatedAt - a.updatedAt,
      );
  }, [entries, search]);

  const updateActive = (patch: Partial<JournalEntry>, fromEditor = false) => {
    if (!activeEntry) return;
    if (fromEditor) skipSyncRef.current = true;
    setEntries((prev) => {
      const next = prev.map((e) =>
        e.id === activeEntry.id ? { ...e, ...patch, updatedAt: Date.now() } : e,
      );
      schedulePersist(next);
      return next;
    });
  };

  const handleEditorInput = () => {
    const el = editorRef.current;
    if (!el) return;
    updateActive(
      { html: sanitizeHtml(el.innerHTML), plain: el.innerText.trim() },
      true,
    );

    // Detect Notion-style "/query" right before the caret
    const sel = window.getSelection();
    if (sel && sel.rangeCount && sel.isCollapsed) {
      const range = sel.getRangeAt(0);
      const node = range.startContainer;
      if (node.nodeType === Node.TEXT_NODE) {
        const before = (node.textContent ?? "").slice(0, range.startOffset);
        const match = /(?:^|\s)\/([a-z0-9-]*)$/i.exec(before);
        if (match) {
          setSlashQuery(match[1].toLowerCase());
          setSlashOpen(true);
          setSlashIndex(0);
          return;
        }
      }
    }
    setSlashOpen(false);
  };

  const execFormat = (cmd: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    handleEditorInput();
  };

  const insertHtmlBlock = (html: string) => {
    editorRef.current?.focus();
    document.execCommand("insertHTML", false, html);
    handleEditorInput();
  };

  const applySlashCommand = (cmd: SlashCmd) => {
    // Remove the typed "/query" token first
    const sel = window.getSelection();
    if (sel && sel.rangeCount && sel.isCollapsed) {
      const range = sel.getRangeAt(0);
      const node = range.startContainer;
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent ?? "";
        const before = text.slice(0, range.startOffset);
        const match = /\/([a-z0-9-]*)$/i.exec(before);
        if (match) {
          const delRange = document.createRange();
          delRange.setStart(node, range.startOffset - match[0].length);
          delRange.setEnd(node, range.startOffset);
          delRange.deleteContents();
        }
      }
    }
    setSlashOpen(false);
    setSlashQuery("");

    switch (cmd.id) {
      case "h1":
        execFormat("formatBlock", "H1");
        break;
      case "h2":
        execFormat("formatBlock", "H2");
        break;
      case "h3":
        execFormat("formatBlock", "H3");
        break;
      case "p":
        execFormat("formatBlock", "P");
        break;
      case "ul":
        execFormat("insertUnorderedList");
        break;
      case "ol":
        execFormat("insertOrderedList");
        break;
      case "quote":
        execFormat("formatBlock", "BLOCKQUOTE");
        break;
      case "todo":
        insertHtmlBlock(
          `<div class="jn-todo"><input type="checkbox" /><span>To-do item</span></div><p><br></p>`,
        );
        break;
      case "callout":
        insertHtmlBlock(
          `<div class="jn-callout">Note or reflection…</div><p><br></p>`,
        );
        break;
      case "code":
        insertHtmlBlock(`<pre class="jn-code"><code>code snippet</code></pre><p><br></p>`);
        break;
      case "hr":
        insertHtmlBlock(`<hr class="jn-divider" /><p><br></p>`);
        break;
      case "hl-sage":
        execFormat("hiliteColor", "rgba(74, 158, 112, 0.24)");
        break;
      case "hl-butter":
        execFormat("hiliteColor", "rgba(250, 204, 21, 0.28)");
        break;
    }
  };

  const visibleSlash = useMemo(
    () =>
      SLASH_COMMANDS.filter((c) =>
        `${c.label} ${c.keywords}`.toLowerCase().includes(slashQuery),
      ),
    [slashQuery],
  );

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!slashOpen || !visibleSlash.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSlashIndex((i) => (i + 1) % visibleSlash.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSlashIndex((i) => (i - 1 + visibleSlash.length) % visibleSlash.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      applySlashCommand(visibleSlash[slashIndex % visibleSlash.length]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setSlashOpen(false);
    }
  };

  const addEntry = () => {
    const now = Date.now();
    const entry: JournalEntry = {
      id: crypto.randomUUID(),
      title: "",
      html: "<p><br></p>",
      plain: "",
      tag: "Reflection",
      pinned: false,
      createdAt: now,
      updatedAt: now,
    };
    const next = [entry, ...entries];
    setEntries(next);
    setActiveId(entry.id);
    setSearch("");
    void persistEntries(next, passwordInMemory);
    window.setTimeout(() => editorRef.current?.focus(), 60);
  };

  const deleteEntry = (id: string) => {
    const next = entries.filter((e) => e.id !== id);
    const final = next.length ? next : [createStarterEntry()];
    setEntries(final);
    if (activeId === id) setActiveId(final[0].id);
    void persistEntries(final, passwordInMemory);
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!encryptedBlob) return;
    setUnlockBusy(true);
    setUnlockError("");
    try {
      const decrypted = await decryptJournal<JournalEntry[]>(
        encryptedBlob,
        unlockInput,
      );
      setEntries(Array.isArray(decrypted) ? decrypted : []);
      setActiveId(decrypted[0]?.id ?? null);
      setPasswordInMemory(unlockInput);
      setIsLocked(false);
      setUnlockInput("");
      setSaveLabel("Unlocked · Encrypted");
    } catch {
      setUnlockError("Incorrect password. Please try again.");
    } finally {
      setUnlockBusy(false);
    }
  };

  const lockNow = async () => {
    if (!passwordInMemory) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    await persistEntries(entries, passwordInMemory);
    setEntries([]);
    setActiveId(null);
    setPasswordInMemory(null);
    setIsLocked(true);
    setSlashOpen(false);
    setOpenMenu(null);
  };

  const openSecurityModal = () => {
    setSecCurrent("");
    setSecNext("");
    setSecConfirm("");
    setSecError("");
    setSecurityOpen(true);
  };

  const enableOrChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecError("");
    if (hasLock && secCurrent !== passwordInMemory) {
      setSecError("Current password does not match.");
      return;
    }
    if (secNext.length < 4) {
      setSecError("Choose a password with at least 4 characters.");
      return;
    }
    if (secNext !== secConfirm) {
      setSecError("Passwords do not match.");
      return;
    }
    setSecBusy(true);
    try {
      await persistEntries(entries, secNext);
      setPasswordInMemory(secNext);
      setHasLock(true);
      setSecurityOpen(false);
    } finally {
      setSecBusy(false);
    }
  };

  const disablePassword = async () => {
    if (secCurrent !== passwordInMemory) {
      setSecError("Enter your current password to remove the lock.");
      return;
    }
    setSecBusy(true);
    try {
      await persistEntries(entries, null);
      setPasswordInMemory(null);
      setEncryptedBlob(null);
      setHasLock(false);
      setSecurityOpen(false);
    } finally {
      setSecBusy(false);
    }
  };

  if (isLocked) {
    return (
      <div className="jn-lock-screen">
        <div className="jn-lock-card">
          <span className="jn-lock-icon">
            <Lock size={24} strokeWidth={1.7} />
          </span>
          <h1>Journal is locked</h1>
          <p>
            Your entries are encrypted locally with AES-256. Enter your password
            to read and write.
          </p>
          <form onSubmit={(e) => void handleUnlock(e)} className="jn-lock-form">
            <div className="jn-pwd-field">
              <input
                type={unlockShow ? "text" : "password"}
                value={unlockInput}
                onChange={(e) => setUnlockInput(e.target.value)}
                placeholder="Enter password"
                aria-label="Journal password"
                autoFocus
                required
              />
              <button
                type="button"
                className="icon-button"
                aria-label={unlockShow ? "Hide password" : "Show password"}
                onClick={() => setUnlockShow((v) => !v)}
              >
                {unlockShow ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {unlockError && (
              <p className="form-error" role="alert">
                {unlockError}
              </p>
            )}
            <button
              type="submit"
              className="button primary"
              disabled={unlockBusy || !unlockInput}
            >
              <LockOpen size={15} /> {unlockBusy ? "Unlocking…" : "Unlock journal"}
            </button>
          </form>
          <small>
            Passwords are never stored or sent anywhere — forgotten passwords
            cannot be recovered.
          </small>
        </div>
      </div>
    );
  }

  return (
    <div className="jn-page">
      <header className="td-header">
        <div>
          <h1>Personal journal</h1>
          <p className="td-subtitle">
            Private notes with slash commands, colors, and optional encryption.
          </p>
        </div>
        <div className="jn-header-actions">
          {hasLock && (
            <button
              type="button"
              className="button secondary"
              onClick={() => void lockNow()}
            >
              <Lock size={14} /> Lock now
            </button>
          )}
          <button
            type="button"
            className="button secondary"
            onClick={openSecurityModal}
          >
            <ShieldCheck size={14} />
            {hasLock ? "Password on" : "Enable password"}
          </button>
          <button type="button" className="button primary" onClick={addEntry}>
            <Plus size={14} /> New entry
          </button>
        </div>
      </header>

      <div className="jn-shell">
        <aside className="jn-sidebar" aria-label="Journal entries">
          <div className="jn-search">
            <Search size={14} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search entries…"
              aria-label="Search journal entries"
            />
          </div>
          <div className="jn-entry-list">
            {filteredEntries.map((item) => {
              const selected = activeEntry?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`jn-entry-item${selected ? " is-active" : ""}`}
                  onClick={() => setActiveId(item.id)}
                >
                  <div className="jn-entry-top">
                    <strong>{item.title || "Untitled entry"}</strong>
                    {item.pinned && <Pin size={11} className="jn-pin-icon" />}
                  </div>
                  <p>{item.plain.slice(0, 68) || "Empty page…"}</p>
                  <div className="jn-entry-meta">
                    <span>{item.tag}</span>
                    <span className="td-nums">{formatEntryDate(item.updatedAt)}</span>
                  </div>
                </button>
              );
            })}
            {!filteredEntries.length && (
              <p className="jn-no-results">No entries match your search.</p>
            )}
          </div>
        </aside>

        {activeEntry && (
          <section className="jn-editor-card" aria-label="Journal editor">
            {/* Sticky Notion-style toolbar */}
            <div className="jn-toolbar" role="toolbar" aria-label="Formatting">
              <button
                type="button"
                title="Heading 1"
                aria-label="Heading 1"
                onMouseDown={(e) => {
                  e.preventDefault();
                  execFormat("formatBlock", "H1");
                }}
              >
                <Heading1 size={15} />
              </button>
              <button
                type="button"
                title="Heading 2"
                aria-label="Heading 2"
                onMouseDown={(e) => {
                  e.preventDefault();
                  execFormat("formatBlock", "H2");
                }}
              >
                <Heading2 size={15} />
              </button>
              <span className="jn-sep" aria-hidden="true" />
              <button
                type="button"
                title="Bold"
                aria-label="Bold"
                onMouseDown={(e) => {
                  e.preventDefault();
                  execFormat("bold");
                }}
              >
                <Bold size={14} />
              </button>
              <button
                type="button"
                title="Italic"
                aria-label="Italic"
                onMouseDown={(e) => {
                  e.preventDefault();
                  execFormat("italic");
                }}
              >
                <Italic size={14} />
              </button>
              <button
                type="button"
                title="Underline"
                aria-label="Underline"
                onMouseDown={(e) => {
                  e.preventDefault();
                  execFormat("underline");
                }}
              >
                <Underline size={14} />
              </button>
              <button
                type="button"
                title="Strikethrough"
                aria-label="Strikethrough"
                onMouseDown={(e) => {
                  e.preventDefault();
                  execFormat("strikeThrough");
                }}
              >
                <Strikethrough size={14} />
              </button>
              <span className="jn-sep" aria-hidden="true" />
              <button
                type="button"
                title="Bullet list"
                aria-label="Bullet list"
                onMouseDown={(e) => {
                  e.preventDefault();
                  execFormat("insertUnorderedList");
                }}
              >
                <List size={15} />
              </button>
              <button
                type="button"
                title="Checklist"
                aria-label="Insert checklist item"
                onMouseDown={(e) => {
                  e.preventDefault();
                  insertHtmlBlock(
                    `<div class="jn-todo"><input type="checkbox" /><span>To-do item</span></div><p><br></p>`,
                  );
                }}
              >
                <CheckSquare size={14} />
              </button>
              <button
                type="button"
                title="Quote"
                aria-label="Quote block"
                onMouseDown={(e) => {
                  e.preventDefault();
                  execFormat("formatBlock", "BLOCKQUOTE");
                }}
              >
                <Quote size={14} />
              </button>
              <button
                type="button"
                title="Callout box"
                aria-label="Insert callout box"
                onMouseDown={(e) => {
                  e.preventDefault();
                  insertHtmlBlock(
                    `<div class="jn-callout">Note or reflection…</div><p><br></p>`,
                  );
                }}
              >
                <MessageSquareQuote size={14} />
              </button>
              <button
                type="button"
                title="Divider"
                aria-label="Insert divider"
                onMouseDown={(e) => {
                  e.preventDefault();
                  insertHtmlBlock(`<hr class="jn-divider" /><p><br></p>`);
                }}
              >
                <Minus size={14} />
              </button>
              <span className="jn-sep" aria-hidden="true" />

              {/* Text color menu */}
              <div className="jn-color-wrap">
                <button
                  type="button"
                  title="Text color"
                  aria-label="Text color"
                  aria-expanded={openMenu === "text"}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setOpenMenu((m) => (m === "text" ? null : "text"));
                  }}
                >
                  <Palette size={14} />
                </button>
                {openMenu === "text" && (
                  <div className="jn-color-popover" role="menu">
                    <span>Text color</span>
                    <div className="jn-swatches">
                      {TEXT_COLORS.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          title={c.name}
                          aria-label={`Text color ${c.name}`}
                          className="jn-swatch"
                          style={{
                            color: c.value || "var(--text)",
                          }}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            if (c.value) {
                              execFormat("foreColor", c.value);
                            } else {
                              execFormat("removeFormat");
                            }
                            setOpenMenu(null);
                          }}
                        >
                          A
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Highlight color menu */}
              <div className="jn-color-wrap">
                <button
                  type="button"
                  title="Highlight color"
                  aria-label="Highlight color"
                  aria-expanded={openMenu === "highlight"}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setOpenMenu((m) =>
                      m === "highlight" ? null : "highlight",
                    );
                  }}
                >
                  <Highlighter size={14} />
                </button>
                {openMenu === "highlight" && (
                  <div className="jn-color-popover" role="menu">
                    <span>Highlight</span>
                    <div className="jn-swatches">
                      {HIGHLIGHT_COLORS.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          title={c.name}
                          aria-label={`Highlight ${c.name}`}
                          className="jn-swatch is-bg"
                          style={{
                            background: c.value || "transparent",
                          }}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            execFormat(
                              "hiliteColor",
                              c.value || "transparent",
                            );
                            setOpenMenu(null);
                          }}
                        >
                          {!c.value && <X size={11} />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                title="Clear formatting"
                aria-label="Clear formatting"
                onMouseDown={(e) => {
                  e.preventDefault();
                  execFormat("removeFormat");
                }}
              >
                <RemoveFormatting size={14} />
              </button>

              <div className="jn-toolbar-right">
                <button
                  type="button"
                  title={activeEntry.pinned ? "Unpin entry" : "Pin entry"}
                  aria-label={activeEntry.pinned ? "Unpin entry" : "Pin entry"}
                  aria-pressed={Boolean(activeEntry.pinned)}
                  onClick={() => updateActive({ pinned: !activeEntry.pinned })}
                >
                  <Pin size={14} />
                </button>
                <button
                  type="button"
                  title="Delete entry"
                  aria-label="Delete entry"
                  onClick={() => deleteEntry(activeEntry.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="jn-doc-meta">
              <select
                aria-label="Entry tag"
                value={activeEntry.tag}
                onChange={(e) => updateActive({ tag: e.target.value })}
              >
                {TAGS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <span className="td-nums">
                {wordCount(activeEntry.plain)} words
              </span>
              <span className="jn-save-status">
                {hasLock && <Lock size={11} />}
                {saveLabel}
              </span>
            </div>

            <input
              className="jn-title-input"
              value={activeEntry.title}
              placeholder="Untitled"
              aria-label="Entry title"
              maxLength={140}
              onChange={(e) => updateActive({ title: e.target.value })}
            />

            <div className="jn-editor-wrap">
              <div
                ref={editorRef}
                className="jn-editor"
                contentEditable
                suppressContentEditableWarning
                data-placeholder="Start writing, or type / for commands…"
                aria-label="Journal entry content"
                onInput={handleEditorInput}
                onKeyDown={handleEditorKeyDown}
              />
              {slashOpen && visibleSlash.length > 0 && (
                <div className="jn-slash-menu" role="listbox" aria-label="Block commands">
                  <div className="jn-slash-head">Basic blocks & colors</div>
                  {visibleSlash.map((cmd, idx) => {
                    const Icon = cmd.icon;
                    return (
                      <button
                        key={cmd.id}
                        type="button"
                        role="option"
                        aria-selected={idx === slashIndex}
                        className={idx === slashIndex ? "is-selected" : ""}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          applySlashCommand(cmd);
                        }}
                      >
                        <span className="jn-slash-icon">
                          <Icon size={14} />
                        </span>
                        <div>
                          <strong>{cmd.label}</strong>
                          <small>{cmd.hint}</small>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      <Modal
        open={securityOpen}
        onClose={() => setSecurityOpen(false)}
        title={hasLock ? "Journal password settings" : "Enable journal password"}
        description="Encrypts all journal entries locally with AES-256 before saving."
      >
        <form onSubmit={(e) => void enableOrChangePassword(e)} className="jn-sec-form">
          {hasLock && (
            <label>
              Current password
              <input
                type="password"
                value={secCurrent}
                onChange={(e) => setSecCurrent(e.target.value)}
                required
              />
            </label>
          )}
          <label>
            {hasLock ? "New password" : "Password"}
            <input
              type="password"
              value={secNext}
              onChange={(e) => setSecNext(e.target.value)}
              minLength={4}
              placeholder="At least 4 characters"
              required
            />
          </label>
          <label>
            Confirm password
            <input
              type="password"
              value={secConfirm}
              onChange={(e) => setSecConfirm(e.target.value)}
              minLength={4}
              required
            />
          </label>
          {secError && (
            <p className="form-error" role="alert">
              {secError}
            </p>
          )}
          <div className="jn-sec-actions">
            {hasLock && (
              <button
                type="button"
                className="button secondary"
                disabled={secBusy}
                onClick={() => void disablePassword()}
              >
                Remove lock
              </button>
            )}
            <button type="submit" className="button primary" disabled={secBusy}>
              <Check size={14} />{" "}
              {hasLock ? "Update password" : "Encrypt & enable"}
            </button>
          </div>
          <p className="tracker-footnote">
            Because encryption is 100% local, forgotten passwords cannot be
            reset or recovered.
          </p>
        </form>
      </Modal>
    </div>
  );
}
