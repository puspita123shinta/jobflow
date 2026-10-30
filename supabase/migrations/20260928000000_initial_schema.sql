create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  legacy_no integer,
  company text not null,
  role text not null,
  status text not null check (status in ('Prepare', 'Applied', 'In Progress', 'Offer', 'Done', 'Rejected')),
  process text not null check (process in ('Administration', 'CV Screening', 'Assessment', 'FGD/LGD', 'Case Study', 'User Interview', 'HR Interview', 'Final Interview', 'Offering', 'Hired')),
  deadline date not null,
  source text not null check (source in ('Instagram', 'LinkedIn', 'Jobstreet', 'Kalibrr', 'Talentics', 'Deals', 'Glints', 'Company Web', 'Other')),
  link text,
  file text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, legacy_no)
);

create index applications_user_deadline_idx on public.applications (user_id, deadline);
create index applications_user_status_idx on public.applications (user_id, status);
create index applications_user_source_idx on public.applications (user_id, source);

create or replace function public.set_application_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger applications_set_updated_at
before update on public.applications
for each row execute function public.set_application_updated_at();

alter table public.applications enable row level security;

create policy "Users can read their own applications"
on public.applications for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their own applications"
on public.applications for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own applications"
on public.applications for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own applications"
on public.applications for delete to authenticated
using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.applications to authenticated;