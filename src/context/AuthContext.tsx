import { createContext, useEffect, useState, useContext, type ReactNode } from 'react';
import { supabase } from '../supabaseClient';
import type { AuthError, Session } from '@supabase/supabase-js';

type AuthResult =
    | { success: true; needsConfirmation?: boolean }
    | { success: false; error: AuthError | Error };

// 1. Definisikan tipe data untuk Context yang lengkap
interface AuthContextType {
    session: Session | null | undefined;
    signUpNewUser: (name: string, email: string, password: string) => Promise<AuthResult>;
    signInUser: (email: string, password: string) => Promise<AuthResult>;
    signOut: () => Promise<void>;
    signWithGoogle: () => Promise<AuthResult>;
    // karena fungsinya menghubungi internet (asinkronus), dia akan mengembalikan sebuah Promise yang berisi objek hasil (success, data, atau error).
}

// 2. Inisialisasi Context dengan tipe yang benar (bisa null di awal)
const AuthContext = createContext<AuthContextType | null>(null);

export function AuthContextProvider({ children }: { children: ReactNode }) {
    // Gunakan tipe Session | null | undefined dari Supabase
    const [session, setSession] = useState<Session | null | undefined>(undefined);

    // 3. Tambahkan useEffect untuk memantau perubahan status autentikasi Supabase
    useEffect(() => {
        // Ambil sesi aktif saat aplikasi pertama kali dimuat
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
        });

        // Dengarkan perubahan status auth (login, logout, token refresh)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });

        return () => subscription.unsubscribe();
    }, []);

    // 4. Tambahkan parameter email dan password ke fungsi signUp
    async function signUpNewUser(name: string, email: string, password: string): Promise<AuthResult> {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } });
        if (error) {
            console.error("There was a problem signing up: ", error);
            return { success: false, error };
        }
        // kalau konfirmasi email aktif, session belum ada setelah daftar
        return { success: true, needsConfirmation: !data.session };
    }

    async function signWithGoogle(): Promise<AuthResult> {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google", // artinya login pakai provider google
            options: {
                redirectTo: `${window.location.origin}/dashboard`, // biar langsung redirect ke dashboard
                queryParams: {
                    prompt: "select_account", // biar bisa pilih akun dulu
                },
            },
        });

        if (error) {
            console.error("Google sign-in error:", error);
            return { success: false, error };
        }

        return { success: true };
    }

    // Sign in
    async function signInUser(email: string, password: string): Promise<AuthResult> {
        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password
            })

            if (error) {
                console.error("sign in error occured: ", error)
                return { success: false, error: error }
            }
            return { success: true }

        } catch (error) {
            console.error("an error occured", error)
            return { success: false, error: error as Error }
        }
    }

    // Sign out
    async function signOut() {
        const { error } = await supabase.auth.signOut();
        if (error) {
            console.error("There was a problem signing out: ", error);
        }
    }

    return (
        <AuthContext.Provider value={{ session, signUpNewUser, signInUser, signOut, signWithGoogle }}>
            {children}
        </AuthContext.Provider>
    );
}

// 5. Custom hook dengan validasi null-checking
export function UserAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('UserAuth harus digunakan di dalam AuthContextProvider');
    }
    return context;
}
