import pg from 'pg';
import bcrypt from 'bcryptjs';

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres@localhost:5432/tele_products?host=/tmp',
  host: process.env.PGHOST || '/tmp',
  user: process.env.PGUSER || 'postgres',
  database: process.env.PGDATABASE || 'tele_products',
  port: parseInt(process.env.PGPORT || '5432', 10),
});

async function seed() {
  console.log('🌱 Starting Tele Products database seed...');
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Settings
    console.log('Inserting platform settings...');
    const settings = [
      ['platform_name', 'Tele Products', 'Display name of the platform'],
      ['platform_tagline', 'Connect. Grow. Explore.', 'Official platform tagline'],
      ['telegram_admin_username', 'TELE_PRODUCTS_ADMIN', 'Telegram username for customer support and account verification'],
      ['signup_bonus_amount', '100.00', 'Promotional credit granted upon successful user registration (ETB)'],
      ['referral_bonus_amount', '50.00', 'Promotional credit granted to referrer upon new user signup (ETB)'],
      ['min_withdrawal_amount', '2000.00', 'Minimum allowed withdrawal amount in ETB'],
      ['withdrawal_fee_percent', '2.50', 'Applicable administrative fee percentage for withdrawals'],
      ['withdrawal_processing_time', '1-24 Business Hours', 'Estimated withdrawal turnaround time'],
      ['simulation_enabled', 'true', 'Master switch for product daily simulation engine'],
      ['platform_maintenance_mode', 'false', 'Global platform maintenance toggle']
    ];

    for (const [key, val, desc] of settings) {
      await client.query(
        `INSERT INTO platform_settings (key, value, description)
         VALUES ($1, $2, $3)
         ON CONFLICT (key) DO UPDATE SET value = $2, description = $3, updated_at = NOW()`,
        [key, val, desc]
      );
    }

    // 2. Hash passwords
    const adminPasswordHash = await bcrypt.hash('Admin@12345', 10);
    const userPasswordHash = await bcrypt.hash('User@12345', 10);

    // 3. Clear existing user data
    await client.query('DELETE FROM notifications');
    await client.query('DELETE FROM admin_actions');
    await client.query('DELETE FROM admin_users');
    await client.query('DELETE FROM withdrawals');
    await client.query('DELETE FROM simulated_earnings');
    await client.query('DELETE FROM product_purchases');
    await client.query('DELETE FROM products');
    await client.query('DELETE FROM promotional_rewards');
    await client.query('DELETE FROM wallet_transactions');
    await client.query('DELETE FROM wallets');
    await client.query('DELETE FROM referral_relationships');
    await client.query('DELETE FROM referral_codes');
    await client.query('DELETE FROM user_profiles');
    await client.query('DELETE FROM users');

    // 4. Create Admin User
    console.log('Creating demo admin...');
    const adminRes = await client.query(
      `INSERT INTO users (username, email, phone, full_name, password_hash, role, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      ['admin', 'admin@teleproducts.et', '+251911000000', 'Tele Administrator', adminPasswordHash, 'admin', 'FULLY_APPROVED']
    );
    const adminId = adminRes.rows[0].id;

    await client.query(
      `INSERT INTO admin_users (user_id, admin_role, permissions)
       VALUES ($1, $2, $3)`,
      [adminId, 'SUPER_ADMIN', JSON.stringify(['all'])]
    );

    await client.query(
      `INSERT INTO referral_codes (user_id, code) VALUES ($1, $2)`,
      [adminId, 'TP-ADMIN']
    );

    await client.query(
      `INSERT INTO wallets (user_id, promotional_balance, available_balance, product_earnings_balance)
       VALUES ($1, 0, 0, 0)`,
      [adminId]
    );

    // 5. Create Regular Demo Users
    console.log('Creating demo users...');

    // User 1: Abebe (Fully Approved, Active Portfolio, Referrals)
    const abebeRes = await client.query(
      `INSERT INTO users (username, email, phone, full_name, password_hash, role, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      ['abebe', 'abebe@teleproducts.et', '+251911223344', 'Abebe Bikila', userPasswordHash, 'user', 'FULLY_APPROVED']
    );
    const abebeId = abebeRes.rows[0].id;

    await client.query(
      `INSERT INTO referral_codes (user_id, code, uses_count) VALUES ($1, $2, $3)`,
      [abebeId, 'TP-ABEBE', 2]
    );

    const abebeWalletRes = await client.query(
      `INSERT INTO wallets (user_id, promotional_balance, available_balance, product_earnings_balance, active_products_invested)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [abebeId, 200.00, 3750.00, 1420.00, 5500.00]
    );
    const abebeWalletId = abebeWalletRes.rows[0].id;

    // User 2: Almaz (Partially Approved, Referred by Abebe)
    const almazRes = await client.query(
      `INSERT INTO users (username, email, phone, full_name, password_hash, role, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      ['almaz', 'almaz@teleproducts.et', '+251922334455', 'Almaz Ayana', userPasswordHash, 'user', 'PARTIALLY_APPROVED']
    );
    const almazId = almazRes.rows[0].id;

    await client.query(
      `INSERT INTO referral_codes (user_id, code) VALUES ($1, $2)`,
      [almazId, 'TP-ALMAZ']
    );

    const almazWalletRes = await client.query(
      `INSERT INTO wallets (user_id, promotional_balance, available_balance, product_earnings_balance, active_products_invested)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [almazId, 100.00, 0.00, 0.00, 0.00]
    );

    // User 3: Chala (Partially Approved, Referred by Abebe)
    const chalaRes = await client.query(
      `INSERT INTO users (username, email, phone, full_name, password_hash, role, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      ['chala', 'chala@teleproducts.et', '+251933445566', 'Chala Benti', userPasswordHash, 'user', 'PARTIALLY_APPROVED']
    );
    const chalaId = chalaRes.rows[0].id;

    await client.query(
      `INSERT INTO referral_codes (user_id, code) VALUES ($1, $2)`,
      [chalaId, 'TP-CHALA']
    );

    await client.query(
      `INSERT INTO wallets (user_id, promotional_balance, available_balance) VALUES ($1, $2, $3)`,
      [chalaId, 100.00, 0.00]
    );

    // User 4: Tigist (Fully Approved)
    const tigistRes = await client.query(
      `INSERT INTO users (username, email, phone, full_name, password_hash, role, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      ['tigist', 'tigist@teleproducts.et', '+251944556677', 'Tigist Assefa', userPasswordHash, 'user', 'FULLY_APPROVED']
    );
    const tigistId = tigistRes.rows[0].id;

    await client.query(
      `INSERT INTO referral_codes (user_id, code) VALUES ($1, $2)`,
      [tigistId, 'TP-TIGIST']
    );

    await client.query(
      `INSERT INTO wallets (user_id, promotional_balance, available_balance) VALUES ($1, $2, $3)`,
      [tigistId, 100.00, 2500.00]
    );

    // 6. Referral Relationships
    console.log('Inserting referral relationships...');
    await client.query(
      `INSERT INTO referral_relationships (referrer_id, referred_user_id, referral_code_used, status, reward_credited, reward_amount)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [abebeId, almazId, 'TP-ABEBE', 'Approved', true, 50.00]
    );

    await client.query(
      `INSERT INTO referral_relationships (referrer_id, referred_user_id, referral_code_used, status, reward_credited, reward_amount)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [abebeId, chalaId, 'TP-ABEBE', 'Registered', true, 50.00]
    );

    // Record promotional rewards
    await client.query(
      `INSERT INTO promotional_rewards (user_id, reward_type, amount, rules_applied)
       VALUES ($1, 'SIGNUP_BONUS', 100.00, 'Welcome promotional credit on new user onboarding')`,
      [abebeId]
    );
    await client.query(
      `INSERT INTO promotional_rewards (user_id, reward_type, amount, source_user_id, rules_applied)
       VALUES ($1, 'REFERRAL_BONUS', 50.00, $2, 'Referral promotional reward for onboarding almaz')`,
      [abebeId, almazId]
    );
    await client.query(
      `INSERT INTO promotional_rewards (user_id, reward_type, amount, source_user_id, rules_applied)
       VALUES ($1, 'REFERRAL_BONUS', 50.00, $2, 'Referral promotional reward for onboarding chala')`,
      [abebeId, chalaId]
    );
    await client.query(
      `INSERT INTO promotional_rewards (user_id, reward_type, amount, rules_applied)
       VALUES ($1, 'SIGNUP_BONUS', 100.00, 'Welcome promotional credit on new user onboarding')`,
      [almazId]
    );
    await client.query(
      `INSERT INTO promotional_rewards (user_id, reward_type, amount, rules_applied)
       VALUES ($1, 'SIGNUP_BONUS', 100.00, 'Welcome promotional credit on new user onboarding')`,
      [chalaId]
    );

    // 7. Products Catalog
    console.log('Inserting products catalog...');
    const productsData = [
      {
        name: 'Tele Starter Node',
        slug: 'tele-starter-node',
        category: 'Edge Network',
        description: 'Entry-level distributed telecommunications edge node module. Perfect for exploring decentralized micro-node telemetry and simulated daily network reward cycles.',
        price: 500.00,
        duration_days: 15,
        projected_daily_rate: 1.40,
        projected_total_return: 105.00,
        risk_level: 'Conservative',
        badge: 'Beginner',
        features: JSON.stringify(['Low entry threshold', 'Daily simulation updates', 'Full portfolio tracking', 'Instant telemetry access'])
      },
      {
        name: 'Tele Fiber Relay',
        slug: 'tele-fiber-relay',
        category: 'Broadband Infrastructure',
        description: 'Mid-capacity optical fiber distribution relay sponsorship module. Simulates high-throughput suburban broadband routing capacity.',
        price: 1500.00,
        duration_days: 30,
        projected_daily_rate: 1.65,
        projected_total_return: 742.50,
        risk_level: 'Moderate',
        badge: 'Popular',
        features: JSON.stringify(['30-day fixed cycle', 'Projected 1.65% daily rate', 'Automated progress tracking', 'Priority support'])
      },
      {
        name: 'Tele 4G/LTE Tower Hub',
        slug: 'tele-4g-lte-tower-hub',
        category: 'Cellular Grid',
        description: 'Metropolitan cellular relay station capacity allocation. High-efficiency commercial data traffic routing simulation model.',
        price: 5000.00,
        duration_days: 45,
        projected_daily_rate: 1.85,
        projected_total_return: 4162.50,
        risk_level: 'Growth',
        badge: 'Featured',
        features: JSON.stringify(['Enhanced allocation tier', 'Configurable simulation', 'Detailed daily ledger', 'Telecom grid telemetry'])
      },
      {
        name: 'Tele Satellite Micro-Hub',
        slug: 'tele-satellite-micro-hub',
        category: 'Satellite Telecom',
        description: 'Low-Earth orbit downlink ground station node. Models trans-continental low-latency telecommunication packet handling.',
        price: 15000.00,
        duration_days: 60,
        projected_daily_rate: 2.10,
        projected_total_return: 18900.00,
        risk_level: 'Growth',
        badge: 'High Yield',
        features: JSON.stringify(['Advanced aerospace tier', '60-day operational cycle', 'Automated daily compounding log', 'VIP desk support'])
      },
      {
        name: 'Tele Data Center Unit',
        slug: 'tele-data-center-unit',
        category: 'Data Centers',
        description: 'Tier-3 telecommunication server rack allocation unit with high-density routing and cloud peering simulation.',
        price: 50000.00,
        duration_days: 90,
        projected_daily_rate: 2.40,
        projected_total_return: 108000.00,
        risk_level: 'Enterprise',
        badge: 'Enterprise',
        features: JSON.stringify(['Institutional grade capacity', 'Dedicated account supervisor', 'Enterprise portfolio reports', 'Comprehensive audit log'])
      }
    ];

    const productMap = {};
    for (const prod of productsData) {
      const pRes = await client.query(
        `INSERT INTO products (name, slug, category, description, price, duration_days, projected_daily_rate, projected_total_return, risk_level, badge, features)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING id, slug`,
        [prod.name, prod.slug, prod.category, prod.description, prod.price, prod.duration_days, prod.projected_daily_rate, prod.projected_total_return, prod.risk_level, prod.badge, prod.features]
      );
      productMap[pRes.rows[0].slug] = pRes.rows[0].id;
    }

    // 8. Abebe's Purchased Products
    console.log('Inserting Abebe purchases & simulated earnings...');
    // Purchase 1: Starter Node (500 ETB, started 8 days ago)
    const startDate1 = new Date();
    startDate1.setDate(startDate1.getDate() - 8);
    const endDate1 = new Date(startDate1);
    endDate1.setDate(endDate1.getDate() + 15);

    const purchase1Res = await client.query(
      `INSERT INTO product_purchases
        (user_id, product_id, purchase_price, duration_days, start_date, end_date, projected_daily_earnings, projected_total_earnings, actual_recorded_earnings, status, last_earnings_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_DATE)
       RETURNING id`,
      [abebeId, productMap['tele-starter-node'], 500.00, 15, startDate1, endDate1, 7.00, 105.00, 56.00, 'Active']
    );
    const purchase1Id = purchase1Res.rows[0].id;

    // Purchase 2: 4G/LTE Tower Hub (5000 ETB, started 14 days ago)
    const startDate2 = new Date();
    startDate2.setDate(startDate2.getDate() - 14);
    const endDate2 = new Date(startDate2);
    endDate2.setDate(endDate2.getDate() + 45);

    const purchase2Res = await client.query(
      `INSERT INTO product_purchases
        (user_id, product_id, purchase_price, duration_days, start_date, end_date, projected_daily_earnings, projected_total_earnings, actual_recorded_earnings, status, last_earnings_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_DATE)
       RETURNING id`,
      [abebeId, productMap['tele-4g-lte-tower-hub'], 5000.00, 45, startDate2, endDate2, 92.50, 4162.50, 1295.00, 'Active']
    );
    const purchase2Id = purchase2Res.rows[0].id;

    // Insert simulated earnings history for Abebe's purchases
    for (let i = 7; i >= 0; i--) {
      const eDate = new Date();
      eDate.setDate(eDate.getDate() - i);
      const dateStr = eDate.toISOString().split('T')[0];

      await client.query(
        `INSERT INTO simulated_earnings (purchase_id, user_id, earning_date, amount, rate_percentage, notes)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (purchase_id, earning_date) DO NOTHING`,
        [purchase1Id, abebeId, dateStr, 7.00, 1.40, 'Simulated daily cycle payout']
      );
    }

    for (let i = 13; i >= 0; i--) {
      const eDate = new Date();
      eDate.setDate(eDate.getDate() - i);
      const dateStr = eDate.toISOString().split('T')[0];

      await client.query(
        `INSERT INTO simulated_earnings (purchase_id, user_id, earning_date, amount, rate_percentage, notes)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (purchase_id, earning_date) DO NOTHING`,
        [purchase2Id, abebeId, dateStr, 92.50, 1.85, 'Simulated daily cycle payout']
      );
    }

    // 9. Wallet Transactions
    console.log('Inserting wallet transactions...');
    await client.query(
      `INSERT INTO wallet_transactions (wallet_id, user_id, transaction_type, amount, balance_bucket, balance_after, description, reference_id)
       VALUES
       ($1, $2, 'signup_bonus', 100.00, 'promotional', 100.00, 'Promotional signup welcome bonus credited', 'REG-100-AB'),
       ($1, $2, 'referral_bonus', 50.00, 'promotional', 150.00, 'Referral bonus from almaz registration', 'REF-ALMAZ-01'),
       ($1, $2, 'referral_bonus', 50.00, 'promotional', 200.00, 'Referral bonus from chala registration', 'REF-CHALA-02'),
       ($1, $2, 'deposit', 10000.00, 'available', 10000.00, 'Verified initial bank deposit via CBE Birr', 'DEP-CBE-9912'),
       ($1, $2, 'product_purchase', -500.00, 'available', 9500.00, 'Product purchase: Tele Starter Node', 'PURCH-500-NODE'),
       ($1, $2, 'product_purchase', -5000.00, 'available', 4500.00, 'Product purchase: Tele 4G/LTE Tower Hub', 'PURCH-5000-HUB'),
       ($1, $2, 'simulated_earnings', 1420.00, 'earnings', 1420.00, 'Simulated daily earnings credited across active products', 'SIM-EARN-TOTAL')`,
      [abebeWalletId, abebeId]
    );

    // 10. Withdrawals
    console.log('Inserting demo withdrawals...');
    // Abebe has 1 completed withdrawal of 2,500 ETB
    await client.query(
      `INSERT INTO withdrawals (user_id, amount, fee_amount, net_amount, payment_method, account_details, status, admin_notes, processed_at)
       VALUES ($1, 2500.00, 62.50, 2437.50, 'Telebirr', $2, 'Completed', 'Approved & dispatched via Telebirr Merchant API', NOW() - INTERVAL '3 days')`,
      [abebeId, JSON.stringify({ phone: '+251911223344', account_name: 'Abebe Bikila', provider: 'Telebirr' })]
    );

    // Abebe has 1 pending withdrawal of 2,100 ETB
    await client.query(
      `INSERT INTO withdrawals (user_id, amount, fee_amount, net_amount, payment_method, account_details, status, admin_notes)
       VALUES ($1, 2100.00, 52.50, 2047.50, 'CBE Birr', $2, 'Pending', 'Awaiting administrative verification and batch payout')`,
      [abebeId, JSON.stringify({ phone: '+251911223344', account_name: 'Abebe Bikila', provider: 'CBE Birr' })]
    );

    // 11. Notifications
    console.log('Inserting notifications...');
    const notifications = [
      [abebeId, 'Welcome to Tele Products', 'Welcome to Tele Products! Your promotional signup bonus of 100 ETB has been credited to your bonus wallet.', 'signup_bonus', true, '/dashboard'],
      [abebeId, 'Referral Bonus Credited', 'Congratulations! Almaz registered using your referral link. You received 50 ETB promotional bonus.', 'referral_bonus', true, '/referrals'],
      [abebeId, 'Account Fully Approved', 'Your account verification has been completed by our administration team. Real product purchases and withdrawals are now enabled.', 'account_approval', true, '/products'],
      [abebeId, 'Withdrawal Processed', 'Your withdrawal request of 2,500.00 ETB via Telebirr has been processed successfully.', 'withdrawal_status', false, '/wallet'],
      [almazId, 'Welcome to Tele Products', 'Welcome! Your 100 ETB signup bonus is ready. Complete account verification to unlock full trading features.', 'registration', false, '/dashboard']
    ];

    for (const [uid, title, msg, type, read, url] of notifications) {
      await client.query(
        `INSERT INTO notifications (user_id, title, message, type, is_read, link_url)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [uid, title, msg, type, read, url]
      );
    }

    // 12. Admin Action Log
    await client.query(
      `INSERT INTO admin_actions (admin_user_id, action_type, target_type, target_id, details, reason)
       VALUES ($1, 'USER_APPROVAL', 'USER', $2, $3, 'Identity documents and verified phone passed manual compliance')`,
      [adminId, abebeId.toString(), JSON.stringify({ previous_status: 'PARTIALLY_APPROVED', new_status: 'FULLY_APPROVED' })]
    );

    await client.query('COMMIT');
    console.log('✅ Tele Products database seeded successfully!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Error during seeding:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
