-- ============================================
-- 통합 해석 + 사용자 + 결제
-- ============================================

-- 통합 키워드 정규화
create table unified_keywords (
  id text primary key,
  name_ko text not null,
  category text not null check (category in ('personality', 'relationship', 'career', 'wealth', 'health'))
);

-- 시스템별 해석 → 통합 키워드 매핑
create table interp_keyword_mapping (
  id uuid primary key default gen_random_uuid(),
  system text not null check (system in ('saju', 'ziwei', 'astro')),
  source_table text not null,
  source_id uuid not null,
  unified_keyword_id text not null references unified_keywords(id),
  strength int not null default 1 check (strength between 1 and 5)
);

-- 3시스템 일치 패턴
create table convergence_patterns (
  id uuid primary key default gen_random_uuid(),
  pattern_name text not null,
  required_keywords text[] not null,
  min_systems int not null default 2,
  text_full text not null,
  is_premium boolean not null default true
);

-- 충돌 패턴
create table conflict_patterns (
  id uuid primary key default gen_random_uuid(),
  description text not null,
  resolution_text text not null
);

-- 사용자 프로필
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;
create policy "Users can read own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

-- 차트 (3시스템 통합 저장)
create table charts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  birth_date date not null,
  birth_time time,
  birth_place text,
  birth_lat float,
  birth_lon float,
  gender text check (gender in ('M', 'F')),
  calendar_type text not null default 'solar' check (calendar_type in ('solar', 'lunar')),
  is_leap_month boolean not null default false,
  saju_data jsonb,
  ziwei_data jsonb,
  astro_data jsonb,
  unified_keywords jsonb,
  created_at timestamptz not null default now()
);

alter table charts enable row level security;
create policy "Users can read own charts" on charts for select using (auth.uid() = user_id);
create policy "Anyone can insert charts" on charts for insert with check (true);

-- 상품
create table products (
  id text primary key,
  name text not null,
  description text,
  price_krw int not null,
  scope text not null check (scope in ('single_system', 'unified', 'compatibility', 'yearly')),
  features text[]
);

insert into products (id, name, description, price_krw, scope, features) values
  ('saju_basic', '사주팔자 풀이', '사주팔자 + 십신 + 오행 + 대운 해석', 4900, 'single_system', '{"사주 8자 분석","십신 해석","오행 균형","대운 흐름"}'),
  ('ziwei_basic', '자미두수 명반 풀이', '12궁 해석 + 사화 분석', 4900, 'single_system', '{"12궁 배치 해석","14주성 분석","사화 효과","운세 흐름"}'),
  ('astro_basic', '출생차트 풀이', '행성 × 별자리 + 하우스 해석', 4900, 'single_system', '{"행성 별자리 해석","하우스 분석","어스펙트","어센던트"}'),
  ('unified_premium', '혼천의 통합 리포트', '3시스템 교차 검증 + 일치/충돌 해석', 19900, 'unified', '{"3시스템 통합 분석","교차 검증","일치 패턴","충돌 해석","성격/관계/커리어/재물/건강"}'),
  ('compat_unified', '궁합 통합 리포트', '2인 3시스템 비교 분석', 29900, 'compatibility', '{"양 사람 3시스템 비교","궁합 일치도","관계 패턴","주의점"}'),
  ('yearly_2026', '2026 운세 리포트', '대운·세운 + 트랜짓 분석', 9900, 'yearly', '{"대운 흐름","세운 분석","트랜짓 예측","월별 가이드"}');

-- 주문
create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  chart_id uuid not null references charts(id),
  product_id text not null references products(id),
  amount_krw int not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  toss_payment_key text,
  toss_order_id text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

alter table orders enable row level security;
create policy "Users can read own orders" on orders for select using (auth.uid() = user_id);
create policy "Users can insert own orders" on orders for insert with check (auth.uid() = user_id);

-- 잠금해제
create table unlocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  chart_id uuid not null references charts(id),
  product_id text not null references products(id),
  order_id uuid not null references orders(id),
  unlocked_at timestamptz not null default now(),
  unique(user_id, chart_id, product_id)
);

alter table unlocks enable row level security;
create policy "Users can read own unlocks" on unlocks for select using (auth.uid() = user_id);
create policy "Service role inserts unlocks" on unlocks for insert with check (true);
