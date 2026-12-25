-- Customers sign in with Google, which has already verified their email address.
create table customers (
  id integer generated always as identity primary key,
  -- Google's permanent id for the account. People can change their address.
  google_id text not null unique,
  email text not null,
  name text not null,
  created_at timestamptz not null default now()
);

create table customer_sessions (
  token_hash text primary key,
  customer_id integer not null references customers (id) on delete cascade,
  expires_at timestamptz not null
);

create index customer_sessions_expires_at on customer_sessions (expires_at);

-- Null for orders placed before there were accounts.
alter table orders add column customer_id integer references customers (id) on delete set null;
create index orders_customer_id on orders (customer_id, id desc);

-- Points now belong to an account, not to a phone number.
alter table orders drop column phone_key;
