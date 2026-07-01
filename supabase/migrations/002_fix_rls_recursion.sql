-- Fix: infinite recursion between split_expenses and split_shares RLS policies.
-- split_expenses' select policy queried split_shares, whose "manage" policy
-- queried split_expenses back, which Postgres detects as recursion (42P17)
-- the moment a user has any split expense. security definer functions bypass
-- RLS internally, breaking the cycle.

create or replace function public.is_split_participant(p_expense_id uuid, p_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.split_shares
    where expense_id = p_expense_id and user_id = p_user_id
  );
$$;

create or replace function public.is_split_creator(p_expense_id uuid, p_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.split_expenses
    where id = p_expense_id and created_by = p_user_id
  );
$$;

drop policy if exists "Users can view splits they are part of" on public.split_expenses;
create policy "Users can view splits they are part of" on public.split_expenses for select using (
  auth.uid() = created_by or public.is_split_participant(id, auth.uid())
);

drop policy if exists "Expense creator can manage shares" on public.split_shares;
create policy "Expense creator can manage shares" on public.split_shares for all using (
  public.is_split_creator(expense_id, auth.uid())
);

-- Fix: profiles RLS only allowed viewing your own row, so joins to a friend's
-- or split-participant's profile silently returned null (RLS filters the row
-- out rather than erroring), leaving the UI with generic "Friend"/"?" placeholders.

create or replace function public.shares_split_with(p_user_a uuid, p_user_b uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.split_expenses se
    where (se.created_by = p_user_a or exists (
             select 1 from public.split_shares where expense_id = se.id and user_id = p_user_a
           ))
      and (se.created_by = p_user_b or exists (
             select 1 from public.split_shares where expense_id = se.id and user_id = p_user_b
           ))
  );
$$;

create policy "Users can view connected profiles" on public.profiles for select using (
  exists (
    select 1 from public.friends
    where status = 'accepted'
      and ((user_id = auth.uid() and friend_id = profiles.id)
        or (friend_id = auth.uid() and user_id = profiles.id))
  )
  or public.shares_split_with(auth.uid(), profiles.id)
);
