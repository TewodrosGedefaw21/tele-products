import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { getSetting } from '@/lib/settings';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 1. Get referral code
    const refCodeRes = await query(
      `SELECT code, uses_count, is_active FROM referral_codes WHERE user_id = $1`,
      [user.id]
    );

    let code = refCodeRes.rows[0]?.code;
    if (!code) {
      code = `TP-${user.username.toUpperCase().slice(0, 8)}-${Math.floor(100 + Math.random() * 900)}`;
      await query(`INSERT INTO referral_codes (user_id, code) VALUES ($1, $2)`, [user.id, code]);
    }

    // 2. Get list of referred users
    const referralsListRes = await query(
      `SELECT rr.id, rr.referral_code_used, rr.status, rr.reward_credited, rr.reward_amount, rr.created_at,
              u.username as referred_username, u.full_name as referred_full_name, u.status as referred_account_status
       FROM referral_relationships rr
       JOIN users u ON u.id = rr.referred_user_id
       WHERE rr.referrer_id = $1
       ORDER BY rr.created_at DESC`,
      [user.id]
    );

    // 3. Calculate statistics
    const list = referralsListRes.rows.map((row) => ({
      id: row.id,
      username: row.referred_username,
      full_name: row.referred_full_name,
      status: row.status,
      account_status: row.referred_account_status,
      reward_credited: row.reward_credited,
      reward_amount: parseFloat(row.reward_amount),
      created_at: row.created_at,
    }));

    const totalReferred = list.length;
    const approvedReferred = list.filter((r) => r.status === 'Approved' || r.status === 'Qualified').length;
    const pendingReferred = list.filter((r) => r.status === 'Registered' || r.status === 'Pending review').length;
    const totalRewardsEarned = list.reduce((acc, curr) => acc + (curr.reward_credited ? curr.reward_amount : 0), 0);

    const referralBonus = await getSetting('referral_bonus_amount', '50.00');
    const signupBonus = await getSetting('signup_bonus_amount', '100.00');

    return NextResponse.json({
      success: true,
      referral_code: code,
      stats: {
        total_referred: totalReferred,
        approved_referred: approvedReferred,
        pending_referred: pendingReferred,
        total_rewards_earned: totalRewardsEarned,
        reward_per_referral: parseFloat(referralBonus),
        signup_reward_for_friend: parseFloat(signupBonus),
      },
      referrals: list,
    });
  } catch (error: any) {
    console.error('Fetch referrals error:', error);
    return NextResponse.json({ error: 'Failed to fetch referral data' }, { status: 500 });
  }
}
