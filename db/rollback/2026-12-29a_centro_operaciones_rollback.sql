-- Rollback de 2026-12-29a_centro_operaciones.sql. OJO: borra los contadores y la bandeja de soporte.
-- Ejecutar solo si Rodrigo lo pide; antes exportar las tablas si tienen datos.
drop trigger if exists support_ticket_events_no_update on public.support_ticket_events;
drop function if exists public.support_ticket_events_inmutable();
drop table if exists public.support_ticket_events;
drop table if exists public.support_tickets;
drop function if exists public.increment_download(text, text, text);
drop table if exists public.download_counts;
