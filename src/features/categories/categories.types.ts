export type CategoryType = "expense" | "income";

export type CategoryDto = {
  id: string;
  type: CategoryType;
  name: string;
  icon?: string | null;
  color?: string | null;
  isDefault: boolean;
  isArchived: boolean;
  position: number;
};

export type CategoriesResponse = {
  items: CategoryDto[];
};
