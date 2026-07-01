# SpendWise

Smart personal finance tracker — track spending, set budgets, save toward goals, split expenses with friends, and see where your money goes.

Built with Next.js 16 (App Router), Supabase (Postgres + Auth), Tailwind CSS, and Recharts.

## Features

| | |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ### Dashboard<br>Your monthly balance at a glance — income, spending, a progress bar for how much of your income you've spent, your top spending category, and recent activity. |
| ![Add transaction](docs/screenshots/add-transaction.png) | ### Quick add<br>Log an expense or income in seconds from anywhere in the app — numeric keypad, category chips, and an optional note. |
| ![Transactions](docs/screenshots/transactions.png) | ### Transactions<br>Every transaction grouped by day, with month navigation and expense/income filters. In, out, and net totals for the month at the top. |
| ![Budget](docs/screenshots/budget.png) | ### Budgets<br>Set a monthly limit per category and track spend against it, with progress bars that shift from green → amber → over-budget red. |
| ![Goals](docs/screenshots/goals.png) | ### Savings goals<br>Set a target and deadline, then add funds as you save. See total progress across all goals at once. |
| ![Reports](docs/screenshots/reports.png) | ### Reports<br>A plain-language monthly summary, a 6-month income vs. spending chart, and a category breakdown of where your money went. |
| ![Categories](docs/screenshots/categories.png) | ### Categories<br>Built-in categories for common expense and income types, with monthly spend shown per category. |
| ![New category](docs/screenshots/category-add.png) | ### Custom categories<br>Add your own categories with a name, icon, and color to match how you actually spend. |
| ![Split expenses](docs/screenshots/social.png) | ### Split expenses<br>Split a bill with friends, track who owes what, and see all your active splits in one place. |
| ![Settings](docs/screenshots/settings.png) | ### Settings<br>Manage your profile, currency, notifications, and export your transaction history as a CSV. |
| ![Account](docs/screenshots/account.png) | ### Account<br>Edit your profile details and see your membership info. |
| ![Sign in](docs/screenshots/login.png) | ### Sign in<br>Email/password or Google OAuth. |
| ![Sign up](docs/screenshots/signup.png) | ### Sign up<br>Create an account with your name, email, and password. |

## Tech stack

- **Framework:** Next.js 16 (App Router, Turbopack, Server Components)
- **Backend:** Supabase (Postgres, Auth, Row Level Security)
- **Styling:** Tailwind CSS v4
- **UI primitives:** Radix UI (dialog, dropdown, tabs, select, avatar, toast)
- **Charts:** Recharts
- **State:** Zustand (client-only UI state, e.g. the add-transaction sheet)

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

Create a free project at [supabase.com](https://supabase.com), then run the schema migration:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

This creates all tables (`profiles`, `categories`, `transactions`, `budgets`, `goals`, `recurring_bills`, `friends`, `split_expenses`, `split_shares`), enables Row Level Security, and seeds default categories.

### 3. Configure environment variables

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). New accounts can be created from the sign-up page, or via Google OAuth.
