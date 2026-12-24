import { useNavigate, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { UserAuth } from "../context/AuthContext";
import { createBoard, deleteBoard, getBoards, updateBoard } from "../lib/boards";
import type { Board, BoardInput } from "../lib/types";
import BoardModal from "./BoardModal";

export default function Dashboard() {
    const navigate = useNavigate();
    const { session, signOut } = UserAuth();

    const [boards, setBoards] = useState<Board[]>([]);
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
    const [profileOpen, setProfileOpen] = useState(false);
    const [modal, setModal] = useState<"new" | Board | null>(null);

    const name: string = session?.user.user_metadata.full_name ?? session?.user.email ?? "User";
    const initials = name.slice(0, 2).toUpperCase();

    useEffect(() => {
        getBoards()
            .then((data) => {
                setBoards(data);
                setStatus("ready");
            })
            .catch((err) => {
                console.error(err);
                setStatus("error");
            });
    }, []);

    async function handleSave(value: BoardInput) {
        if (modal === "new") {
            const board = await createBoard(value);
            navigate(`/dashboard/${board.id}`);
        } else if (modal) {
            await updateBoard(modal.id, value);
            setBoards(await getBoards());
        }
    }

    async function handleDelete(board: Board) {
        if (!window.confirm(`Hapus board "${board.title}" beserta semua kartunya?`)) return;
        try {
            await deleteBoard(board.id);
            setBoards((list) => list.filter((item) => item.id !== board.id));
        } catch (err) {
            console.error(err);
            window.alert("Gagal menghapus board.");
        }
    }

    async function handleSignOut() {
        await signOut();
        navigate("/signin");
    }

    return (
        <div className="min-h-dvh bg-[#f8f8f6] text-[#252823]">
            <header className="sticky top-0 border-b border-[#e8e9e5] bg-white z-99">
                <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
                    <Link to="/dashboard" className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#426b50] text-sm font-bold text-white">
                            F
                        </span>
                        <span className="text-base font-semibold tracking-tight">
                            FlowBoard
                        </span>
                    </Link>

                    <div className="flex items-center gap-3">
                        <button type="button" onClick={() => setModal("new")} className="rounded-md border border-[#dedfd9] px-3 py-2 text-sm font-medium text-[#454941] hover:bg-[#f8f8f6]">
                            + Buat board
                        </button>
                        <div className="relative">
                            <button
                                onClick={() => setProfileOpen(!profileOpen)}
                                aria-label="Profil pengguna"
                                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e7eee8] text-xs font-semibold text-[#426b50] hover:cursor-pointer"
                            >
                                {initials}
                            </button>
                            {profileOpen && (
                                <button type="button" onClick={handleSignOut} className="absolute right-0 top-11 whitespace-nowrap rounded-md border border-[#dedfd9] bg-white px-3 py-1.5 text-sm font-medium hover:bg-[#f8f8f6]">
                                    Sign Out
                                </button>
                            )}
                        </div>

                    </div>
                </nav>
            </header>

            <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
                <div className="mb-8">
                    <p className="mb-2 text-sm text-[#777b73]">Workspace</p>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">
                                Workspace {name}
                            </h1>
                            <p className="mt-1 text-sm text-[#777b73]">
                                Semua board proyekmu, dalam satu tempat.
                            </p>
                        </div>
                        <button type="button" onClick={() => setModal("new")} className="rounded-md bg-[#426b50] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#365940]">
                            + Buat board
                        </button>
                    </div>
                </div>

                <div className="mb-4 flex items-center justify-between border-b border-[#e5e6e1] pb-3">
                    <h2 className="text-sm font-semibold">Board kamu</h2>
                    <span className="text-sm text-[#777b73]">
                        {boards.length} board
                    </span>
                </div>

                {status === "loading" && <p className="text-sm text-[#777b73]">Memuat board...</p>}
                {status === "error" && (
                    <p role="alert" className="text-sm text-red-600">
                        Gagal memuat board. Pastikan supabase/schema.sql sudah dijalankan.
                    </p>
                )}

                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {boards.map((board) => (
                        <article key={board.id} className="overflow-hidden rounded-lg border border-[#e4e5df] bg-white transition hover:border-[#c8cec6] hover:shadow-sm">
                            <Link to={`/dashboard/${board.id}`} className="group block">
                                <div className="flex h-24 items-end gap-1.5 p-4" style={{ backgroundColor: board.background }}>
                                    {["h-8", "h-12 opacity-75", "h-6 opacity-55"].map((size) => (
                                        <span key={size} className={`w-1/4 rounded-t ${size}`} style={{ backgroundColor: board.accent }} />
                                    ))}
                                </div>
                                <div className="px-4 pt-4">
                                    <h3 className="font-semibold text-[#292c27] group-hover:text-[#426b50]">{board.title}</h3>
                                    <p className="mt-1 min-h-10 text-sm leading-5 text-[#777b73]">{board.description}</p>
                                </div>
                            </Link>
                            <div className="mx-4 mt-4 flex items-center justify-between border-t border-[#f0f0ed] py-3 text-xs text-[#858980]">
                                <span>Diperbarui {new Date(board.updated_at).toLocaleDateString("id-ID")}</span>
                                <span className="flex gap-3">
                                    <button type="button" className="hover:text-[#426b50]" onClick={() => setModal(board)}>Edit</button>
                                    <button type="button" className="hover:text-red-600" onClick={() => handleDelete(board)}>Hapus</button>
                                </span>
                            </div>
                        </article>
                    ))}
                </section>

                <button
                    type="button"
                    onClick={() => setModal("new")}
                    className="mt-4 flex min-h-28 w-full items-center justify-center rounded-lg border border-dashed border-[#d8dad3] text-sm font-medium text-[#777b73] hover:border-[#aeb8ae] hover:bg-white"
                >
                    + Buat board baru
                </button>
            </main>

            {modal && (
                <BoardModal
                    initial={modal === "new" ? undefined : modal}
                    onClose={() => setModal(null)}
                    onSubmit={handleSave}
                />
            )}
        </div>
    );
}