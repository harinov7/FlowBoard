import { useEffect, useRef, useState } from "react";
import { getBoard, updateBoard } from "./boards";
import type { Board, Column } from "./types";

export function useBoard(id: string) {
    const [board, setBoard] = useState<Board | null>(null);
    const [error, setError] = useState("");
    // antrean simpan, supaya perubahan cepat tidak saling menimpa dengan urutan terbalik
    const queue = useRef(Promise.resolve());

    useEffect(() => {
        getBoard(id)
            .then(setBoard)
            .catch((err) => {
                console.error(err);
                setError("Board tidak ditemukan atau gagal dimuat.");
            });
    }, [id]);

    // tampilan langsung berubah, penyimpanan menyusul di belakang
    function saveColumns(columns: Column[]) {
        setBoard((current) => current && { ...current, columns });
        queue.current = queue.current
            .then(() => updateBoard(id, { columns }))
            .then(() => setError(""))
            .catch((err) => {
                console.error(err);
                setError("Perubahan gagal disimpan. Cek koneksi lalu muat ulang halaman.");
            });
    }

    return { board, error, saveColumns };
}
