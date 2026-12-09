-- Add an equipment category for drivetrain and trail systems.
-- Safe for projects where 0001 was applied before this category was introduced.
alter type public.feature_category add value if not exists 'Off-road';
