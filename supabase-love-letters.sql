create table if not exists public.phuong_love_letters (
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
  letter text not null check (char_length(btrim(letter)) between 20 and 1200),
  slot smallint not null unique check (slot between 1 and 1000),
  tree_x numeric(5,2),
  tree_y numeric(5,2),
  created_at timestamptz not null default now()
);

alter table public.phuong_love_letters
  add column if not exists tree_x numeric(5,2),
  add column if not exists tree_y numeric(5,2);

update public.phuong_love_letters
  set tree_x = coalesce(tree_x, round((15 + random() * 70)::numeric, 2)),
      tree_y = coalesce(tree_y, round((8 + random() * 44)::numeric, 2))
  where tree_x is null or tree_y is null;

alter table public.phuong_love_letters
  alter column tree_x set not null,
  alter column tree_y set not null;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'phuong_love_letters_tree_x_range') then
    alter table public.phuong_love_letters
      add constraint phuong_love_letters_tree_x_range check (tree_x between 15 and 85);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'phuong_love_letters_tree_y_range') then
    alter table public.phuong_love_letters
      add constraint phuong_love_letters_tree_y_range check (tree_y between 8 and 52);
  end if;
end;
$$;

create or replace function public.assign_phuong_love_letter_slot()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  perform pg_advisory_xact_lock(293860, 1000);
  select coalesce(max(slot), 0) + 1
    into new.slot
    from public.phuong_love_letters;
  if new.slot > 1000 then
    raise exception using message = 'Cây phượng đã đủ 1.000 lá thư.';
  end if;
  new.tree_x := round((15 + random() * 70)::numeric, 2);
  new.tree_y := round((8 + random() * 44)::numeric, 2);
  return new;
end;
$$;

revoke all on function public.assign_phuong_love_letter_slot() from public, anon, authenticated;

drop trigger if exists assign_phuong_love_letter_slot on public.phuong_love_letters;
create trigger assign_phuong_love_letter_slot
  before insert on public.phuong_love_letters
  for each row
  execute function public.assign_phuong_love_letter_slot();

alter table public.phuong_love_letters enable row level security;

revoke all on table public.phuong_love_letters from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select, insert on table public.phuong_love_letters to anon, authenticated;

drop policy if exists "Anyone can read love letters" on public.phuong_love_letters;
create policy "Anyone can read love letters"
  on public.phuong_love_letters
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can post love letters" on public.phuong_love_letters;
create policy "Anyone can post love letters"
  on public.phuong_love_letters
  for insert
  to anon, authenticated
  with check (true);
