import type { Card, Column } from "../lib/types";

interface Props {
    columns: Column[];
    onOpen: (columnId: string, card: Card) => void;
}

export default function CardTable({ columns, onOpen }: Props) {
    return (
        <div className="overflow-x-auto rounded-xl border border-[#c9d3da] bg-white">
            <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="border-b border-[#c9d3da] text-[#5b6b78]">
                    <tr>{["Kartu", "List", "Label", "Tenggat", "Status"].map((head) => <th key={head} className="px-4 py-2.5 font-medium">{head}</th>)}</tr>
                </thead>
                <tbody>
                    {columns.flatMap((column) =>
                        column.cards.map((card) => (
                            <tr key={card.id} className="border-b border-[#e9eef1] last:border-0">
                                <td className="px-4 py-2.5">
                                    <button type="button" className="text-left font-medium hover:underline" onClick={() => onOpen(column.id, card)}>
                                        {card.title}
                                    </button>
                                </td>
                                <td className="px-4 py-2.5">{column.title}</td>
                                <td className="px-4 py-2.5">{card.label}</td>
                                <td className="px-4 py-2.5 tabular-nums">{card.dueDate || "-"}</td>
                                <td className="px-4 py-2.5">{card.completed ? "Selesai" : "Belum"}</td>
                            </tr>
                        )),
                    )}
                </tbody>
            </table>
        </div>
    );
}
