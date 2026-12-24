# FlowBoard

Aplikasi Kanban (mirip Trello) dengan React, TypeScript, Tailwind CSS, dan Supabase.

## Fitur
- Login email/password dan Google
- Buat, edit, hapus board, list, dan kartu
- Drag and drop kartu
- Tampilan tabel, filter label, urutkan berdasarkan tenggat
- Data per user dilindungi Row Level Security

## Cara menjalankan
1. `npm install`
2. Salin `.env.example` menjadi `.env`, isi URL dan publishable key Supabase
3. Jalankan `supabase/schema.sql` di SQL Editor Supabase (cukup sekali)
4. `npm run dev`

## Struktur
- `src/lib/` akses data dan logika kartu
- `src/components/` halaman dan modal
- `src/context/` autentikasi
