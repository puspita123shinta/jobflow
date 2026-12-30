insert into storage.buckets (id, name, public, allowed_mime_types)
values (
  'application-files',
  'application-files',
  false,
  array['application/pdf', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set public = false,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Users can read their own application files"
on storage.objects for select to authenticated
using (
  bucket_id = 'application-files'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users can upload their own application files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'application-files'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users can delete their own application files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'application-files'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);