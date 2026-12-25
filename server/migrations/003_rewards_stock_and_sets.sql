-- The phone number without +977, a leading 0 or punctuation, so that one
-- customer's orders are found however they typed it. Must agree with
-- subscriberNumber() in src/orders/tracking.ts.
alter table orders add column phone_key text not null generated always as (
  regexp_replace(
    regexp_replace(
      regexp_replace(regexp_replace(phone, '\D', '', 'g'), '^00', ''),
      '^977(?=\d{8})', ''
    ),
    '^0', ''
  )
) stored;

create index orders_phone_key on orders (phone_key);

-- total_npr is what the customer pays, after this discount.
alter table orders add column points_spent integer not null default 0 check (points_spent >= 0);
alter table orders add column discount_npr integer not null default 0 check (discount_npr >= 0);

-- What the customer put in a set.
alter table order_items add column contents text;

-- Only sizes the shop counts have a row. Anything else is always available.
create table stock (
  item_id text not null,
  size_id text not null,
  quantity integer not null check (quantity >= 0),
  primary key (item_id, size_id)
);

-- What each order took from the counted stock, so cancelling can put it back.
create table order_stock (
  order_id integer not null references orders (id) on delete cascade,
  item_id text not null,
  size_id text not null,
  quantity integer not null check (quantity > 0),
  primary key (order_id, item_id, size_id)
);
