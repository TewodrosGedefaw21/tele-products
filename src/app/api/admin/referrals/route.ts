import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getClient, query } from '@/lib/db';
import { creditReferralBonusOnApproval } from '@/lib/referrals';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    let sql = `
      SELECT rr.id, rr.referrer_id, rr.referred_user_id, rr.referral_code_used,
             rr.status, rr.reward_credited, rr.reward_amount, rr.fraud_flags, rr.notes, rr.created_at,
             ref.username as referrer_username, ref.full_name as referrer_name,
             usr.username as referred_username, usr.full_name as referred_name, usr.status as referred_account_status
      FROM referral_relationships rr
      JOIN users ref ON ref.id = rr.referrer_id
      JOIN users usr ON usr.id = rr.referred_user_id
    `;
    const params: any[] = [];

    if (status && status !== 'all') {
      params.push(status);
      sql += ` WHERE rr.status = $1`;
    }

    sql += ` ORDER BY rr.created_at DESC LIMIT 100`;

    const res = await query(sql, params);

    return NextResponse.json({
      success: true,
      referrals: res.rows.map((r) => ({
        ...r,
        reward_amount: parseFloat(r.reward_amount),
      })),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Unauthorized' }, { status: 403 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const { relationship_id, status, notes } = await req.json();

    if (!relationship_id || !status) {
      return NextResponse.json({ error: 'Relationship ID and status are required' }, { status: 400 });
    }

    const client = await getClient();
    try {
      await client.query('BEGIN');

      const relRes = await client.query(
        `SELECT rr.referred_user_id, u.username
         FROM referral_relationships rr
         JOIN users u ON u.id = rr.referred_user_id
         WHERE rr.id = $1`,
        [relationship_id]
      );

      if (relRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'Referral relationship not found' }, { status: 404 });
      }

      if (status === 'Approved' || status === 'Qualified') {
        await creditReferralBonusOnApproval(client, relRes.rows[0].referred_user_id, relRes.rows[0].username);
      }

      await client.query(
        `UPDATE referral_relationships
         SET status = $1, notes = COALESCE($2, notes), updated_at = NOW()
         WHERE id = $3`,
        [status, notes || null, relationship_id]
      );

      await client.query(
        `INSERT INTO admin_actions (admin_user_id, action_type, target_type, target_id, details)
         VALUES ($1, 'REFERRAL_STATUS_CHANGE', 'REFERRAL', $2, $3)`,
        [admin.id, relationship_id.toString(), JSON.stringify({ status, notes })]
      );

      await client.query('COMMIT');
      return NextResponse.json({ success: true, message: 'Referral status updated' });
    } catch (txErr) {
      await client.query('ROLLBACK');
      throw txErr;
    } finally {
      client.release();
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update referral' }, { status: 500 });
  }
}
