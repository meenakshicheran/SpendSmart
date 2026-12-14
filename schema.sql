-- SpendSmart PostgreSQL Database Schema

BEGIN;

-- Users table
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

-- Transactions table
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    title VARCHAR(150) NOT NULL,
    type VARCHAR(10) NOT NULL
        CHECK (type IN ('Income', 'Expense')),
    category VARCHAR(50) NOT NULL,
    amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
    date TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    FOREIGN KEY (user_id)
        REFERENCES public.users(id)
        ON DELETE CASCADE
);

-- Persistent sessions table
CREATE TABLE IF NOT EXISTS public.sessions (
    sid VARCHAR PRIMARY KEY,
    sess JSON NOT NULL,
    expire TIMESTAMP(6) NOT NULL
);

-- Shared rate limiting table
CREATE TABLE IF NOT EXISTS public.rate_limits (
    key TEXT PRIMARY KEY,
    hits INTEGER NOT NULL DEFAULT 0,
    reset_at TIMESTAMPTZ NOT NULL
);

-- Database indexes
CREATE INDEX IF NOT EXISTS idx_transactions_user
ON public.transactions(user_id);

CREATE INDEX IF NOT EXISTS idx_sessions_expire
ON public.sessions(expire);

CREATE INDEX IF NOT EXISTS idx_rate_limits_expire
ON public.rate_limits(reset_at);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Restrict public access
REVOKE ALL ON TABLE
    public.users,
    public.transactions,
    public.sessions,
    public.rate_limits
FROM anon, authenticated, PUBLIC;

COMMIT;

-- Configure the restricted application role,
-- RLS policies and scheduled cleanup jobs separately.
-- Never store database passwords in this file.