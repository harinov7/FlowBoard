import { useState } from "react";
import Modal from "./ui/Modal";
import { input, outlineButton, primaryButton } from "../lib/styles";
import type { BoardInput } from "../lib/types";

interface Props {
    initial?: BoardInput;
    onClose: () => void;
    onSubmit: (value: BoardInput) => Promise<void>;
}

export default function BoardModal({ initial, onClose, onSubmit }: Props) {
    const [value, setValue] = useState<BoardInput>({
        title: initial?.title ?? "",
        description: initial?.description ?? "",
        background: initial?.background ?? "#dce8df",
        accent: initial?.accent ?? "#496b55",
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!value.title.trim()) return setError("Judul belum diisi");
        setSaving(true);
        try {
            await onSubmit({ ...value, title: value.title.trim() });
            onClose();
        } catch (err) {
            console.error(err);
            setError("Gagal menyimpan board. Coba lagi.");
            setSaving(false);
        }
    }

    return (
        <Modal title={initial ? "Edit board" : "Board baru"} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-3 text-sm font-medium">
                <label className="block">
                    Judul
                    <input autoFocus maxLength={80} className={input} value={value.title}
                        onChange={(e) => setValue({ ...value, title: e.target.value })} />
                </label>
                <label className="block">
                    Deskripsi
                    <textarea rows={3} className={input} value={value.description}
                        onChange={(e) => setValue({ ...value, description: e.target.value })} />
                </label>
                <div className="flex gap-6">
                    <label className="flex items-center gap-2">
                        Background
                        <input type="color" value={value.background}
                            onChange={(e) => setValue({ ...value, background: e.target.value })} />
                    </label>
                    <label className="flex items-center gap-2">
                        Aksen
                        <input type="color" value={value.accent}
                            onChange={(e) => setValue({ ...value, accent: e.target.value })} />
                    </label>
                </div>
                {error && <p role="alert" className="text-red-600">{error}</p>}
                <div className="flex justify-end gap-2 pt-2">
                    <button type="button" className={outlineButton} onClick={onClose}>Batal</button>
                    <button type="submit" className={primaryButton} disabled={saving}>
                        {saving ? "Menyimpan..." : "Simpan"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
