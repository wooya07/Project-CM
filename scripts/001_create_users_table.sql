-- Campy 유저 프로필 테이블
-- auth.users와 연결되는 public.profiles 테이블 생성

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  nickname text not null,
  selected_character integer default 0,
  student_id_image_url text,
  verification_status text default 'pending' check (verification_status in ('pending', 'verified', 'rejected', 'skipped')),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- 인덱스 생성
create index if not exists profiles_username_idx on public.profiles(username);
create index if not exists profiles_verification_status_idx on public.profiles(verification_status);

-- RLS 활성화
alter table public.profiles enable row level security;

-- RLS 정책: 본인 프로필 조회
create policy "profiles_select_own" on public.profiles 
  for select using (auth.uid() = id);

-- RLS 정책: 본인 프로필 생성
create policy "profiles_insert_own" on public.profiles 
  for insert with check (auth.uid() = id);

-- RLS 정책: 본인 프로필 수정
create policy "profiles_update_own" on public.profiles 
  for update using (auth.uid() = id);

-- RLS 정책: 본인 프로필 삭제
create policy "profiles_delete_own" on public.profiles 
  for delete using (auth.uid() = id);

-- updated_at 자동 업데이트 함수
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- updated_at 트리거
drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.handle_updated_at();
