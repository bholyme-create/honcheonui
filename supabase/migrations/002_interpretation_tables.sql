-- ============================================
-- 해석 테이블 (시스템별 + 통합)
-- ============================================

-- 사주: 십신 해석
create table sipsin_interpretations (
  id uuid primary key default gen_random_uuid(),
  sipsin_id text not null references sipsin(id),
  pillar_position text check (pillar_position in ('year', 'month', 'day', 'hour')),
  text_teaser text,
  text_full text,
  keywords text[]
);

-- 사주: 일간별 성격
create table ilgan_interpretations (
  id uuid primary key default gen_random_uuid(),
  cheongan_id text not null references cheongan(id),
  text_teaser text,
  text_full text,
  keywords text[]
);

-- 사주: 오행 균형 해석
create table oheng_balance_interp (
  id uuid primary key default gen_random_uuid(),
  pattern text not null,
  text_full text not null
);

-- 자미두수: 주성 × 궁 해석 (14 × 12 = 168)
create table ziwei_star_palace_interp (
  id uuid primary key default gen_random_uuid(),
  star_id text not null references ziwei_stars(id),
  palace_id text not null references ziwei_palaces(id),
  text_teaser text,
  text_full text,
  keywords text[],
  unique(star_id, palace_id)
);

-- 자미두수: 사화 효과 해석
create table ziwei_sihwa_interp (
  id uuid primary key default gen_random_uuid(),
  star_id text not null references ziwei_stars(id),
  sihwa_type_id text not null references sihwa_types(id),
  palace_id text not null references ziwei_palaces(id),
  text text not null,
  unique(star_id, sihwa_type_id, palace_id)
);

-- 점성술: 행성 × 별자리 해석 (10 × 12 = 120)
create table astro_planet_sign_interp (
  id uuid primary key default gen_random_uuid(),
  planet_id text not null references astro_planets(id),
  sign_id text not null references astro_signs(id),
  text_teaser text,
  text_full text,
  keywords text[],
  unique(planet_id, sign_id)
);

-- 점성술: 행성 × 하우스 해석 (10 × 12 = 120)
create table astro_planet_house_interp (
  id uuid primary key default gen_random_uuid(),
  planet_id text not null references astro_planets(id),
  house_id int not null references astro_houses(id),
  text_full text,
  unique(planet_id, house_id)
);

-- 점성술: 어센던트 해석
create table astro_ascendant_interp (
  id uuid primary key default gen_random_uuid(),
  sign_id text not null references astro_signs(id),
  text_full text,
  unique(sign_id)
);
