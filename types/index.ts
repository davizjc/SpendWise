export type TransactionType = "income" | "expense"

export interface Category {
  id: string
  user_id: string
  name: string
  icon: string
  color: string
  type: TransactionType
  is_default: boolean
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  category_id: string
  type: TransactionType
  amount: number
  currency: string
  note: string | null
  date: string
  created_at: string
  category?: Category
}

export interface Budget {
  id: string
  user_id: string
  category_id: string
  month: string // YYYY-MM
  limit_amount: number
  created_at: string
  category?: Category
  spent?: number
}

export interface Goal {
  id: string
  user_id: string
  name: string
  target_amount: number
  current_amount: number
  deadline: string | null
  created_at: string
}

export interface RecurringBill {
  id: string
  user_id: string
  category_id: string
  name: string
  amount: number
  frequency: "weekly" | "monthly" | "yearly"
  next_due: string
  created_at: string
  category?: Category
}

export interface Friend {
  id: string
  user_id: string
  friend_id: string
  status: "pending" | "accepted"
  created_at: string
  friend?: Profile
}

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  currency: string
  created_at: string
}

export interface SplitExpense {
  id: string
  created_by: string
  title: string
  total_amount: number
  currency: string
  created_at: string
  splits?: SplitShare[]
}

export interface SplitShare {
  id: string
  expense_id: string
  user_id: string
  amount: number
  paid: boolean
  profile?: Profile
}
