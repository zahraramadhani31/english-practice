-- Jalankan sekali di Supabase: SQL Editor > New query > tempel semua isi file ini > Run.
-- Satu baris untuk setiap pengguna, berisi pengaturan dan progresnya.
create table public.learning_data (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null check (octet_length(data::text) < 1000000)
);

-- Row Level Security: tanpa aturan di bawah, tidak ada yang bisa membaca isi tabel.
alter table public.learning_data enable row level security;

create policy "Baca data sendiri" on public.learning_data
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Buat data sendiri" on public.learning_data
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Ubah data sendiri" on public.learning_data
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Orang yang belum masuk (anon) tidak mendapat izin apa pun.
revoke all on public.learning_data from anon, authenticated;
grant select, insert, update on public.learning_data to authenticated;

-- Menghapus akun sendiri. Data belajarnya ikut terhapus karena "on delete cascade".
create function public.delete_my_account() returns void
language sql security definer set search_path = ''
as $$ delete from auth.users where id = (select auth.uid()); $$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
