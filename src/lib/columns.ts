import type { Card, Column } from "./types";

export function removeCard(columns: Column[], cardId: string): Column[] {
    return columns.map((column) => ({ ...column, cards: column.cards.filter((card) => card.id !== cardId) }));
}

// taruh kartu di kolom tujuan; posisi lama dipertahankan kalau kolomnya sama
export function upsertCard(columns: Column[], card: Card, columnId: string): Column[] {
    const current = columns.find((column) => column.cards.some((item) => item.id === card.id));
    if (current?.id === columnId) {
        return columns.map((column) => ({ ...column, cards: column.cards.map((item) => (item.id === card.id ? card : item)) }));
    }
    return removeCard(columns, card.id).map((column) =>
        column.id === columnId ? { ...column, cards: [...column.cards, card] } : column,
    );
}

// pindahkan kartu ke sebelum beforeId, atau ke paling bawah kalau tidak ada
export function moveCard(columns: Column[], cardId: string, columnId: string, beforeId?: string): Column[] {
    const card = columns.flatMap((column) => column.cards).find((item) => item.id === cardId);
    if (!card || cardId === beforeId) return columns;

    return removeCard(columns, cardId).map((column) => {
        if (column.id !== columnId) return column;
        const index = column.cards.findIndex((item) => item.id === beforeId);
        const cards = [...column.cards];
        cards.splice(index === -1 ? cards.length : index, 0, card);
        return { ...column, cards };
    });
}
