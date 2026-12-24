import { supabase } from "../supabaseClient";
import type { Board, BoardInput, Column } from "./types";

const defaultColumns = (): Column[] =>
    [
        ["To do", "#92978d"],
        ["In progress", "#b18b4a"],
        ["Review", "#66816c"],
        ["Done", "#426b50"],
    ].map(([title, color]) => ({ id: crypto.randomUUID(), title, color, cards: [] }));

export async function getBoards(): Promise<Board[]> {
    const { data, error } = await supabase.from("boards").select("*").order("updated_at", { ascending: false });
    if (error) throw error;
    return data as Board[];
}

export async function getBoard(id: string): Promise<Board> {
    const { data, error } = await supabase.from("boards").select("*").eq("id", id).single();
    if (error) throw error;
    return data as Board;
}

export async function createBoard(input: BoardInput): Promise<Board> {
    const { data, error } = await supabase
        .from("boards")
        .insert({ ...input, columns: defaultColumns() })
        .select()
        .single();
    if (error) throw error;
    return data as Board;
}

export async function updateBoard(id: string, changes: Partial<BoardInput & { columns: Column[] }>) {
    const { error } = await supabase
        .from("boards")
        .update({ ...changes, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select("id")
        .single();
    if (error) throw error;
}

export async function deleteBoard(id: string) {
    const { error } = await supabase.from("boards").delete().eq("id", id);
    if (error) throw error;
}
