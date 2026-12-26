import type { ProductCategory } from '../types/api.types';

export interface CategoryNode extends ProductCategory {
  children: CategoryNode[];
}

export interface CategoryTree {
  roots: CategoryNode[];
  byId: Map<string, CategoryNode>;
}

/**
 * Converts the flat API category list into a parent -> children tree.
 *
 * - Missing parents, self-references, and cycles are broken safely so every
 *   category remains reachable from the root list.
 * - API ordering is preserved.
 * - Every node's parentId is normalized to reflect the actual tree edge (or
 *   null when the node is a root), which keeps breadcrumb traversal safe.
 */
export const buildCategoryTree = (
  categories: ProductCategory[],
): CategoryTree => {
  const byId = new Map<string, CategoryNode>();
  const ordered: CategoryNode[] = [];

  categories.forEach(category => {
    if (!category?._id || byId.has(category._id)) return;

    const node: CategoryNode = { ...category, children: [] };
    byId.set(category._id, node);
    ordered.push(node);
  });

  // Each category has at most one parent, so a disjoint-set can detect a
  // parent link that would close a cycle before it is added.
  const component = new Map<string, string>();
  ordered.forEach(node => component.set(node._id, node._id));

  const findRoot = (id: string): string => {
    let currentId = id;
    let parentId = component.get(currentId);

    while (parentId !== undefined && parentId !== currentId) {
      currentId = parentId;
      parentId = component.get(currentId);
    }

    return currentId;
  };

  const attachedIds = new Set<string>();

  ordered.forEach(node => {
    const parentId = node.parentId;
    const parent = parentId ? byId.get(parentId) : undefined;

    if (!parent || parentId === node._id) {
      node.parentId = null;
      return;
    }

    const nodeRoot = findRoot(node._id);
    const parentRoot = findRoot(parent._id);

    // Adding this link would create a cycle. Break it by making this node
    // a root instead.
    if (nodeRoot === parentRoot) {
      node.parentId = null;
      return;
    }

    component.set(nodeRoot, parentRoot);
    parent.children.push(node);
    attachedIds.add(node._id);
  });

  return {
    roots: ordered.filter(node => !attachedIds.has(node._id)),
    byId,
  };
};

/** Returns the root -> ... -> selected node path (empty if not found). */
export const getCategoryBreadcrumb = (
  tree: CategoryTree,
  categoryId: string | null,
): CategoryNode[] => {
  if (!categoryId) return [];

  const path: CategoryNode[] = [];
  const visited = new Set<string>();
  let current = tree.byId.get(categoryId);

  while (current && !visited.has(current._id)) {
    visited.add(current._id);
    path.unshift(current);
    current = current.parentId ? tree.byId.get(current.parentId) : undefined;
  }

  return path;
};

/**
 * Keeps the selected category if it still exists after a refresh.
 * Otherwise falls back to the closest ancestor that still exists, or null.
 */
export const resolveCategorySelection = (
  previousTree: CategoryTree,
  nextTree: CategoryTree,
  selectedId: string | null,
) => {
  if (!selectedId) return null;
  if (nextTree.byId.has(selectedId)) return selectedId;

  const visited = new Set<string>();
  let ancestorId = previousTree.byId.get(selectedId)?.parentId ?? null;

  while (ancestorId && !visited.has(ancestorId)) {
    if (nextTree.byId.has(ancestorId)) return ancestorId;

    visited.add(ancestorId);

    ancestorId = previousTree.byId.get(ancestorId)?.parentId ?? null;
  }
  return null;
};
