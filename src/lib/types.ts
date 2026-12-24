export const LABELS = {
    Research: "bg-[#e7eee8] text-[#426b50]",
    Planning: "bg-[#eee9e2] text-[#78684f]",
    Design: "bg-[#e9e5ed] text-[#6e5c7b]",
    Review: "bg-[#e5ebee] text-[#536b7b]",
} as const;

export type Label = keyof typeof LABELS;

export interface Card {
    id: string;
    title: string;
    description: string;
    label: Label;
    dueDate: string; // format YYYY-MM-DD, kosong kalau tidak ada
    completed: boolean;
}

export interface Column {
    id: string;
    title: string;
    color: string;
    cards: Card[];
}

export interface Board {
    id: string;
    title: string;
    description: string;
    background: string;
    accent: string;
    columns: Column[];
    updated_at: string;
}

export type BoardInput = Pick<Board, "title" | "description" | "background" | "accent">;
