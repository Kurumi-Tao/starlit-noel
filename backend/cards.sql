-- One dedicated namespace. Only the server-side service role can call the API.
create schema noel_cards;
revoke all on schema noel_cards from public, anon, authenticated;
grant usage on schema noel_cards to service_role;
create table noel_cards.envelopes(
  lookup_hash text primary key check(length(lookup_hash)=64),
  removal_hash text not null check(length(removal_hash)=64),
  client_hash text not null check(length(client_hash)=64),
  payload text not null check (octet_length(payload) between 50 and 2600000),
  made_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 days'
);
alter table noel_cards.envelopes enable row level security;
revoke all on noel_cards.envelopes from public, anon, authenticated;
grant select,insert,delete on noel_cards.envelopes to service_role;

create function public.noel_envelope_v1(operation text, ticket text, removal text, sender text, parcel text)
returns text language plpgsql security invoker set search_path='' as $$
declare result text;
begin
 if operation='open' then
   select payload into result from noel_cards.envelopes where lookup_hash=ticket and expires_at>now();
   return result;
 elsif operation='withdraw' then
   delete from noel_cards.envelopes where lookup_hash=ticket and removal_hash=removal;
   if found then return 'removed'; end if;
   return null;
 elsif operation='seal' then
   perform pg_catalog.pg_advisory_xact_lock(8825122562);
   delete from noel_cards.envelopes where expires_at<=now();
   if (select count(*) from noel_cards.envelopes where client_hash=sender and made_at>now()-interval '1 hour') >= 12
     or (select count(*) from noel_cards.envelopes)>=256
     or (select coalesce(sum(octet_length(payload)),0) from noel_cards.envelopes)+octet_length(parcel)>64000000 then
     return 'limit';
   end if;
   insert into noel_cards.envelopes(lookup_hash,removal_hash,client_hash,payload)
     values(ticket,removal,sender,parcel) on conflict do nothing;
   if found then return 'sealed'; end if;
 end if;
 return null;
end $$;
revoke execute on function public.noel_envelope_v1(text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.noel_envelope_v1(text,text,text,text,text) to service_role;
