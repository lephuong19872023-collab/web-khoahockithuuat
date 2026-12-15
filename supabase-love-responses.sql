create table if not exists public.phuong_love_responses (
  id uuid primary key default gen_random_uuid(),
  card_key text not null check (
    card_key in (
      'couple-lanterns',
      'betel-nut-tray',
      'wedding-gold',
      'ancestor-toast'
    )
  ),
  card_title text not null check (char_length(btrim(card_title)) between 1 and 80),
  question text not null check (char_length(btrim(question)) between 1 and 500),
  answer text not null check (char_length(btrim(answer)) between 20 and 2000),
  created_at timestamptz not null default now()
);

alter table public.phuong_love_responses enable row level security;

revoke all on table public.phuong_love_responses from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant insert on table public.phuong_love_responses to anon, authenticated;

drop policy if exists "Anyone can submit private love responses" on public.phuong_love_responses;
create policy "Anyone can submit private love responses"
  on public.phuong_love_responses
  for insert
  to anon, authenticated
  with check (true);
