-- Jalankan sekali di Supabase Dashboard > SQL Editor
create table public.boards (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
    title text not null check (char_length(title) between 1 and 80),
    description text not null default '',
    background text not null default '#dce8df',
    accent text not null default '#496b55',
    columns jsonb not null default '[]',
    updated_at timestamptz not null default now()
);

-- Row Level Security: tiap user hanya bisa akses board miliknya
alter table public.boards enable row level security;

create policy "board milik sendiri" on public.boards
    for all to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.boards to authenticated;
