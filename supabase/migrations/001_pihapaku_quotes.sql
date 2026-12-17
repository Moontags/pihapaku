-- PihaPaku: tarjouspyynnöt. Aja Supabasen SQL Editorissa tai `supabase db push`.
create table if not exists public.pihapaku_quotes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  service text not null check (service in ('yard', 'home', 'wood', 'snow', 'clear')),
  name text not null check (char_length(name) between 2 and 120),
  phone text not null check (char_length(phone) <= 30),
  email text check (email is null or char_length(email) <= 160),
  postal_code text not null check (postal_code ~ '^[0-9]{5}$'),
  address text check (address is null or char_length(address) <= 200),
  preferred_time text check (preferred_time is null or char_length(preferred_time) <= 120),
  description text not null check (char_length(description) <= 2000),
  needs_extra boolean not null default false,
  estimate jsonb,
  status text not null default 'uusi' check (status in ('uusi', 'tarjottu', 'sovittu', 'tehty', 'hylatty'))
);

create index if not exists pihapaku_quotes_created_at_idx on public.pihapaku_quotes (created_at desc);

-- Vain palvelin (service role) kirjoittaa ja lukee. Selaimesta ei pääse tauluun.
alter table public.pihapaku_quotes enable row level security;
revoke all on public.pihapaku_quotes from anon, authenticated;
