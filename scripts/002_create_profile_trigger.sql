-- 회원가입 시 자동으로 프로필 생성하는 트리거
-- 이 트리거는 auth.users에 새 유저가 생성될 때 실행됨

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    username,
    nickname,
    selected_character,
    verification_status
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', 'user_' || substr(new.id::text, 1, 8)),
    coalesce(new.raw_user_meta_data ->> 'nickname', '캠피'),
    coalesce((new.raw_user_meta_data ->> 'selected_character')::integer, 0),
    coalesce(new.raw_user_meta_data ->> 'verification_status', 'pending')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- 기존 트리거 삭제 후 재생성
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
