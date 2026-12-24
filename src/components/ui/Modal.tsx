import { useEffect, useRef, type ReactNode } from "react";

interface Props {
    title: string;
    onClose: () => void;
    children: ReactNode;
}

export default function Modal({ title, onClose, children }: Props) {
    const ref = useRef<HTMLDialogElement>(null);

    // <dialog> bawaan browser: fokus terkunci di modal dan bisa ditutup dengan Esc
    useEffect(() => {
        if (!ref.current?.open) ref.current?.showModal();
    }, []);

    return (
        <dialog
            ref={ref}
            onClose={onClose}
            aria-label={title}
            className="m-auto w-[min(92vw,440px)] rounded-xl border border-[#c9d3da] bg-white p-6 text-[#172a3a] backdrop:bg-black/40"
        >
            <h2 className="mb-4 text-lg font-semibold">{title}</h2>
            {children}
        </dialog>
    );
}
