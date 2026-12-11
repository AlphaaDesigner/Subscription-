-- Automatically create a customer profile for each new Supabase Auth user.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
 insert into public.profiles(id,full_name)
 values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''))
 on conflict(id) do nothing;
 return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Private buckets. Proofs and delivered credentials must never be publicly readable.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values
 ('payment-proofs','payment-proofs',false,5242880,array['image/jpeg','image/png','image/webp','application/pdf']),
 ('order-deliveries','order-deliveries',false,1048576,array['application/json','text/plain'])
on conflict(id) do nothing;

create policy "Admins read payment proofs" on storage.objects
for select to authenticated
using(bucket_id='payment-proofs' and public.is_admin());
create policy "Admins manage payment proofs" on storage.objects
for all to authenticated
using(bucket_id='payment-proofs' and public.is_admin())
with check(bucket_id='payment-proofs' and public.is_admin());
create policy "Admins manage order deliveries" on storage.objects
for all to authenticated
using(bucket_id='order-deliveries' and public.is_admin())
with check(bucket_id='order-deliveries' and public.is_admin());

-- Bootstrap the first administrator manually after creating the Supabase Auth user:
-- update public.profiles set role='admin' where id=(select id from auth.users where email='YOUR_LOGIN_EMAIL');
-- Run the statement above only for the account you control. Never expose service-role keys in the browser.