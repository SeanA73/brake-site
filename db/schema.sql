-- Database schema. Safe to run more than once.

create table if not exists products (
  id            serial primary key,
  slug          text unique not null,
  part_number   text unique not null,
  category      text not null check (category in ('pads','discs')),
  line          text not null check (line in ('Standard','Premium Ceramic','Sport')),
  segment       text not null default 'car' check (segment in ('car','suv','lcv')),
  position      text not null check (position in ('Front','Rear')),
  name_en       text not null,
  name_fr       text,
  name_ar       text,
  name_it       text,
  oe_numbers    text[] not null default '{}',
  wva           text,
  cross_refs    jsonb not null default '[]',   -- [{"brand":"Competitor A","num":"A-1001"}]
  specs         jsonb not null default '{}',   -- width_mm, height_mm, diameter_mm, ...
  photos        text[] not null default '{}',
  datasheet_pdf text,
  fitting_pdf   text,
  cert_pdf      text,
  wear_sensor   text,
  fitting_kit   text,
  active        boolean not null default true,
  sort          int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists fitments (
  id          serial primary key,
  product_id  int not null references products(id) on delete cascade,
  make        text not null,
  model       text not null,
  year_from   int not null,
  year_to     int not null,
  engine      text
);
create index if not exists fitments_vehicle on fitments (make, model);
create index if not exists fitments_product on fitments (product_id);

create table if not exists distributors (
  id        serial primary key,
  country   text not null,
  name      text not null,
  city      text not null,
  type      text not null default 'retail' check (type in ('main','retail')),
  phone     text,
  whatsapp  text,
  lat       double precision,
  lng       double precision,
  active    boolean not null default true,
  sort      int not null default 0
);

create table if not exists news (
  id            serial primary key,
  slug          text unique not null,
  tag           text not null default 'new' check (tag in ('new','events','tips')),
  published_at  date not null default current_date,
  title         jsonb not null default '{}',   -- {"en":"...","fr":"...","ar":"..."}
  body          jsonb not null default '{}',
  image         text,
  published     boolean not null default true
);

create table if not exists submissions (
  id          serial primary key,
  kind        text not null check (kind in ('quote','distributor')),
  name        text,
  email       text,
  company     text,
  country     text,
  data        jsonb not null default '{}',
  status      text not null default 'new' check (status in ('new','handled')),
  emailed     boolean not null default false,
  ip          text,
  created_at  timestamptz not null default now()
);

create table if not exists auth_codes (
  code               text primary key,
  part_number        text,
  batch              text,
  verify_count       int not null default 0,
  first_verified_at  timestamptz,
  created_at         timestamptz not null default now()
);

create table if not exists admins (
  id             serial primary key,
  email          text unique not null,
  password_hash  text not null,
  created_at     timestamptz not null default now()
);

-- Single-row table (id is always 1). A null/empty column means "use the .env default".
create table if not exists site_settings (
  id             int primary key default 1 check (id = 1),
  brand          text,
  logo           text,
  accent         text,
  phone          text,
  email          text,
  support_email  text,
  address        text,
  city           text,
  whatsapp       text,
  facebook       text,
  instagram      text,
  linkedin       text,
  stat_parts     text,
  stat_models    text,
  stat_countries text,
  stat_years     text,
  hero_title_en  text,
  hero_title_fr  text,
  hero_title_ar  text,
  hero_title_it  text,
  hero_sub_en    text,
  hero_sub_fr    text,
  hero_sub_ar    text,
  hero_sub_it    text,
  updated_at     timestamptz not null default now()
);

alter table products add column if not exists name_it text;
alter table site_settings add column if not exists hero_title_it text;
alter table site_settings add column if not exists hero_sub_it text;

create table if not exists sessions (
  token_hash  text primary key,
  admin_id    int not null references admins(id) on delete cascade,
  expires_at  timestamptz not null
);
