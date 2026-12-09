import { PoolClient } from 'pg';
import { getSetting } from './settings';

/**
 * Credits a pending referral bonus to the referrer's available (functional) balance
 * once the referred user is approved. Idempotent via FOR UPDATE + reward_credited = FALSE.
 */
export async function creditReferralBonusOnApproval(
  client: PoolClient,
  referredUserId: number,
  referredUsername: string
): Promise<{ credited: boolean; amount: number; referrerId?: number }> {
  const relRes = await client.query(
    `SELECT id, referrer_id, reward_credited, reward_amount
     FROM referral_relationships
     WHERE referred_user_id = $1 AND reward_credited = FALSE
     FOR UPDATE`,
    [referredUserId]
  );

  if (relRes.rows.length === 0) {
    return { credited: false, amount: 0 };
  }

  const rel = relRes.rows[0];
  const configuredBonus = parseFloat(await getSetting('referral_bonus_amount', '50.00'));
  const bonusAmount = parseFloat(rel.reward_amount) > 0 ? parseFloat(rel.reward_amount) : configuredBonus;

  // Lock and credit referrer's available_balance so the bonus is immediately functional
  const walletRes = await client.query(
    `SELECT id, available_balance FROM wallets WHERE user_id = $1 FOR UPDATE`,
    [rel.referrer_id]
  );

  if (walletRes.rows.length === 0) {
    return { credited: false, amount: 0 };
  }

  const wallet = walletRes.rows[0];
  const newAvailable = parseFloat((parseFloat(wallet.available_balance) + bonusAmount).toFixed(2));

  await client.query(
    `UPDATE wallets
     SET available_balance = $1, updated_at = NOW()
     WHERE id = $2`,
    [newAvailable, wallet.id]
  );

  // Mark referral relationship as Approved and credited
  await client.query(
    `UPDATE referral_relationships
     SET status = 'Approved', reward_credited = TRUE, reward_amount = $1, updated_at = NOW()
     WHERE id = $2`,
    [bonusAmount, rel.id]
  );

  // Record in promotional_rewards ledger
  await client.query(
    `INSERT INTO promotional_rewards (user_id, reward_type, amount, source_user_id, rules_applied)
     VALUES ($1, 'REFERRAL_BONUS', $2, $3, $4)`,
    [rel.referrer_id, bonusAmount, referredUserId, `Referral bonus activated upon approval of @${referredUsername}`]
  );

  // Record wallet transaction under 'available' bucket so it is functional
  await client.query(
    `INSERT INTO wallet_transactions
     (wallet_id, user_id, transaction_type, amount, balance_bucket, balance_after, status, reference_id, description)
     VALUES ($1, $2, 'referral_bonus', $3, 'available', $4, 'completed', $5, $6)`,
    [
      wallet.id,
      rel.referrer_id,
      bonusAmount,
      newAvailable,
      `REF-BONUS-${referredUserId}`,
      `Referral bonus (+${bonusAmount} ETB) credited & activated upon approval of @${referredUsername}`,
    ]
  );

  // Notify referrer
  await client.query(
    `INSERT INTO notifications (user_id, title, message, type, link_url)
     VALUES ($1, 'Referral Bonus Activated!', $2, 'referral_bonus', '/wallet')`,
    [
      rel.referrer_id,
      `@${referredUsername} has been approved! Your ${bonusAmount} ETB referral bonus has been added to your functional available balance.`,
    ]
  );

  return { credited: true, amount: bonusAmount, referrerId: rel.referrer_id };
}
