-- Points Bazaar rewards are paid for with points alone, so their lines cost
-- nothing, and an order of rewards only has a total of zero.
alter table order_items drop constraint order_items_unit_price_npr_check;
alter table order_items add constraint order_items_unit_price_npr_check check (unit_price_npr >= 0);

alter table orders drop constraint orders_total_npr_check;
alter table orders add constraint orders_total_npr_check check (total_npr >= 0);
