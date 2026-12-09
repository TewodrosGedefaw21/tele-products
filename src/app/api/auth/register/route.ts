import { NextRequest, NextResponse } from 'next/server';
import { getClient, query } from '@/lib/db';
import { hashPassword, generateToken, COOKIE_NAME } from '@/lib/auth';
import { getSetting } from '@/lib/settings';
import { createNotification } from '@/lib/notifications';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { full_name, username, email_or_phone, password, confirm_password, referral_code, terms_accepted } = body;

    // 1. Validation
    if (!terms_accepted) {
      return NextResponse.json({ error: 'You must accept the terms of service and risk disclosure.' }, { status: 400 });
    }

    if (!full_name || full_name.trim().length < 2) {
      return NextResponse.json({ error: 'Full name must be at least 2 characters long.' }, { status: 400 });
    }

    if (!username || !/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
      return NextResponse.json({
        error: 'Username must be 3-30 characters long and contain only letters, numbers, and underscores.',
      }, { status: 400 });
    }

    if (!email_or_phone || email_or_phone.trim().length < 5) {
      return NextResponse.json({ error: 'Valid email or phone number is required.' }, { status: 400 });
    }

    if (!password || password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters long.' }, { status: 400 });
    }

    if (password !== confirm_password) {
      return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 });
    }

    const isEmail = email_or_phone.includes('@');
    const email = isEmail ? email_or_phone.trim().toLowerCase() : null;
    const phone = !isEmail ? email_or_phone.trim() : null;

    // Check username duplication
    const existingUser = await query(
      'SELECT id FROM users WHERE username = $1 OR (email IS NOT NULL AND email = $2) OR (phone IS NOT NULL AND phone = $3)',
      [username.toLowerCase(), email, phone]
    );

    if (existingUser.rows.length > 0) {
      return NextResponse.json({ error: 'An account with that username, email, or phone number already exists.' }, { status: 400 });
    }

    // Server-side referral code validation
    let referrerUser: any = null;
    let cleanRefCode = referral_code ? referral_code.trim().toUpperCase() : null;

    if (cleanRefCode) {
      const refRes = await query(
        `SELECT rc.code, rc.user_id, u.username, u.status
         FROM referral_codes rc
         JOIN users u ON u.id = rc.user_id
         WHERE rc.code = $1 AND rc.is_active = TRUE`,
        [cleanRefCode]
      );

      if (refRes.rows.length > 0) {
        referrerUser = refRes.rows[0];
        // Self referral check
        if (referrerUser.username.toLowerCase() === username.toLowerCase()) {
          referrerUser = null;
          cleanRefCode = null;
        }
      } else {
        // Referral code entered but does NOT exist — return a clear error
        return NextResponse.json(
          { error: `Referral code "${cleanRefCode}" does not exist. Please check the code and try again, or leave the field empty.` },
          { status: 400 }
        );
      }
    }

    const signupBonusAmount = parseFloat(await getSetting('signup_bonus_amount', '100.00'));
    const referralBonusAmount = parseFloat(await getSetting('referral_bonus_amount', '50.00'));

    const passwordHash = await hashPassword(password);
    const client = await getClient();

    try {
      await client.query('BEGIN');

      // 1. Insert user with status PARTIALLY_APPROVED
      const userRes = await client.query(
        `INSERT INTO users (username, email, phone, full_name, password_hash, role, status)
         VALUES ($1, $2, $3, $4, $5, 'user', 'PARTIALLY_APPROVED')
         RETURNING id, username, email, phone, full_name, role, status`,
        [username.toLowerCase(), email, phone, full_name.trim(), passwordHash]
      );
      const newUser = userRes.rows[0];

      // 2. Insert profile
      await client.query(
        `INSERT INTO user_profiles (user_id) VALUES ($1)`,
        [newUser.id]
      );

      // 3. Assign unique referral code
      const cleanPrefix = username.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      let generatedRefCode = `TP-${cleanPrefix}-${Math.floor(100 + Math.random() * 900)}`;
      let attempts = 0;
      while (attempts < 5) {
        const existingCode = await client.query('SELECT id FROM referral_codes WHERE code = $1', [generatedRefCode]);
        if (existingCode.rows.length === 0) break;
        generatedRefCode = `TP-${cleanPrefix}-${Math.floor(1000 + Math.random() * 9000)}`;
        attempts++;
      }
      await client.query(
        `INSERT INTO referral_codes (user_id, code) VALUES ($1, $2)`,
        [newUser.id, generatedRefCode]
      );

      // 4. Create user wallet with promotional signup bonus
      const walletRes = await client.query(
        `INSERT INTO wallets (user_id, promotional_balance, available_balance, product_earnings_balance, active_products_invested)
         VALUES ($1, $2, 0.00, 0.00, 0.00)
         RETURNING id`,
        [newUser.id, signupBonusAmount]
      );
      const newWalletId = walletRes.rows[0].id;

      // 5. Record promotional reward
      await client.query(
        `INSERT INTO promotional_rewards (user_id, reward_type, amount, rules_applied)
         VALUES ($1, 'SIGNUP_BONUS', $2, 'Standard new account promotional welcome credit')`,
        [newUser.id, signupBonusAmount]
      );

      // 6. Record wallet transaction for signup bonus
      await client.query(
        `INSERT INTO wallet_transactions (wallet_id, user_id, transaction_type, amount, balance_bucket, balance_after, status, reference_id, description)
         VALUES ($1, $2, 'signup_bonus', $3, 'promotional', $3, 'completed', $4, 'Promotional signup welcome bonus credited to bonus wallet')`,
        [newWalletId, newUser.id, signupBonusAmount, `PROMO-SIGNUP-${newUser.id}`]
      );

      // 7. If valid referrer exists, record pending referral relationship (bonus credited upon approval)
      if (referrerUser && cleanRefCode) {
        await client.query(
          `INSERT INTO referral_relationships
           (referrer_id, referred_user_id, referral_code_used, status, reward_credited, reward_amount)
           VALUES ($1, $2, $3, 'Pending review', FALSE, $4)`,
          [referrerUser.user_id, newUser.id, cleanRefCode, referralBonusAmount]
        );

        // Update referrer code usage
        await client.query(
          `UPDATE referral_codes SET uses_count = uses_count + 1 WHERE code = $1`,
          [cleanRefCode]
        );

        // Send notification to referrer that bonus is pending approval
        await client.query(
          `INSERT INTO notifications (user_id, title, message, type, link_url)
           VALUES ($1, 'New Referral Registered', $2, 'referral_bonus', '/referrals')`,
          [
            referrerUser.user_id,
            `@${newUser.username} registered with your referral code. Your ${referralBonusAmount} ETB referral bonus will become active in your available balance once their account is approved.`,
          ]
        );
      }

      // Welcome notification for new user
      await client.query(
        `INSERT INTO notifications (user_id, title, message, type, link_url)
         VALUES ($1, 'Welcome to Tele Products!', $2, 'registration', '/dashboard')`,
        [newUser.id, `Welcome! Your ${signupBonusAmount} ETB signup promotional bonus is credited. Contact admin via Telegram to complete verification.`]
      );

      await client.query('COMMIT');

      // Create JWT & Set Cookie
      const token = generateToken({
        ...newUser,
        referral_code: generatedRefCode,
      });

      const response = NextResponse.json({
        success: true,
        message: 'Account created successfully! Welcome to Tele Products.',
        user: {
          id: newUser.id,
          username: newUser.username,
          full_name: newUser.full_name,
          email: newUser.email,
          role: newUser.role,
          status: newUser.status,
          referral_code: generatedRefCode,
        },
      });

      response.cookies.set({
        name: COOKIE_NAME,
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });

      return response;
    } catch (txErr) {
      await client.query('ROLLBACK');
      throw txErr;
    } finally {
      client.release();
    }
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: error.message || 'Internal registration error' }, { status: 500 });
  }
}
