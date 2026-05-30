create table if not exists app_data (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);
