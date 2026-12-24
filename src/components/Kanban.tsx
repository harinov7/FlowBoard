import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { UserAuth } from "../context/AuthContext";
import { moveCard, removeCard, upsertCard } from "../lib/columns";
import { focus, outlineButton, primaryButton } from "../lib/styles";
import { LABELS, type Card } from "../lib/types";
import { useBoard } from "../lib/useBoard";
import CardModal from "./CardModal";
import CardTable from "./CardTable";

export default function Kanban() {
    const { boardId = "" } = useParams();
    const { board, error, saveColumns } = useBoard(boardId);
    const { session } = UserAuth();
    const [editing, setEditing] = useState<{ columnId: string; card?: Card } | null>(null);

    const [view, setView] = useState<"board" | "table">("board");
    const [filter, setFilter] = useState("");
    const [sortByDate, setSortByDate] = useState(false);

    function handleDrop(e: React.DragEvent, columnId: string, beforeId?: string) {
        e.preventDefault();
        e.stopPropagation();
        const cardId = e.dataTransfer.getData("text/card");
        if (cardId && board) saveColumns(moveCard(board.columns, cardId, columnId, beforeId));
    }

    if (!board) {
        return (
            <div className="p-8 text-sm">
                <p>{error || "Memuat board..."}</p>
                <Link to="/dashboard" className="underline">Kembali ke dashboard</Link>
            </div>
        );
    }

    const columns = board.columns;
    const allCards = columns.flatMap((column) => column.cards);
    const doneCount = allCards.filter((card) => card.completed).length;
    const initials = (session?.user.user_metadata.full_name ?? session?.user.email ?? "U").slice(0, 2).toUpperCase();

    // filter dan urutan cuma untuk tampilan, data aslinya tidak diubah
    const visibleColumns = columns.map((column) => {
        const cards = column.cards.filter((card) => !filter || card.label === filter);
        if (sortByDate) cards.sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));
        return { ...column, cards };
    });

    function addColumn() {
        const title = window.prompt("Nama list baru")?.trim();
        if (title) saveColumns([...columns, { id: crypto.randomUUID(), title, color: "#92978d", cards: [] }]);
    }

    function renameColumn(id: string, oldTitle: string) {
        const title = window.prompt("Ganti nama list", oldTitle)?.trim();
        if (title) saveColumns(columns.map((column) => (column.id === id ? { ...column, title } : column)));
    }

    function deleteColumn(id: string, title: string) {
        if (window.confirm(`Hapus list "${title}" beserta kartunya?`)) {
            saveColumns(columns.filter((column) => column.id !== id));
        }
    }

    return (
        <div className="min-h-dvh bg-[#e9eef1] font-['Schibsted_Grotesk',system-ui,sans-serif] text-[#172a3a]">
            <header className="border-b border-[#c9d3da] bg-[#f6f8f9]">
                <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
                    <div className="flex items-baseline gap-3">
                        <Link to="/dashboard" className={`text-[17px] font-bold tracking-tight ${focus}`}>
                            FlowBoard
                        </Link>
                    </div>

                    <span title={session?.user.email} className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e7eee8] text-[11px] font-semibold text-[#426b50]">
                        {initials}
                    </span>
                </nav>
            </header>

            <main className="mx-auto max-w-6xl px-5 pb-10 pt-8 sm:px-8">
                <div className="max-w-xl">
                    <h1 className="text-3xl font-semibold leading-tight tracking-[-0.02em]">{board.title}</h1>
                    <p className="mt-1.5 text-[15px] leading-6 text-[#5b6b78]">{board.description}</p>
                </div>
                {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}

                <div className="mt-7">
                    <div
                        className="flex h-2.5 gap-0.5 overflow-hidden rounded-full"
                        role="img"
                        aria-label={`${doneCount} dari ${allCards.length} kartu selesai`}
                    >
                        {columns.map((column) => (
                            <span
                                key={column.id}
                                title={`${column.title}: ${column.cards.length} kartu`}
                                style={{ backgroundColor: column.color, flexGrow: Math.max(column.cards.length, 0.25), flexBasis: 0 }}
                            />
                        ))}
                    </div>
                    <p className="mt-2 text-sm tabular-nums text-[#5b6b78]">
                        {doneCount} dari {allCards.length} kartu selesai
                    </p>
                </div>

                <div className="mb-5 mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#c9d3da] pb-2.5">
                    <div role="tablist" className="flex gap-5">
                        {(["board", "table"] as const).map((item) => (
                            <button key={item} type="button" role="tab" aria-selected={view === item} onClick={() => setView(item)}
                                className={`text-sm ${view === item ? "font-semibold underline decoration-[#426b50] decoration-2 underline-offset-8" : "text-[#5b6b78]"} ${focus}`}>
                                {item === "board" ? "Board" : "Tabel"}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                    <select aria-label="Filter label" className={outlineButton} value={filter} onChange={(e) => setFilter(e.target.value)}>
                        <option value="">Semua label</option>
                        {Object.keys(LABELS).map((label) => <option key={label}>{label}</option>)}
                    </select>
                    <button type="button" aria-pressed={sortByDate} className={outlineButton} onClick={() => setSortByDate(!sortByDate)}>
                        {sortByDate ? "Urut: tenggat" : "Urut: manual"}
                    </button>
                    <button type="button" className={primaryButton} disabled={columns.length === 0}
                        onClick={() => setEditing({ columnId: columns[0].id })}>
                        Tambah kartu
                    </button>
                    </div>
                </div>

                {view === "table" ? (
                    <CardTable columns={visibleColumns} onOpen={(columnId, card) => setEditing({ columnId, card })} />
                ) : (
                <div className="overflow-x-auto pb-4">
                    <div className="flex min-w-max items-start gap-4">
                        {visibleColumns.map((column) => (
                            <section
                                key={column.id}
                                aria-label={column.title}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => handleDrop(e, column.id)}
                                className="w-[292px] shrink-0 rounded-xl bg-[#dbe3e8] p-2.5"
                            >
                                <div className="mb-2.5 flex items-center justify-between px-1.5 pt-1">
                                    <div className="flex items-center gap-2">
                                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: column.color }} />
                                        <h2 className="text-sm font-semibold">{column.title}</h2>
                                        <span className="text-sm tabular-nums text-[#5b6b78]">
                                            {column.cards.length}
                                        </span>
                                    </div>
                                    <span className="flex gap-2 text-xs text-[#5b6b78]">
                                        <button type="button" aria-label={`Ganti nama list ${column.title}`} className={focus} onClick={() => renameColumn(column.id, column.title)}>Ubah</button>
                                        <button type="button" aria-label={`Hapus list ${column.title}`} className={`hover:text-red-600 ${focus}`} onClick={() => deleteColumn(column.id, column.title)}>Hapus</button>
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    {column.cards.map((card) => (
                                        <article
                                            key={card.id}
                                            tabIndex={0}
                                            role="button"
                                            draggable
                                            onDragStart={(e) => e.dataTransfer.setData("text/card", card.id)}
                                            onDrop={(e) => handleDrop(e, column.id, card.id)}
                                            onClick={() => setEditing({ columnId: column.id, card })}
                                            onKeyDown={(e) => e.key === "Enter" && setEditing({ columnId: column.id, card })}
                                            className="cursor-pointer rounded-lg border border-[#c9d3da] bg-white p-3.5 hover:border-[#93a5b2]"
                                        >
                                            <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${LABELS[card.label]}`}>
                                                {card.label}
                                            </span>

                                            <h3 className="mt-2.5 text-[15px] font-medium leading-snug">
                                                {card.title}
                                            </h3>

                                            {card.description && (
                                                <p className="mt-1 text-[13px] leading-[1.45] text-[#5b6b78]">
                                                    {card.description}
                                                </p>
                                            )}

                                            <div className="mt-3.5 flex min-h-6 items-center justify-between text-xs text-[#5b6b78]">
                                                {card.completed ? (
                                                    <span className="flex items-center gap-1.5 font-medium text-[#426b50]">
                                                        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                            <path d="M3 8.5l3.2 3L13 4.5" />
                                                        </svg>
                                                        Selesai
                                                    </span>
                                                ) : (
                                                    <span className="tabular-nums">
                                                        {card.dueDate ? `Tenggat ${new Date(card.dueDate).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}` : ""}
                                                    </span>
                                                )}

                                            </div>
                                        </article>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setEditing({ columnId: column.id })}
                                    className={`mt-2 w-full rounded-md px-2.5 py-2 text-left text-sm text-[#5b6b78] hover:bg-[#cfd9e0] hover:text-[#172a3a] ${focus}`}
                                >
                                    + Tambah kartu
                                </button>
                            </section>
                        ))}

                        <button
                            type="button"
                            onClick={addColumn}
                            className={`w-[292px] shrink-0 rounded-xl border-2 border-dashed border-[#b0bfc9] py-3 text-sm font-medium text-[#5b6b78] hover:border-[#8fa1ae] hover:text-[#172a3a] ${focus}`}
                        >
                            + Tambah list
                        </button>
                    </div>
                </div>
                )}
            </main>

            {editing && (
                <CardModal
                    card={editing.card}
                    columnId={editing.columnId}
                    columns={columns}
                    onClose={() => setEditing(null)}
                    onSave={(card, columnId) => saveColumns(upsertCard(columns, card, columnId))}
                    onDelete={(cardId) => saveColumns(removeCard(columns, cardId))}
                />
            )}
        </div>
    );
}
