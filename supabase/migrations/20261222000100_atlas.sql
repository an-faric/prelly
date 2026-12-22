-- Only the RPC at the end of this migration is part of the Data API.
create schema atlas_private;
revoke all on schema atlas_private from public, anon, authenticated;
set search_path = atlas_private, pg_catalog;

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  alias text not null unique default ('Atom-' || left(gen_random_uuid()::text, 8)),
  visible boolean not null default false,
  reviewer boolean not null default false,
  educational boolean not null default false,
  check (not visible or (not educational and not reviewer))
);

-- Unverified guest/free games are kept outside the competitive data model.
create table backups (
  owner uuid not null references profiles on delete cascade,
  finished bigint not null check (finished > 0),
  game jsonb not null check (octet_length(game::text) < 8192),
  primary key (owner, finished)
);

-- New scientific revisions get new IDs. Approval never edits the content.
create table questions (
  id integer generated always as identity primary key,
  author uuid references profiles on delete set null,
  approved_by uuid references profiles on delete set null,
  state text not null default 'pending' check(state in ('pending','approved','retired')),
  body jsonb not null check (jsonb_typeof(body)='object'),
  created_at timestamptz not null default now(),
  check (author is distinct from approved_by or approved_by is null)
);

create table challenges (
  day date primary key,
  edition integer not null default 3,
  cancelled boolean not null default false
);
create table items (
  day date references challenges,
  slot integer check(slot between 1 and 5),
  qid integer not null references questions,
  tiers jsonb not null,
  sample integer not null check(sample>=0),
  primary key (day, slot),
  unique (day, qid)
);
create table attempts (
  owner uuid references profiles on delete cascade,
  day date references challenges,
  finished timestamptz,
  points integer not null default 0 check(points between 0 and 100),
  hits integer not null default 0 check(hits between 0 and 5),
  primary key (owner,day)
);
create index standings on attempts(day,points desc,hits desc) where finished is not null;
create table answers (
  owner uuid,
  day date,
  slot integer,
  z integer not null check(z between 1 and 118),
  tier integer not null check(tier between 0 and 5),
  points integer not null check(points between 0 and 20),
  eligible boolean not null,
  primary key (owner,day,slot),
  unique (owner,day,z),
  foreign key (owner,day) references attempts on delete cascade,
  foreign key (day,slot) references items
);
create index exposures on items(qid,slot,day);
create index observations on answers(day,slot) where eligible;
create table reports (
  id bigint generated always as identity primary key,
  owner uuid not null,
  day date not null,
  slot integer not null,
  reason text not null check(reason in ('science','language','other')),
  resolved boolean not null default false,
  unique(owner,day,slot),
  foreign key(owner,day,slot) references answers on delete cascade
);
alter table profiles enable row level security;
alter table backups enable row level security;
alter table questions enable row level security;
alter table challenges enable row level security;
alter table items enable row level security;
alter table attempts enable row level security;
alter table answers enable row level security;
alter table reports enable row level security;
create policy own_profile on profiles for select to authenticated using (id=(select auth.uid()));
create policy own_backups on backups for select to authenticated using (owner=(select auth.uid()));
create policy own_attempts on attempts for select to authenticated using (owner=(select auth.uid()));
create policy own_answers on answers for select to authenticated using (owner=(select auth.uid()));
-- No direct grants, including to authenticated. Other tables default deny.
revoke all on all tables in schema atlas_private from public, anon, authenticated;

create function validate_question(b jsonb) returns void language plpgsql as $$
declare field text; pair record;
begin
  if b is null or octet_length(b::text)>12000 or
    jsonb_typeof(b->'weights') is distinct from 'object' or
    jsonb_typeof(b->'hidden') is distinct from 'array' or
    not (b->'hidden' <@ '["number","symbol","group","period","family"]'::jsonb) or
    (b->'hidden' ?& array['symbol','number']) or
    (select count(*) from jsonb_object_keys(b->'weights')) < 2 then
    raise exception 'invalid_question';
  end if;
  foreach field in array array['es','en','why_es','why_en','source'] loop
    if jsonb_typeof(b->field) is distinct from 'string' or length(trim(b->>field)) not between 5 and 500 then
      raise exception 'missing_text';
    end if;
  end loop;
  for pair in select * from jsonb_each(b->'weights') loop
    if pair.key !~ '^[1-9][0-9]{0,2}$' or pair.key::int>118 or jsonb_typeof(pair.value)<>'number'
      or pair.value::text !~ '^[1-9][0-9]{0,4}$' then raise exception 'bad_weight'; end if;
  end loop;
end $$;

-- Snapshot at first opening of a UTC day. Later results cannot change it.
create function prepare_day(d date) returns boolean language plpgsql set search_path=pg_catalog,atlas_private,pg_temp as $$
declare chosen integer[]:='{}'; q questions; idx integer; levels jsonb; n integer;
begin
  perform pg_advisory_xact_lock(118, d-date '2000-01-01');
  if exists(select from challenges where day=d) then
    return not (select cancelled from challenges where day=d);
  end if;
  -- Match the largest required solution sets first.
  for idx in reverse 5..1 loop
    select * into q from questions where state='approved' and id<>all(chosen)
      and (select count(*) from jsonb_object_keys(body->'weights'))>=greatest(2,idx)
      order by random() limit 1 for share;
    if not found then return false; end if;
    chosen:=array_prepend(q.id,chosen);
  end loop;
  insert into challenges(day) values(d);
  for idx in 1..5 loop
    select * into strict q from questions where id=chosen[idx];
    -- Conditional on a correct, comparable first answer, with 100 prior hits.
    with observations as (
      select a.z, count(*)::int as cnt from answers a join items i using(day,slot)
      join challenges c using(day)
      where i.qid=q.id and a.slot=idx and a.day>=d-90 and a.day<d and c.edition=3
      and not c.cancelled and a.eligible and a.tier>0 group by a.z
    ), weights as (
      select key z, value::numeric w, coalesce(cnt,0) cnt
      from jsonb_each_text(q.body->'weights') left join observations o on o.z=key::int
    ), factors as (
      select z, sum(cnt) over() total, count(*) over() k, sum(w) over() sw, w,cnt from weights
    ), ratios as (
      select z,total,10*k*(cnt*sw+100*w) x,(total+100)*sw y from factors
    )
    select jsonb_object_agg(z,case when x>=15*y then 1 when x>=10*y then 2
      when x>=6*y then 3 when x>=3*y then 4 else 5 end), max(total)
      into levels,n from ratios;
    insert into items values(d,idx,q.id,levels,n);
  end loop;
  return true;
end $$;

create function compete(u uuid,d date,guess jsonb) returns jsonb language plpgsql as $$
declare
  attempt attempts; item items; turn integer; choice integer; rank_value integer;
  best integer; price integer; used integer[]; eligible_vote boolean; previous integer;
  feedback jsonb; prompt jsonb;
begin
  if guess is null then
    if not prepare_day(d) then return jsonb_build_object('unavailable',true); end if;
    insert into attempts(owner,day) values(u,d) on conflict do nothing;
  end if;
  perform 1 from challenges where day=d and not cancelled for share;
  if not found then raise exception 'closed'; end if;
  select * into strict attempt from attempts where owner=u and day=d for update;
  if (clock_timestamp() at time zone 'UTC')::date<>d then raise exception 'closed'; end if;
  select coalesce(array_agg(z order by slot),'{}') into used from answers where owner=u and day=d;
  turn:=cardinality(used)+1;
  if guess is not null then
    if guess->>'day' is distinct from d::text or coalesce(guess->>'slot','') !~ '^[1-5]$'
      or coalesce(guess->>'z','') !~ '^[1-9][0-9]{0,2}$' then raise exception 'invalid_turn'; end if;
    choice:=(guess->>'z')::int;
    previous:=(guess->>'slot')::int;
    if previous<turn and choice=used[previous] then
      null; -- Exact retry after an interrupted response returns the committed state.
    elsif previous<>turn or choice>118 or choice=any(used) then
      raise exception 'invalid_turn';
    else
      select * into strict item from items where day=d and slot=turn;
      rank_value:=coalesce((item.tiers->>choice::text)::integer,0);
      select max(value::integer) into best from jsonb_each_text(item.tiers) where key::int<>all(used);
      price:=round(20.0*rank_value/best);
      eligible_vote:=not (select reviewer from profiles where id=u)
        and not exists(select from unnest(used) z where item.tiers ? z::text)
        and not exists(select from answers a join items i using(day,slot)
          where a.owner=u and i.qid=item.qid and a.slot=turn and a.day>=d-90 and a.day<d);
      insert into answers values(u,d,turn,choice,rank_value,price,eligible_vote);
      update attempts set points=points+price,hits=hits+(rank_value>0)::int,
        finished=case when turn=5 then clock_timestamp() end
        where owner=u and day=d returning * into attempt;
      used:=array_append(used,choice);
      turn:=turn+1;
    end if;
  end if;
  select jsonb_build_object('es',body->'es','en',body->'en','hidden',body->'hidden') into prompt
    from items join questions on qid=id where day=d and slot=turn;
  select coalesce(jsonb_agg(jsonb_build_object('slot',a.slot,'z',a.z,'tier',a.tier,'points',a.points,
    'es',body->'es','en',body->'en','why_es',body->'why_es','why_en',body->'why_en',
    'source',body->'source','tiers',i.tiers,
    'basis',case when sample=0 then 'editorial' when sample<200 then 'limited' else 'observed' end)
    order by a.slot),'[]') into feedback
    from answers a join items i using(day,slot) join questions on qid=id
    where a.owner=u and a.day=d;
  return jsonb_build_object('day',d,'points',attempt.points,'hits',attempt.hits,
    'prompt',prompt,'answers',feedback);
end $$;
-- Scoped backup, rankings and incident handling. Never accept a client score.
create function public.atlas(command text, payload jsonb default '{}')
returns jsonb language plpgsql security definer
set search_path = pg_catalog, atlas_private, pg_temp
set timezone = 'UTC' as $$
declare
  u uuid:=auth.uid(); d date:=clock_timestamp()::date; p profiles; g jsonb;
  page jsonb; results jsonb; start_day date; queue jsonb; issues jsonb;
begin
  if u is null or not exists(select from auth.users where id=u and email_confirmed_at is not null) then
    raise exception 'verified_email_required';
  end if;
  if payload ? 'account' and (payload->>'account')::uuid is distinct from u then raise exception 'account_changed'; end if;
  if jsonb_typeof(payload) is distinct from 'object' or octet_length(payload::text)>500000 then
    raise exception 'invalid_payload';
  end if;
  insert into profiles(id) values(u) on conflict(id) do nothing;
  select * into strict p from profiles where id=u;

  if command='sync' then
    if payload ? 'visible' then
      update profiles set visible=(payload->>'visible')::boolean where id=u returning * into p;
    end if;
    if jsonb_array_length(payload->'games')>50 then raise exception 'too_many_games'; end if;
    for g in select * from jsonb_array_elements(payload->'games') loop
      if not coalesce(g->>'mode' in ('daily','free') and g->>'edition'='2.0'
        and jsonb_typeof(g->'finished')='number' and jsonb_typeof(g->'settings')='object'
        and (g->>'round')::int in (3,5,10) and jsonb_array_length(g->'deck')=(g->>'round')::int
        and jsonb_array_length(g->'answers')=(g->>'round')::int,false)
        then raise exception 'invalid_backup'; end if;
      insert into backups values (u,(g->>'finished')::bigint,
        g - array['points','score','xp','hits']) on conflict do nothing;
    end loop;
    select coalesce(jsonb_agg(b.game order by b.finished),'[]') into page from (
      select * from backups where owner=u and finished>coalesce((payload->>'after')::bigint,0)
      order by finished limit 100) b;
    select coalesce(jsonb_agg(jsonb_build_object('day',a.day,'points',a.points,'hits',a.hits,
      'elements',(select coalesce(jsonb_agg(z order by slot),'[]') from answers
        where owner=u and day=a.day and tier>0)) order by a.day desc),'[]') into results
      from attempts a join challenges c using(day)
      where a.owner=u and a.finished is not null and not c.cancelled and c.edition=3;
    return jsonb_build_object('alias',p.alias,'visible',p.visible,'reviewer',p.reviewer,
      'educational',p.educational,'games',page,'results',results,'today',d);
  elsif command='board' then
    start_day:=case payload->>'period' when 'week' then date_trunc('week',d::timestamp)::date
      when 'all' then date '0001-01-01' else d end;
    with totals as (
      select pr.alias, sum(a.points) points,sum(a.hits) hits,count(*) days
      from attempts a join profiles pr on pr.id=a.owner join challenges c using(day)
      where pr.visible and not pr.educational and not pr.reviewer and a.finished is not null and not c.cancelled
      and c.edition=3 and a.day between start_day and d group by pr.alias
    ), ranked as (
      select *,rank() over (order by points desc,hits desc) place from totals
    )
    select coalesce(jsonb_agg(r order by place,alias),'[]') into results
      from (select * from ranked where place<=100 or alias=p.alias order by place,alias) r;
    return results;
  elsif command in ('play','answer') and p.reviewer then return jsonb_build_object('unavailable',true);
  elsif command='play' then return compete(u,d,null);
  elsif command='answer' then return compete(u,d,payload);
  elsif command='report' then
    insert into reports(owner,day,slot,reason)
      values(u,(payload->>'day')::date,(payload->>'slot')::int,payload->>'reason')
      on conflict do nothing;
    return 'true';
  end if;

  if not p.reviewer then raise exception 'reviewer_required'; end if;
  if command='draft' then
    perform validate_question(payload);
    insert into questions(author,body) values(u,payload - 'account');
  elsif command='approve' then
    update questions set state='approved',approved_by=u
      where id=(payload->>'id')::int and author<>u and state='pending';
    if not found then raise exception 'independent_review_required'; end if;
  elsif command='retire' then
    update questions set state='retired' where id=(payload->>'id')::int;
    -- Withdraw the entire open edition to preserve comparable 100-point games.
    update challenges set cancelled=true where day=d and exists
      (select from items where day=d and qid=(payload->>'id')::int);
  elsif command='resolve' then
    update reports set resolved=true where id=(payload->>'id')::bigint;
  elsif command='void' then
    update challenges set cancelled=true where day=(payload->>'day')::date;
  elsif command<>'review' or command is null then raise exception 'unknown_command';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'body',body,'state',state,
    'mine',author=u) order by id desc),'[]') into queue from questions where state<>'retired';
  select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'day',r.day,'slot',r.slot,
    'qid',i.qid,'reason',r.reason) order by r.id),'[]') into issues
    from reports r join items i using(day,slot) where not resolved;
  return jsonb_build_object('questions',queue,'reports',issues);
end $$;

revoke all on all functions in schema atlas_private from public, anon, authenticated;
revoke all on function public.atlas(text,jsonb) from public, anon;
grant execute on function public.atlas(text,jsonb) to authenticated;
reset search_path;
