-- 0001: tables and row level security

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_am text,
  phone text,
  address text,
  logo_path text,
  created_at timestamptz not null default now()
);

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  company_id uuid not null references public.companies (id),
  full_name text not null,
  created_at timestamptz not null default now()
);

-- The shop of the logged-in user. security definer so policies can read public.users.
create function public.current_company_id()
returns uuid
language sql stable security definer set search_path = ''
as $$ select company_id from public.users where id = (select auth.uid()) $$;

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null default public.current_company_id() references public.companies (id),
  name text not null,
  phone text not null,
  address text,
  id_file_path text,
  is_owner boolean not null default false,
  created_at timestamptz not null default now(),
  unique (company_id, phone),
  unique (id, company_id)
);
create unique index one_owner_per_company on public.customers (company_id) where is_owner;

create table public.items (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null default public.current_company_id() references public.companies (id),
  code text not null,
  name_am text not null,
  name_en text,
  category text not null default 'other' check (category in ('chairs','tables','curtains','other')),
  quantity integer not null check (quantity >= 0),
  daily_price numeric(12,2) not null check (daily_price >= 0),
  photo_path text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (company_id, code),
  unique (id, company_id)
);

create table public.rentals (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null default public.current_company_id() references public.companies (id),
  customer_id uuid not null,
  pickup_date date not null,
  return_date date not null,
  status text not null default 'active' check (status in ('active','returned','cancelled')),
  discount numeric(12,2) not null default 0 check (discount >= 0),
  extra_charge numeric(12,2) not null default 0 check (extra_charge >= 0),
  note text,
  created_at timestamptz not null default now(),
  check (return_date >= pickup_date),
  unique (id, company_id),
  -- the customer must belong to the same shop
  foreign key (customer_id, company_id) references public.customers (id, company_id)
);

create table public.rental_items (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null default public.current_company_id() references public.companies (id),
  rental_id uuid not null,
  item_id uuid not null,
  quantity integer not null check (quantity > 0),
  daily_price numeric(12,2) not null check (daily_price >= 0),
  returned_qty integer not null default 0 check (returned_qty >= 0),
  damaged_qty integer not null default 0 check (damaged_qty >= 0),
  check (returned_qty + damaged_qty <= quantity),
  unique (rental_id, item_id),
  foreign key (rental_id, company_id) references public.rentals (id, company_id),
  foreign key (item_id, company_id) references public.items (id, company_id)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null default public.current_company_id() references public.companies (id),
  rental_id uuid not null,
  amount numeric(12,2) not null check (amount > 0),
  method text not null check (method in ('cash','transfer','card')),
  paid_at timestamptz not null default now(),
  foreign key (rental_id, company_id) references public.rentals (id, company_id)
);

create index on public.rentals (company_id, status, pickup_date);
create index on public.rentals (customer_id);
create index on public.rental_items (item_id);
create index on public.payments (rental_id);

-- Row level security: a user only sees their own shop
alter table public.companies    enable row level security;
alter table public.users        enable row level security;
alter table public.customers    enable row level security;
alter table public.items        enable row level security;
alter table public.rentals      enable row level security;
alter table public.rental_items enable row level security;
alter table public.payments     enable row level security;

create policy own_company_read on public.companies for select to authenticated
  using (id = public.current_company_id());
create policy own_company_update on public.companies for update to authenticated
  using (id = public.current_company_id()) with check (id = public.current_company_id());
create policy own_user_read on public.users for select to authenticated
  using (id = (select auth.uid()));

do $$
declare t text;
begin
  foreach t in array array['customers','items','rentals','rental_items','payments'] loop
    execute format(
      'create policy own_company on public.%I for all to authenticated
         using (company_id = public.current_company_id())
         with check (company_id = public.current_company_id())', t);
  end loop;
end $$;

-- Table permissions. Nothing for visitors who are not logged in.
revoke all on public.companies, public.users, public.customers, public.items,
  public.rentals, public.rental_items, public.payments from anon, authenticated;
grant select, update on public.companies to authenticated;
grant select on public.users to authenticated;
-- no delete: items are hidden, rentals are cancelled
grant select, insert, update on public.customers, public.items,
  public.rentals, public.payments to authenticated;
grant select, insert, update, delete on public.rental_items to authenticated;
