-- Hosted demo safety: authenticated admins may inspect the Supabase seed data,
-- but the public deployment must not mutate shared inventory or media.
-- Local demo mode remains editable through the JSON repository.

drop policy if exists "profiles admin update" on public.profiles;

drop policy if exists "settings admin write" on public.dealership_settings;

drop policy if exists "vehicles admin write" on public.vehicles;
drop policy if exists "vehicles admin read" on public.vehicles;
create policy "vehicles admin read" on public.vehicles
  for select to authenticated
  using (public.is_admin());

drop policy if exists "vehicle images admin write" on public.vehicle_images;
drop policy if exists "vehicle images admin read" on public.vehicle_images;
create policy "vehicle images admin read" on public.vehicle_images
  for select to authenticated
  using (public.is_admin());

drop policy if exists "vehicle features admin write" on public.vehicle_features;
drop policy if exists "vehicle features admin read" on public.vehicle_features;
create policy "vehicle features admin read" on public.vehicle_features
  for select to authenticated
  using (public.is_admin());

drop policy if exists "enquiries admin update" on public.enquiries;
drop policy if exists "enquiries admin delete" on public.enquiries;

drop policy if exists "media admin all" on public.media_assets;
drop policy if exists "media admin read" on public.media_assets;
create policy "media admin read" on public.media_assets
  for select to authenticated
  using (public.is_admin());

drop policy if exists "vehicle images storage admin insert" on storage.objects;
drop policy if exists "vehicle images storage admin update" on storage.objects;
drop policy if exists "vehicle images storage admin delete" on storage.objects;
