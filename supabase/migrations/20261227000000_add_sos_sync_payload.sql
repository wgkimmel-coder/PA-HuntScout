alter table public.sync_heads
  add column if not exists sos_payload jsonb;

comment on column public.sync_heads.sos_payload is
  'Versioned Emergency SOS settings. Protected by the existing authenticated owner policies. Older clients select and update only the records payload.';
