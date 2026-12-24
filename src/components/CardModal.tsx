import { useState } from "react";
import Modal from "./ui/Modal";
import { input, outlineButton, primaryButton } from "../lib/styles";
import { LABELS, type Card, type Column, type Label } from "../lib/types";

interface Props {
    card?: Card;
    columns: Column[];
    columnId: string;
    onClose: () => void;
    onSave: (card: Card, columnId: string) => void;
    onDelete: (cardId: string) => void;
}

export default function CardModal({ card, columns, columnId, onClose, onSave, onDelete }: Props) {
    const [value, setValue] = useState<Card>(
        card ?? { id: crypto.randomUUID(), title: "", description: "", label: "Planning", dueDate: "", completed: false },
    );
    const [target, setTarget] = useState(columnId);

    function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!value.title.trim()) return;
        onSave({ ...value, title: value.title.trim() }, target);
        onClose();
    }

    return (
        <Modal title={card ? "Edit kartu" : "Kartu baru"} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-3 text-sm font-medium">
                <label className="block">
                    Judul
                    <input autoFocus required className={input} value={value.title}
                        onChange={(e) => setValue({ ...value, title: e.target.value })} />
                </label>
                <label className="block">
                    Deskripsi
                    <textarea rows={3} className={input} value={value.description}
                        onChange={(e) => setValue({ ...value, description: e.target.value })} />
                </label>
                <div className="grid grid-cols-2 gap-3">
                    <label>
                        Label
                        <select className={input} value={value.label}
                            onChange={(e) => setValue({ ...value, label: e.target.value as Label })}>
                            {Object.keys(LABELS).map((label) => <option key={label}>{label}</option>)}
                        </select>
                    </label>
                    <label>
                        Tenggat
                        <input type="date" className={input} value={value.dueDate}
                            onChange={(e) => setValue({ ...value, dueDate: e.target.value })} />
                    </label>
                </div>
                <label className="block">
                    List
                    <select className={input} value={target} onChange={(e) => setTarget(e.target.value)}>
                        {columns.map((column) => <option key={column.id} value={column.id}>{column.title}</option>)}
                    </select>
                </label>
                <label className="flex items-center gap-2">
                    <input type="checkbox" checked={value.completed}
                        onChange={(e) => setValue({ ...value, completed: e.target.checked })} />
                    Selesai
                </label>
                <div className="flex justify-end gap-2 pt-2">
                    {card && (
                        <button type="button" className="mr-auto text-red-600"
                            onClick={() => {
                                if (!window.confirm("Hapus kartu ini?")) return;
                                onDelete(card.id);
                                onClose();
                            }}>
                            Hapus
                        </button>
                    )}
                    <button type="button" className={outlineButton} onClick={onClose}>Batal</button>
                    <button type="submit" className={primaryButton}>Simpan</button>
                </div>
            </form>
        </Modal>
    );
}
