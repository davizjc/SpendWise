-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles (extends auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  currency text not null default 'THB',
  created_at timestamptz not null default now()
);

-- Categories
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  icon text not null default '💰',
  color text not null default '#6366f1',
  type text not null check (type in ('income', 'expense')),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- Transactions
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  category_id uuid references public.categories(id) on delete set null,
  type text not null check (type in ('income', 'expense')),
  amount numeric(14,2) not null check (amount > 0),
  currency text not null default 'THB',
  note text,
  date date not null default current_date,
  created_at timestamptz not null default now()
);

-- Budgets
create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  category_id uuid references public.categories(id) on delete cascade not null,
  month text not null, -- YYYY-MM
  limit_amount numeric(14,2) not null check (limit_amount > 0),
  created_at timestamptz not null default now(),
  unique(user_id, category_id, month)
);

-- Goals
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  target_amount numeric(14,2) not null check (target_amount > 0),
  current_amount numeric(14,2) not null default 0,
  deadline date,
  created_at timestamptz not null default now()
);

-- Recurring bills
create table public.recurring_bills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  amount numeric(14,2) not null check (amount > 0),
  frequency text not null check (frequency in ('weekly', 'monthly', 'yearly')),
  next_due date not null,
  created_at timestamptz not null default now()
);

-- Friends
create table public.friends (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  friend_id uuid references public.profiles(id) on delete cascade not null,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  unique(user_id, friend_id)
);

-- Split expenses
create table public.split_expenses (
  id uuid primary key default gen_random_uuid(),
  created_by uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  total_amount numeric(14,2) not null,
  currency text not null default 'THB',
  created_at timestamptz not null default now()
);

-- Split shares
create table public.split_shares (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid references public.split_expenses(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  amount numeric(14,2) not null,
  paid boolean not null default false,
  created_at timestamptz not null default now()
);

-- RLS
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.goals enable row level security;
alter table public.recurring_bills enable row level security;
alter table public.friends enable row level security;
alter table public.split_expenses enable row level security;
alter table public.split_shares enable row level security;

-- Profiles policies
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Categories policies
create policy "Users can manage own categories" on public.categories for all using (auth.uid() = user_id);
create policy "Users can view default categories" on public.categories for select using (is_default = true);

-- Transactions policies
create policy "Users can manage own transactions" on public.transactions for all using (auth.uid() = user_id);

-- Budgets policies
create policy "Users can manage own budgets" on public.budgets for all using (auth.uid() = user_id);

-- Goals policies
create policy "Users can manage own goals" on public.goals for all using (auth.uid() = user_id);

-- Recurring bills policies
create policy "Users can manage own recurring bills" on public.recurring_bills for all using (auth.uid() = user_id);

-- Friends policies
create policy "Users can manage own friends" on public.friends for all using (auth.uid() = user_id or auth.uid() = friend_id);

-- Split expenses policies
create policy "Users can view splits they are part of" on public.split_expenses for select using (
  auth.uid() = created_by or
  exists (select 1 from public.split_shares where expense_id = id and user_id = auth.uid())
);
create policy "Users can create split expenses" on public.split_expenses for insert with check (auth.uid() = created_by);

-- Split shares policies
create policy "Users can view own split shares" on public.split_shares for select using (auth.uid() = user_id);
create policy "Expense creator can manage shares" on public.split_shares for all using (
  exists (select 1 from public.split_expenses where id = expense_id and created_by = auth.uid())
);

-- Trigger: auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Seed default categories
insert into public.categories (user_id, name, icon, color, type, is_default) values
  (null, 'Salary', '💼', '#10b981', 'income', true),
  (null, 'Freelance', '💻', '#6366f1', 'income', true),
  (null, 'Investment', '📈', '#f59e0b', 'income', true),
  (null, 'Gift', '🎁', '#ec4899', 'income', true),
  (null, 'Food & Drinks', '🍔', '#ef4444', 'expense', true),
  (null, 'Transport', '🚗', '#3b82f6', 'expense', true),
  (null, 'Shopping', '🛍️', '#8b5cf6', 'expense', true),
  (null, 'Housing', '🏠', '#14b8a6', 'expense', true),
  (null, 'Health', '💊', '#f43f5e', 'expense', true),
  (null, 'Entertainment', '🎮', '#f97316', 'expense', true),
  (null, 'Education', '📚', '#0ea5e9', 'expense', true),
  (null, 'Bills & Utilities', '⚡', '#84cc16', 'expense', true),
  (null, 'Travel', '✈️', '#06b6d4', 'expense', true),
  (null, 'Other', '💸', '#6b7280', 'expense', true);
