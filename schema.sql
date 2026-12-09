-- Tele Products Relational Database Schema
-- Connect. Grow. Explore.

-- Drop existing tables if re-initializing cleanly
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS admin_actions CASCADE;
DROP TABLE IF EXISTS admin_users CASCADE;
DROP TABLE IF EXISTS withdrawals CASCADE;
DROP TABLE IF EXISTS simulated_earnings CASCADE;
DROP TABLE IF EXISTS product_purchases CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS promotional_rewards CASCADE;
DROP TABLE IF EXISTS wallet_transactions CASCADE;
DROP TABLE IF EXISTS wallets CASCADE;
DROP TABLE IF EXISTS referral_relationships CASCADE;
DROP TABLE IF EXISTS referral_codes CASCADE;
DROP TABLE IF EXISTS user_profiles CASCADE;
DROP TABLE IF EXISTS platform_settings CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(30) UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    status VARCHAR(30) DEFAULT 'PARTIALLY_APPROVED' CHECK (status IN ('PARTIALLY_APPROVED', 'FULLY_APPROVED', 'SUSPENDED')),
    suspension_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User Profiles
CREATE TABLE user_profiles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    telegram_username VARCHAR(100),
    avatar_url VARCHAR(255),
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Referral Codes table
CREATE TABLE referral_codes (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    code VARCHAR(30) UNIQUE NOT NULL,
    uses_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Referral Relationships
CREATE TABLE referral_relationships (
    id SERIAL PRIMARY KEY,
    referrer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    referred_user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    referral_code_used VARCHAR(30) NOT NULL,
    status VARCHAR(30) DEFAULT 'Registered' CHECK (status IN ('Registered', 'Pending review', 'Approved', 'Qualified')),
    reward_credited BOOLEAN DEFAULT FALSE,
    reward_amount NUMERIC(14, 2) DEFAULT 50.00,
    fraud_flags JSONB DEFAULT '{}'::jsonb,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Wallets
CREATE TABLE wallets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    promotional_balance NUMERIC(14, 2) DEFAULT 0.00 CHECK (promotional_balance >= 0),
    available_balance NUMERIC(14, 2) DEFAULT 0.00 CHECK (available_balance >= 0),
    product_earnings_balance NUMERIC(14, 2) DEFAULT 0.00 CHECK (product_earnings_balance >= 0),
    active_products_invested NUMERIC(14, 2) DEFAULT 0.00 CHECK (active_products_invested >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Wallet Transactions
CREATE TABLE wallet_transactions (
    id SERIAL PRIMARY KEY,
    wallet_id INTEGER REFERENCES wallets(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    transaction_type VARCHAR(40) NOT NULL CHECK (transaction_type IN (
        'signup_bonus',
        'referral_bonus',
        'product_purchase',
        'simulated_earnings',
        'deposit',
        'withdrawal',
        'adjustment',
        'refund'
    )),
    amount NUMERIC(14, 2) NOT NULL,
    balance_bucket VARCHAR(30) NOT NULL CHECK (balance_bucket IN ('promotional', 'available', 'earnings')),
    balance_after NUMERIC(14, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'failed', 'reversed')),
    reference_id VARCHAR(100),
    description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Promotional Rewards
CREATE TABLE promotional_rewards (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    reward_type VARCHAR(40) NOT NULL CHECK (reward_type IN ('SIGNUP_BONUS', 'REFERRAL_BONUS', 'PROMO_ADJUSTMENT')),
    amount NUMERIC(14, 2) NOT NULL,
    source_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    rules_applied TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Products Catalog
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) UNIQUE NOT NULL,
    category VARCHAR(60) NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC(14, 2) NOT NULL CHECK (price > 0),
    duration_days INTEGER NOT NULL CHECK (duration_days > 0),
    projected_daily_rate NUMERIC(5, 2) NOT NULL CHECK (projected_daily_rate >= 0),
    projected_total_return NUMERIC(14, 2) NOT NULL,
    risk_level VARCHAR(30) DEFAULT 'Moderate',
    features JSONB DEFAULT '[]'::jsonb,
    image_url VARCHAR(255),
    badge VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    is_paused BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Product Purchases (User Portfolio)
CREATE TABLE product_purchases (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE RESTRICT,
    purchase_price NUMERIC(14, 2) NOT NULL,
    duration_days INTEGER NOT NULL,
    start_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    projected_daily_earnings NUMERIC(14, 2) NOT NULL,
    projected_total_earnings NUMERIC(14, 2) NOT NULL,
    actual_recorded_earnings NUMERIC(14, 2) DEFAULT 0.00,
    status VARCHAR(30) DEFAULT 'Active' CHECK (status IN ('Active', 'Completed', 'Cancelled')),
    last_earnings_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Simulated Earnings log
CREATE TABLE simulated_earnings (
    id SERIAL PRIMARY KEY,
    purchase_id INTEGER REFERENCES product_purchases(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    earning_date DATE NOT NULL,
    amount NUMERIC(14, 2) NOT NULL,
    rate_percentage NUMERIC(5, 2) NOT NULL,
    status VARCHAR(30) DEFAULT 'Recorded' CHECK (status IN ('Recorded', 'Processed')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_purchase_earning_per_day UNIQUE (purchase_id, earning_date)
);

-- Withdrawals
CREATE TABLE withdrawals (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    amount NUMERIC(14, 2) NOT NULL CHECK (amount >= 2000),
    fee_amount NUMERIC(14, 2) DEFAULT 0.00,
    net_amount NUMERIC(14, 2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    account_details JSONB NOT NULL,
    status VARCHAR(30) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Processing', 'Completed', 'Rejected')),
    admin_notes TEXT,
    rejection_reason TEXT,
    processed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Admin Users
CREATE TABLE admin_users (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    admin_role VARCHAR(40) DEFAULT 'SUPER_ADMIN' CHECK (admin_role IN ('SUPER_ADMIN', 'FINANCE_ADMIN', 'SUPPORT_ADMIN')),
    permissions JSONB DEFAULT '["all"]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Admin Audit Actions
CREATE TABLE admin_actions (
    id SERIAL PRIMARY KEY,
    admin_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    action_type VARCHAR(60) NOT NULL,
    target_type VARCHAR(40) NOT NULL,
    target_id VARCHAR(50),
    details JSONB DEFAULT '{}'::jsonb,
    reason TEXT,
    ip_address VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Notifications
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    link_url VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Platform Settings
CREATE TABLE platform_settings (
    id SERIAL PRIMARY KEY,
    key VARCHAR(60) UNIQUE NOT NULL,
    value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_ref_codes_code ON referral_codes(code);
CREATE INDEX idx_ref_rel_referrer ON referral_relationships(referrer_id);
CREATE INDEX idx_ref_rel_referred ON referral_relationships(referred_user_id);
CREATE INDEX idx_wallet_tx_user ON wallet_transactions(user_id);
CREATE INDEX idx_wallet_tx_wallet ON wallet_transactions(wallet_id);
CREATE INDEX idx_wallet_tx_created ON wallet_transactions(created_at DESC);
CREATE INDEX idx_purchases_user ON product_purchases(user_id);
CREATE INDEX idx_purchases_status ON product_purchases(status);
CREATE INDEX idx_earnings_purchase ON simulated_earnings(purchase_id);
CREATE INDEX idx_earnings_date ON simulated_earnings(earning_date);
CREATE INDEX idx_withdrawals_user ON withdrawals(user_id);
CREATE INDEX idx_withdrawals_status ON withdrawals(status);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
