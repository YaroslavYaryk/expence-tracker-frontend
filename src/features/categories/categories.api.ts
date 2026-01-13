import { CategoriesResponse } from "./categories.types";

export function categoriesExpenseQueryKey() {
  return ["categories", "expense"] as const;
}

export function categoriesExpenseUrl() {
  return "/categories?type=expense&includeArchived=false";
}

export async function fetchExpenseCategories(apiJson: <T>(p: string, i?: RequestInit) => Promise<T>) {
  return await apiJson<CategoriesResponse>(categoriesExpenseUrl());
}

import type { CategoryType, CategoryDto } from "./categories.types";

export function categoriesQueryKey(type: CategoryType) {
  return ["categories", type] as const;
}

export function categoriesUrl(type: CategoryType, includeArchived: boolean) {
  const sp = new URLSearchParams();
  sp.set("type", type);
  sp.set("includeArchived", includeArchived ? "true" : "false");
  return `/categories?${sp.toString()}`;
}

export async function fetchCategories(
  apiJson: <T>(p: string, i?: RequestInit) => Promise<T>,
  type: CategoryType,
  includeArchived: boolean
) {
  return await apiJson<CategoriesResponse>(categoriesUrl(type, includeArchived));
}

export type CreateCategoryRequest = {
  type: CategoryType;
  name: string;
  icon?: string | null;
  color?: string | null;
  position?: number;
};

export async function createCategory(
  apiJson: <T>(p: string, i?: RequestInit) => Promise<T>,
  payload: CreateCategoryRequest
) {
  return await apiJson<{ id: string }>("/categories", {
    method: "POST",
    body: JSON.stringify({
      type: payload.type,
      name: payload.name,
      icon: payload.icon ?? null,
      color: payload.color ?? null,
      position: payload.position ?? 100,
    }),
  });
}

export type UpdateCategoryRequest = {
  name?: string | null;
  icon?: string | null;
  color?: string | null;
  position?: number | null;
  isArchived?: boolean | null;
};

export async function updateCategory(
  apiJson: <T>(p: string, i?: RequestInit) => Promise<T>,
  id: string,
  payload: UpdateCategoryRequest
) {
  return await apiJson<{ ok: true }>(`/categories/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
