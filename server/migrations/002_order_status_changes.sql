-- When each order moved on, so customers can follow it. Orders changed before
-- this table existed have no dates here, and tracking shows them without one.
create table order_status_changes (
  id integer generated always as identity primary key,
  order_id integer not null references orders (id) on delete cascade,
  status text not null,
  changed_at timestamptz not null default now()
);

create index order_status_changes_order_id on order_status_changes (order_id);
