
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const SUPABASE_URL = 'https://zvphmbgpnnfmlfyhmcvg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_g6KEOlUq27RAe10ubZzI0A_NrHmOaRH';

/**
 * [필독] Supabase SQL Editor에서 실행해야 할 코드:
 * 
 * -- 테이블 생성
 * create table if not exists public.todos (
 *   id uuid default gen_random_uuid() primary key,
 *   title text not null,
 *   description text,
 *   is_completed boolean default false,
 *   priority text default 'Medium',
 *   category text default 'General',
 *   created_at timestamptz default now()
 * );
 * 
 * -- 보안 설정 (RLS 활성화)
 * alter table public.todos enable row level security;
 * 
 * -- 공용 접근 정책 생성 (누구나 모든 작업 가능)
 * create policy "Public Access" on public.todos for all using (true) with check (true);
 * 
 * -- 실시간 업데이트 활성화
 * alter publication supabase_realtime add table todos;
 */

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
