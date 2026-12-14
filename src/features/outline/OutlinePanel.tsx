import { ChevronRightIcon, ListIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMemo, useState, type MouseEvent } from "react";

import { type OutlineNode } from "./outline";
import styles from "./OutlinePanel.module.css";

interface OutlinePanelProps {
  nodes: OutlineNode[];
  /** Ids of the entries from the root to the currently active section. */
  activePath: string[];
  onSelect: (node: OutlineNode) => void;
  /** Slides the panel closed while staying mounted for the animation. */
  collapsed?: boolean;
}

/**
 * The document outline sidebar: a nested tree of headings that scrolls the
 * editor to a heading when an entry is clicked.
 */
export function OutlinePanel({
  nodes,
  activePath,
  onSelect,
  collapsed = false,
}: OutlinePanelProps) {
  const activeIds = useMemo(() => new Set(activePath), [activePath]);
  const activeId = activePath[activePath.length - 1] ?? null;

  return (
    <nav
      aria-hidden={collapsed}
      aria-label="Document outline"
      className={`${styles.panel} ${collapsed ? styles.panelCollapsed : ""}`}
      inert={collapsed}
    >
      <div className={styles.inner}>
        <div className={styles.header}>
          <span className={styles.headerIcon}>
            <HugeiconsIcon icon={ListIcon} size={13} strokeWidth={1.8} />
          </span>
          Outline
        </div>
        {nodes.length === 0 ? (
          <p className={styles.empty}>No headings yet.</p>
        ) : (
          <Level nodes={nodes} activeId={activeId} activeIds={activeIds} onSelect={onSelect} />
        )}
      </div>
    </nav>
  );
}

interface LevelProps {
  nodes: OutlineNode[];
  activeId: string | null;
  activeIds: Set<string>;
  onSelect: (node: OutlineNode) => void;
}

function Level({ nodes, activeId, activeIds, onSelect }: LevelProps) {
  return (
    <ul className={styles.tree} role="tree">
      {nodes.map((node) => (
        <Node
          activeId={activeId}
          activeIds={activeIds}
          key={node.id}
          node={node}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );
}

interface NodeProps {
  node: OutlineNode;
  activeId: string | null;
  activeIds: Set<string>;
  onSelect: (node: OutlineNode) => void;
}

function Node({ node, activeId, activeIds, onSelect }: NodeProps) {
  const hasChildren = node.children.length > 0;
  const [expanded, setExpanded] = useState(node.level <= 2);
  const active = node.id === activeId;
  const inActivePath = activeIds.has(node.id) && !active;

  // Clicking a collapsed section's chevron expands it without navigating.
  const toggleExpanded = (event: MouseEvent) => {
    event.stopPropagation();
    setExpanded((value) => !value);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (hasChildren && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
      event.preventDefault();
      event.stopPropagation();
      setExpanded(event.key === "ArrowRight");
    }
  };

  return (
    <li
      className={`${styles[`level${node.level}` as keyof typeof styles] ?? ""}`}
      role="treeitem"
      aria-expanded={hasChildren ? expanded : undefined}
      aria-selected={active}
    >
      <div className={`${styles.itemRow} ${inActivePath ? styles.itemActiveAncestor : ""}`}>
        {hasChildren ? (
          <button
            aria-label={expanded ? `Collapse ${node.text}` : `Expand ${node.text}`}
            className={styles.toggle}
            onClick={toggleExpanded}
            tabIndex={-1}
            title={expanded ? "Collapse" : "Expand"}
            type="button"
          >
            <HugeiconsIcon
              className={`${styles.chevron} ${expanded ? styles.chevronOpen : ""}`}
              icon={ChevronRightIcon}
              size={11}
              strokeWidth={2}
            />
          </button>
        ) : (
          <span className={styles.toggleSpacer} />
        )}
        <button
          className={`${styles.item} ${active ? styles.itemActive : ""}`}
          onClick={() => {
            if (hasChildren && !expanded) {
              setExpanded(true);
            }
            onSelect(node);
          }}
          onKeyDown={handleKeyDown}
          title={node.text}
          type="button"
        >
          <span className={styles.itemText}>{node.text}</span>
        </button>
      </div>
      {hasChildren && expanded ? (
        <ul className={styles.children}>
          {node.children.map((child) => (
            <Node
              activeId={activeId}
              activeIds={activeIds}
              key={child.id}
              node={child}
              onSelect={onSelect}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
