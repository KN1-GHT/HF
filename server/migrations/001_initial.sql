create table staff (
  id integer generated always as identity primary key,
  email text not null unique check (email = lower(email)),
  password_hash text not null,
  role text not null check (role in ('admin', 'fulfilment')),
  created_at timestamptz not null default now()
);

create table sessions (
  token_hash text primary key,
  staff_id integer not null references staff (id) on delete cascade,
  expires_at timestamptz not null
);

create index sessions_expires_at on sessions (expires_at);

create table orders (
  id integer generated always as identity primary key,
  reference text not null unique,
  idempotency_key uuid not null unique,
  customer_name text not null,
  phone text not null,
  email text,
  address text not null,
  city text not null,
  note text,
  gift_wrap boolean not null,
  total_npr integer not null check (total_npr > 0),
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'dispatched', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);

create index orders_status_id on orders (status, id desc);

-- Names and prices are copied in, so an order keeps what the customer agreed to
-- when the catalogue changes.
create table order_items (
  order_id integer not null references orders (id) on delete cascade,
  position smallint not null,
  perfume_id text not null,
  perfume_name text not null,
  size_label text not null,
  atomizer_label text,
  unit_price_npr integer not null check (unit_price_npr > 0),
  quantity smallint not null check (quantity > 0),
  primary key (order_id, position)
);

create table subscribers (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
