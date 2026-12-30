-- A session is one signed-in device. It holds short-lived access tokens, and
-- refresh tokens that are swapped for new ones to keep the device signed in.
alter table customer_sessions rename to old_customer_sessions;
alter index customer_sessions_pkey rename to old_customer_sessions_pkey;
alter index customer_sessions_expires_at rename to old_customer_sessions_expires_at;

create table customer_sessions (
  id integer generated always as identity primary key,
  customer_id integer not null references customers (id) on delete cascade,
  -- Whether the customer asked to stay signed in on this device.
  remember boolean not null,
  expires_at timestamptz not null,
  -- Only for carrying over the sessions below.
  old_token_hash text
);
create index customer_sessions_expires_at on customer_sessions (expires_at);

create table customer_tokens (
  token_hash text not null,
  kind text not null check (kind in ('access', 'refresh')),
  session_id integer not null references customer_sessions (id) on delete cascade,
  -- The refresh token this one was swapped for.
  previous_hash text,
  revoked boolean not null default false,
  expires_at timestamptz not null,
  primary key (token_hash, kind)
);
create index customer_tokens_session_id on customer_tokens (session_id);

-- Devices that are signed in stay signed in. Their one token works as both
-- kinds, but gives access for a day at most, so it is soon swapped.
insert into customer_sessions (customer_id, remember, expires_at, old_token_hash)
  select customer_id, true, expires_at, token_hash
  from old_customer_sessions
  where expires_at > now();
insert into customer_tokens (token_hash, kind, session_id, expires_at)
  select old_token_hash, 'refresh', id, expires_at from customer_sessions
  union all
  select old_token_hash, 'access', id, least(expires_at, now() + interval '1 day') from customer_sessions;

alter table customer_sessions drop column old_token_hash;
drop table old_customer_sessions;
