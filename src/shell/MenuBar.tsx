import { Moon02Icon, Sun01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";

import type { ViewMode } from "../features/documents/model";

import {
  MAX_ZOOM,
  MIN_ZOOM,
  UI_THEMES,
  customThemeName,
  isCustomThemeId,
} from "../features/preferences/model";
import { isTauri } from "../lib/tauri";
import styles from "./MenuBar.module.css";

interface MenuBarProps {
  theme: string;
  showStatusBar: boolean;
  zoom: number;
  mode: ViewMode;
  hasDocument: boolean;
  recents: { path: string; name: string }[];
  autoReload: boolean;
  onOpenFile: () => void;
  onNewDocument: () => void;
  onOpenRecent: (path: string) => void;
  onReload: () => void;
  onToggleAutoReload: () => void;
  onSetTheme: (theme: string) => void;
  onToggleStatusBar: () => void;
  onToggleOutline: () => void;
  showOutline: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onSetMode: (mode: ViewMode) => void;
  onCloseDocument: () => void;
  onSaveDocument: () => void;
  onSaveDocumentAs: () => void;
  onExportPdf: () => void;
  onCloseAll: () => void;
  onOpenPreferences: () => void;
  onOpenAbout: () => void;
  onCheckForUpdates: () => void;
  onExit: () => void;
}

interface MenuCommand {
  type?: "command";
  id: string;
  label: string;
  shortcut?: string;
  title?: string;
  disabled?: boolean;
  checked?: boolean;
  onSelect: () => void;
}

interface MenuSeparator {
  type: "separator";
  id: string;
}

type MenuEntry = MenuCommand | MenuSeparator;

interface MenuDefinition {
  id: string;
  label: string;
  entries: MenuEntry[];
}

function isCommand(entry: MenuEntry): entry is MenuCommand {
  return entry.type !== "separator";
}

export function MenuBar({
  theme,
  showStatusBar,
  zoom,
  mode,
  hasDocument,
  recents,
  autoReload,
  onOpenFile,
  onNewDocument,
  onOpenRecent,
  onReload,
  onToggleAutoReload,
  onSetTheme,
  onToggleStatusBar,
  onToggleOutline,
  showOutline,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onSetMode,
  onCloseDocument,
  onCloseAll,
  onSaveDocument,
  onSaveDocumentAs,
  onExportPdf,
  onOpenPreferences,
  onOpenAbout,
  onCheckForUpdates,
  onExit,
}: MenuBarProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [focusIndex, setFocusIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuButtonRefs = useRef(new Map<string, HTMLButtonElement>());
  const itemRefs = useRef(new Map<number, HTMLButtonElement>());
  const zoomAvailable = isTauri();

  const menus = useMemo<MenuDefinition[]>(() => {
    const noop = () => undefined;

    return [
      {
        id: "file",
        label: "File",
        entries: [
          {
            id: "file-new",
            label: "New",
            shortcut: "Ctrl+N",
            onSelect: onNewDocument,
          },
          {
            id: "file-open",
            label: "Open File…",
            shortcut: "Ctrl+O",
            onSelect: onOpenFile,
          },
          ...(recents.length > 0
            ? [
                { type: "separator" as const, id: "file-separator-recent" },
                ...recents.map((recent, index) => ({
                  id: `file-recent-${index}`,
                  label: recent.name,
                  title: recent.path,
                  onSelect: () => onOpenRecent(recent.path),
                })),
              ]
            : []),
          { type: "separator", id: "file-separator-1" },
          {
            id: "file-save",
            label: "Save",
            shortcut: "Ctrl+S",
            disabled: !hasDocument,
            onSelect: onSaveDocument,
          },
          {
            id: "file-save-as",
            label: "Save As…",
            shortcut: "Ctrl+Shift+S",
            disabled: !hasDocument,
            onSelect: onSaveDocumentAs,
          },
          {
            id: "file-export-pdf",
            label: "Export as PDF…",
            disabled: !hasDocument,
            onSelect: onExportPdf,
          },
          { type: "separator", id: "file-separator-2" },
          {
            id: "file-close-document",
            label: "Close Document",
            shortcut: "Ctrl+W",
            disabled: !hasDocument,
            onSelect: onCloseDocument,
          },
          {
            id: "file-close-all",
            label: "Close All Tabs",
            shortcut: "Ctrl+Shift+W",
            disabled: !hasDocument,
            onSelect: onCloseAll,
          },
          { type: "separator", id: "file-separator-3" },
          {
            id: "file-preferences",
            label: "Preferences…",
            shortcut: "Ctrl+,",
            onSelect: onOpenPreferences,
          },
          {
            id: "file-exit",
            label: "Exit",
            shortcut: "Alt+F4",
            onSelect: onExit,
          },
        ],
      },
      {
        id: "edit",
        label: "Edit",
        entries: [
          { id: "edit-undo", label: "Undo", shortcut: "Ctrl+Z", disabled: true, onSelect: noop },
          { id: "edit-redo", label: "Redo", shortcut: "Ctrl+Y", disabled: true, onSelect: noop },
          { type: "separator", id: "edit-separator-1" },
          { id: "edit-cut", label: "Cut", shortcut: "Ctrl+X", disabled: true, onSelect: noop },
          { id: "edit-copy", label: "Copy", shortcut: "Ctrl+C", disabled: true, onSelect: noop },
          { id: "edit-paste", label: "Paste", shortcut: "Ctrl+V", disabled: true, onSelect: noop },
          { type: "separator", id: "edit-separator-2" },
          {
            id: "edit-select-all",
            label: "Select All",
            shortcut: "Ctrl+A",
            disabled: true,
            onSelect: noop,
          },
          { id: "edit-find", label: "Find", shortcut: "Ctrl+F", disabled: true, onSelect: noop },
        ],
      },
      {
        id: "view",
        label: "View",
        entries: [
          {
            id: "view-edit",
            label: "Edit Mode",
            shortcut: "Ctrl+1",
            checked: mode === "edit",
            onSelect: () => onSetMode("edit"),
          },
          {
            id: "view-preview",
            label: "Preview Mode",
            shortcut: "Ctrl+2",
            checked: mode === "preview",
            onSelect: () => onSetMode("preview"),
          },
          {
            id: "view-split",
            label: "Split Mode",
            shortcut: "Ctrl+3",
            checked: mode === "split",
            onSelect: () => onSetMode("split"),
          },
          { type: "separator", id: "view-separator-1" },
          {
            id: "view-outline",
            label: "Document Outline",
            shortcut: "Ctrl+Shift+O",
            checked: showOutline,
            onSelect: onToggleOutline,
          },
          {
            id: "view-reload",
            label: "Reload Document",
            shortcut: "F5",
            disabled: !hasDocument,
            onSelect: onReload,
          },
          {
            id: "view-auto-reload",
            label: "Auto Reload",
            checked: autoReload,
            onSelect: onToggleAutoReload,
          },
          { type: "separator", id: "view-separator-2" },
          ...UI_THEMES.map((uiTheme) => ({
            id: `view-theme-${uiTheme.value}`,
            label: uiTheme.label,
            checked: theme === uiTheme.value,
            onSelect: () => onSetTheme(uiTheme.value),
          })),
          ...(isCustomThemeId(theme)
            ? [
                {
                  id: "view-theme-custom",
                  label: customThemeName(theme),
                  checked: true,
                  onSelect: () => undefined,
                },
              ]
            : []),
          { type: "separator", id: "view-separator-3" },
          {
            id: "view-zoom-in",
            label: "Zoom In",
            shortcut: "Ctrl+=",
            disabled: !zoomAvailable || zoom >= MAX_ZOOM,
            onSelect: onZoomIn,
          },
          {
            id: "view-zoom-out",
            label: "Zoom Out",
            shortcut: "Ctrl+-",
            disabled: !zoomAvailable || zoom <= MIN_ZOOM,
            onSelect: onZoomOut,
          },
          {
            id: "view-zoom-reset",
            label: "Reset Zoom",
            shortcut: "Ctrl+0",
            disabled: !zoomAvailable || zoom === 1,
            onSelect: onResetZoom,
          },
          { type: "separator", id: "view-separator-4" },
          {
            id: "view-status-bar",
            label: "Status Bar",
            checked: showStatusBar,
            onSelect: onToggleStatusBar,
          },
        ],
      },
      {
        id: "help",
        label: "Help",
        entries: [
          {
            id: "help-check-updates",
            label: "Check for Updates…",
            disabled: !isTauri(),
            onSelect: onCheckForUpdates,
          },
          { type: "separator", id: "help-separator-1" },
          {
            id: "help-about",
            label: "About Marklet",
            shortcut: "F1",
            onSelect: onOpenAbout,
          },
          {
            id: "help-version",
            label: "Version Information",
            onSelect: onOpenAbout,
          },
        ],
      },
    ];
  }, [
    hasDocument,
    mode,
    autoReload,
    onReload,
    onToggleAutoReload,
    onCloseAll,
    onCloseDocument,
    onSaveDocument,
    onSaveDocumentAs,
    onExportPdf,
    onCheckForUpdates,
    onOpenAbout,
    onOpenFile,
    onNewDocument,
    onOpenPreferences,
    onOpenRecent,
    onExit,
    onResetZoom,
    onSetMode,
    onSetTheme,
    onToggleOutline,
    onToggleStatusBar,
    onZoomIn,
    onZoomOut,
    recents,
    showOutline,
    showStatusBar,
    theme,
    zoom,
    zoomAvailable,
  ]);

  const openMenu = (menuId: string, moveFocusToFirstItem = false) => {
    const menu = menus.find((candidate) => candidate.id === menuId);
    setOpenMenuId(menuId);
    setFocusIndex(moveFocusToFirstItem && menu ? firstEnabledIndex(menu.entries) : -1);
  };

  const closeMenu = (restoreButtonFocus = false) => {
    const menuId = openMenuId;
    setOpenMenuId(null);
    setFocusIndex(-1);

    if (restoreButtonFocus && menuId) {
      menuButtonRefs.current.get(menuId)?.focus();
    }
  };

  useEffect(() => {
    if (openMenuId && focusIndex >= 0) {
      itemRefs.current.get(focusIndex)?.focus();
    }
  }, [focusIndex, openMenuId]);

  useEffect(() => {
    if (!openMenuId) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpenMenuId(null);
        setFocusIndex(-1);
      }
    };

    const handleWindowBlur = () => {
      setOpenMenuId(null);
      setFocusIndex(-1);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [openMenuId]);

  const runCommand = (command: MenuCommand) => {
    if (command.disabled) {
      return;
    }

    setOpenMenuId(null);
    setFocusIndex(-1);
    command.onSelect();
  };

  const currentMenu = menus.find((menu) => menu.id === openMenuId);
  const focusableIndexes = currentMenu
    ? currentMenu.entries
        .map((entry, index) => ({ entry, index }))
        .filter(({ entry }) => isCommand(entry) && !entry.disabled)
        .map(({ index }) => index)
    : [];

  const moveMenuFocus = (direction: -1 | 1) => {
    const currentIndex = menus.findIndex((menu) => menu.id === openMenuId);
    if (currentIndex < 0) {
      return;
    }

    const nextMenu = menus[(currentIndex + direction + menus.length) % menus.length];
    menuButtonRefs.current.get(nextMenu.id)?.focus();

    if (openMenuId) {
      openMenu(nextMenu.id, true);
    }
  };

  const handleMenuButtonKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    menu: MenuDefinition,
  ) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        openMenu(menu.id, true);
        break;
      case "ArrowRight":
        event.preventDefault();
        moveMenuFocus(1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        moveMenuFocus(-1);
        break;
      case "Escape":
        if (openMenuId) {
          event.preventDefault();
          closeMenu(true);
        }
        break;
      default:
        break;
    }
  };

  const handleItemKeyDown = (event: KeyboardEvent<HTMLButtonElement>, entryIndex: number) => {
    const position = focusableIndexes.indexOf(entryIndex);

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        const next = focusableIndexes[(position + 1) % focusableIndexes.length];
        setFocusIndex(next);
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        const next =
          focusableIndexes[(position - 1 + focusableIndexes.length) % focusableIndexes.length];
        setFocusIndex(next);
        break;
      }
      case "Home": {
        event.preventDefault();
        setFocusIndex(focusableIndexes[0] ?? -1);
        break;
      }
      case "End": {
        event.preventDefault();
        setFocusIndex(focusableIndexes[focusableIndexes.length - 1] ?? -1);
        break;
      }
      case "ArrowRight":
        event.preventDefault();
        moveMenuFocus(1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        moveMenuFocus(-1);
        break;
      case "Escape":
        event.preventDefault();
        closeMenu(true);
        break;
      case "Tab":
        closeMenu();
        break;
      default:
        break;
    }
  };

  const themeToggleTarget = theme === "dark" ? "light" : "dark";
  const themeIsLight = theme !== "dark" && theme !== "graphite" && theme !== "midnight";

  return (
    <div className={styles.menubar} ref={containerRef}>
      <nav aria-label="Application menu" className={styles.menus} role="menubar">
        {menus.map((menu) => {
          const isOpen = openMenuId === menu.id;
          const menuButtonId = `menubar-${menu.id}-button`;
          const menuId = `menubar-${menu.id}-menu`;

          return (
            <div className={styles.menu} key={menu.id}>
              <button
                aria-controls={isOpen ? menuId : undefined}
                aria-expanded={isOpen}
                aria-haspopup="menu"
                className={`${styles.menuButton} ${isOpen ? styles.menuButtonOpen : ""}`}
                id={menuButtonId}
                onClick={() => (isOpen ? closeMenu() : openMenu(menu.id))}
                onKeyDown={(event) => handleMenuButtonKeyDown(event, menu)}
                onMouseEnter={() => {
                  if (openMenuId && openMenuId !== menu.id) {
                    openMenu(menu.id);
                  }
                }}
                ref={(element) => {
                  if (element) {
                    menuButtonRefs.current.set(menu.id, element);
                  } else {
                    menuButtonRefs.current.delete(menu.id);
                  }
                }}
                role="menuitem"
                type="button"
              >
                {menu.label}
              </button>

              {isOpen ? (
                <div
                  aria-labelledby={menuButtonId}
                  className={styles.menuDropdown}
                  id={menuId}
                  role="menu"
                >
                  {menu.entries.map((entry, entryIndex) =>
                    isCommand(entry) ? (
                      <button
                        aria-checked={entry.checked === undefined ? undefined : entry.checked}
                        className={styles.menuItem}
                        disabled={entry.disabled}
                        key={entry.id}
                        onClick={() => runCommand(entry)}
                        onKeyDown={(event) => handleItemKeyDown(event, entryIndex)}
                        ref={(element) => {
                          if (element) {
                            itemRefs.current.set(entryIndex, element);
                          } else {
                            itemRefs.current.delete(entryIndex);
                          }
                        }}
                        role={entry.checked === undefined ? "menuitem" : "menuitemradio"}
                        title={entry.title}
                        type="button"
                      >
                        {entry.checked ? (
                          <span className={styles.itemCheck}>
                            <HugeiconsIcon icon={Tick02Icon} size={12} strokeWidth={2.2} />
                          </span>
                        ) : null}
                        <span className={styles.itemLabel}>{entry.label}</span>
                        {entry.shortcut ? (
                          <span className={styles.itemShortcut}>{entry.shortcut}</span>
                        ) : null}
                      </button>
                    ) : (
                      <div className={styles.menuSeparator} key={entry.id} role="separator" />
                    ),
                  )}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>

      <div className={styles.trailing}>
        <button
          aria-label={`Switch to ${themeToggleTarget} theme`}
          className={styles.toolbarButton}
          onClick={() => onSetTheme(themeToggleTarget)}
          title={`Switch to ${themeToggleTarget} theme (Ctrl+Shift+L)`}
          type="button"
        >
          <HugeiconsIcon icon={themeIsLight ? Moon02Icon : Sun01Icon} size={15} strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}

function firstEnabledIndex(entries: MenuEntry[]): number {
  return entries.findIndex((entry) => isCommand(entry) && !entry.disabled);
}
