import { create } from "zustand";

interface CategoryState {
    open: boolean;
    categoryId: string | undefined;
    handleCategoryId: (id: string) => void;
    handleOpen: (op: boolean) => void;
    clearCategoryId: () => void;
}

export const categoryStore = create<CategoryState>()((set) => ({
    open: false,
    categoryId: undefined,
    handleCategoryId: (id) => set(() => ({ categoryId: id })),
    handleOpen: (op) => set(() => ({ open: op })),
    clearCategoryId: () => set(() => ({ categoryId: undefined })),
}))