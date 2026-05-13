-- ============================================
-- 혼천의 통합 운명 분석 플랫폼 - 마스터 테이블
-- ============================================

-- 사주팔자: 천간 (10간)
create table cheongan (
  id text primary key,
  hanja text not null,
  name_ko text not null,
  oheng text not null,
  yin_yang text not null check (yin_yang in ('yang', 'yin'))
);

insert into cheongan (id, hanja, name_ko, oheng, yin_yang) values
  ('gap', '甲', '갑', '木', 'yang'),
  ('eul', '乙', '을', '木', 'yin'),
  ('byeong', '丙', '병', '火', 'yang'),
  ('jeong', '丁', '정', '火', 'yin'),
  ('mu', '戊', '무', '土', 'yang'),
  ('gi', '己', '기', '土', 'yin'),
  ('gyeong', '庚', '경', '金', 'yang'),
  ('sin', '辛', '신', '金', 'yin'),
  ('im', '壬', '임', '水', 'yang'),
  ('gye', '癸', '계', '水', 'yin');

-- 사주팔자: 지지 (12지)
create table jiji (
  id text primary key,
  hanja text not null,
  name_ko text not null,
  oheng text not null,
  zodiac text not null
);

insert into jiji (id, hanja, name_ko, oheng, zodiac) values
  ('ja', '子', '자', '水', '쥐'),
  ('chuk', '丑', '축', '土', '소'),
  ('in', '寅', '인', '木', '호랑이'),
  ('myo', '卯', '묘', '木', '토끼'),
  ('jin', '辰', '진', '土', '용'),
  ('sa', '巳', '사', '火', '뱀'),
  ('o', '午', '오', '火', '말'),
  ('mi', '未', '미', '土', '양'),
  ('sin', '申', '신', '金', '원숭이'),
  ('yu', '酉', '유', '金', '닭'),
  ('sul', '戌', '술', '土', '개'),
  ('hae', '亥', '해', '水', '돼지');

-- 사주팔자: 십신
create table sipsin (
  id text primary key,
  hanja text not null,
  name_ko text not null,
  category text not null
);

insert into sipsin (id, hanja, name_ko, category) values
  ('bigyeon', '比肩', '비견', 'self'),
  ('gyeokjae', '劫財', '겁재', 'self'),
  ('sikshin', '食神', '식신', 'output'),
  ('sanggwan', '傷官', '상관', 'output'),
  ('pyeonjae', '偏財', '편재', 'wealth'),
  ('jeongjae', '正財', '정재', 'wealth'),
  ('pyeongwan', '偏官', '편관', 'authority'),
  ('jeonggwan', '正官', '정관', 'authority'),
  ('pyeonin', '偏印', '편인', 'resource'),
  ('jeongin', '正印', '정인', 'resource');

-- 자미두수: 주성
create table ziwei_stars (
  id text primary key,
  name_ko text not null,
  name_zh text not null,
  category text not null check (category in ('major', 'auxiliary', 'malefic'))
);

insert into ziwei_stars (id, name_ko, name_zh, category) values
  ('ziwei', '자미', '紫微', 'major'),
  ('tianji', '천기', '天機', 'major'),
  ('taiyang', '태양', '太陽', 'major'),
  ('wuqu', '무곡', '武曲', 'major'),
  ('tiantong', '천동', '天同', 'major'),
  ('lianzhen', '염정', '廉貞', 'major'),
  ('tianfu', '천부', '天府', 'major'),
  ('taiyin', '태음', '太陰', 'major'),
  ('tanlang', '탐랑', '貪狼', 'major'),
  ('jumen', '거문', '巨門', 'major'),
  ('tianxiang', '천상', '天相', 'major'),
  ('tianliang', '천량', '天梁', 'major'),
  ('qisha', '칠살', '七殺', 'major'),
  ('pojun', '파군', '破軍', 'major');

-- 자미두수: 12궁
create table ziwei_palaces (
  id text primary key,
  name_ko text not null,
  name_zh text not null,
  display_order int not null
);

insert into ziwei_palaces (id, name_ko, name_zh, display_order) values
  ('life', '명궁', '命宮', 1),
  ('siblings', '형제궁', '兄弟宮', 2),
  ('spouse', '부처궁', '夫妻宮', 3),
  ('children', '자녀궁', '子女宮', 4),
  ('wealth', '재백궁', '財帛宮', 5),
  ('health', '질액궁', '疾厄宮', 6),
  ('travel', '천이궁', '遷移宮', 7),
  ('friends', '교우궁', '交友宮', 8),
  ('career', '관록궁', '官祿宮', 9),
  ('property', '전택궁', '田宅宮', 10),
  ('fortune', '복덕궁', '福德宮', 11),
  ('parents', '부모궁', '父母宮', 12);

-- 자미두수: 사화
create table sihwa_types (
  id text primary key,
  name_ko text not null
);

insert into sihwa_types (id, name_ko) values
  ('lu', '록'),
  ('quan', '권'),
  ('ke', '과'),
  ('ji', '기');

-- 점성술: 행성
create table astro_planets (
  id text primary key,
  name_ko text not null,
  category text not null check (category in ('personal', 'social', 'transpersonal'))
);

insert into astro_planets (id, name_ko, category) values
  ('sun', '태양', 'personal'),
  ('moon', '달', 'personal'),
  ('mercury', '수성', 'personal'),
  ('venus', '금성', 'personal'),
  ('mars', '화성', 'personal'),
  ('jupiter', '목성', 'social'),
  ('saturn', '토성', 'social'),
  ('uranus', '천왕성', 'transpersonal'),
  ('neptune', '해왕성', 'transpersonal'),
  ('pluto', '명왕성', 'transpersonal');

-- 점성술: 별자리 (12궁)
create table astro_signs (
  id text primary key,
  name_ko text not null,
  element text not null check (element in ('fire', 'earth', 'air', 'water')),
  modality text not null check (modality in ('cardinal', 'fixed', 'mutable'))
);

insert into astro_signs (id, name_ko, element, modality) values
  ('aries', '양자리', 'fire', 'cardinal'),
  ('taurus', '황소자리', 'earth', 'fixed'),
  ('gemini', '쌍둥이자리', 'air', 'mutable'),
  ('cancer', '게자리', 'water', 'cardinal'),
  ('leo', '사자자리', 'fire', 'fixed'),
  ('virgo', '처녀자리', 'earth', 'mutable'),
  ('libra', '천칭자리', 'air', 'cardinal'),
  ('scorpio', '전갈자리', 'water', 'fixed'),
  ('sagittarius', '사수자리', 'fire', 'mutable'),
  ('capricorn', '염소자리', 'earth', 'cardinal'),
  ('aquarius', '물병자리', 'air', 'fixed'),
  ('pisces', '물고기자리', 'water', 'mutable');

-- 점성술: 하우스
create table astro_houses (
  id int primary key check (id between 1 and 12),
  name_ko text not null,
  theme text not null
);

insert into astro_houses (id, name_ko, theme) values
  (1, '1하우스', 'self'),
  (2, '2하우스', 'money'),
  (3, '3하우스', 'communication'),
  (4, '4하우스', 'home'),
  (5, '5하우스', 'creativity'),
  (6, '6하우스', 'service'),
  (7, '7하우스', 'partnership'),
  (8, '8하우스', 'transformation'),
  (9, '9하우스', 'philosophy'),
  (10, '10하우스', 'career'),
  (11, '11하우스', 'community'),
  (12, '12하우스', 'spirituality');
