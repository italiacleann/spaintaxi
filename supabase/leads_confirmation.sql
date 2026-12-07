-- Confirmation fields for public.leads
--
-- Run this in the Supabase SQL editor (Project -> SQL Editor -> New query)
-- on an existing database. Fresh installs already get these columns from
-- leads_schema.sql.
--
-- confirmation_note          -- admin-written note shown to the client in the
--                              booking confirmation email
-- confirmed_at               -- when the booking was confirmed in the CRM
-- confirmation_email_sent_at -- when the confirmation email went out (null if
--                              the admin chose not to send one, or it failed)

alter table public.leads
  add column if not exists confirmation_note text,
  add column if not exists confirmed_at timestamptz,
  add column if not exists confirmation_email_sent_at timestamptz;

comment on column public.leads.confirmation_note is
  'Admin note included in the booking confirmation email sent to the client.';
comment on column public.leads.confirmed_at is
  'Timestamp of the most recent confirmation from the admin CRM.';
comment on column public.leads.confirmation_email_sent_at is
  'Timestamp of the most recent confirmation email successfully sent to the client.';
