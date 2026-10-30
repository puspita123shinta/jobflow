create table public.accounts (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  reference uuid not null unique default gen_random_uuid(),
  provider text not null check (length(btrim(provider)) > 0),
  provider_payment_id text,
  product_code text not null check (length(btrim(product_code)) > 0),
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null default 'IDR' check (currency ~ '^[A-Z]{3}$'),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'cancelled', 'refunded', 'partially_refunded')),
  checkout_url text,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index payments_provider_payment_id_idx
on public.payments (provider, provider_payment_id)
where provider_payment_id is not null;

create index payments_account_created_at_idx
on public.payments (account_id, created_at desc);

create or replace function public.set_record_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger accounts_set_updated_at
before update on public.accounts
for each row execute function public.set_record_updated_at();

create trigger payments_set_updated_at
before update on public.payments
for each row execute function public.set_record_updated_at();

create or replace function public.create_account_for_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.accounts (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'display_name', ''),
      nullif(new.raw_user_meta_data ->> 'full_name', '')
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger jobflow_create_account_after_signup
after insert on auth.users
for each row execute function public.create_account_for_auth_user();

insert into public.accounts (id, display_name)
select
  users.id,
  coalesce(
    nullif(users.raw_user_meta_data ->> 'display_name', ''),
    nullif(users.raw_user_meta_data ->> 'full_name', '')
  )
from auth.users as users
on conflict (id) do nothing;

alter table public.accounts enable row level security;
alter table public.payments enable row level security;

create policy "Users can read their own account"
on public.accounts for select to authenticated
using ((select auth.uid()) = id);

create policy "Users can update their own account"
on public.accounts for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Users can read their own payments"
on public.payments for select to authenticated
using ((select auth.uid()) = account_id);

grant select on public.accounts to authenticated;
grant update (display_name, avatar_url) on public.accounts to authenticated;
grant select on public.payments to authenticated;
revoke insert, update, delete on public.payments from anon, authenticated;