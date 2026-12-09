import { PoolClient } from 'pg';
import { getClient } from './db';
import { getSetting } from './settings';
import { createNotification } from './notifications';

export interface SimulationResult {
  success: boolean;
  message: string;
  processedCount: number;
  totalSimulatedAmount: number;
  completedPurchasesCount: number;
  errors: string[];
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Shared helper that credits one 24-hour cycle (daily earning + daily capital credit)
 * for a product purchase into the user's wallet.
 */
async function creditSingleCycleForPurchase(
  client: PoolClient,
  purchase: any,
  cycleDate: string,
  dayIndex: number
): Promise<{ credited: boolean; dailyEarning: number; totalPayout: number; completed: boolean }> {
  const rate = parseFloat(purchase.projected_daily_rate);
  const price = parseFloat(purchase.purchase_price);
  const durationDays = Math.max(1, parseInt(purchase.duration_days, 10));

  const dailyEarning = parseFloat(((price * rate) / 100).toFixed(2));
  const baseDailyCredit = parseFloat((price / durationDays).toFixed(2));
  const dailyCredit =
    dayIndex >= durationDays
      ? parseFloat(Math.max(0, price - baseDailyCredit * (durationDays - 1)).toFixed(2))
      : baseDailyCredit;

  const totalPayout = parseFloat((dailyEarning + dailyCredit).toFixed(2));

  // Guard against duplicate credits on the same earning_date
  const insertRes = await client.query(
    `INSERT INTO simulated_earnings (purchase_id, user_id, earning_date, amount, rate_percentage, status, notes)
     VALUES ($1, $2, $3, $4, $5, 'Recorded', $6)
     ON CONFLICT (purchase_id, earning_date) DO NOTHING
     RETURNING id`,
    [
      purchase.id,
      purchase.user_id,
      cycleDate,
      dailyEarning,
      rate,
      `Day ${dayIndex}/${durationDays}: +${dailyEarning} ETB earning + +${dailyCredit} ETB credit/day for ${purchase.product_name}`,
    ]
  );

  if (insertRes.rows.length === 0) {
    return { credited: false, dailyEarning: 0, totalPayout: 0, completed: false };
  }

  const newTotalEarnings = parseFloat((parseFloat(purchase.actual_recorded_earnings) + dailyEarning).toFixed(2));
  const isCompleted = dayIndex >= durationDays || new Date() >= new Date(purchase.end_date);

  await client.query(
    `UPDATE product_purchases
     SET actual_recorded_earnings = $1,
         last_earnings_date = $2,
         status = CASE WHEN $3 = TRUE THEN 'Completed' ELSE status END,
         updated_at = NOW()
     WHERE id = $4`,
    [newTotalEarnings, cycleDate, isCompleted, purchase.id]
  );

  // Credit daily earning + daily capital credit to available_balance so it is functional,
  // and track cumulative daily earning in product_earnings_balance
  const walletUpdateRes = await client.query(
    `UPDATE wallets
     SET product_earnings_balance = product_earnings_balance + $1,
         available_balance = available_balance + $2,
         active_products_invested = CASE WHEN $3 = TRUE THEN GREATEST(0, active_products_invested - $4) ELSE active_products_invested END,
         updated_at = NOW()
     WHERE id = $5
     RETURNING available_balance`,
    [dailyEarning, totalPayout, isCompleted, price, purchase.wallet_id]
  );

  const newAvailableBalance = parseFloat(walletUpdateRes.rows[0].available_balance);

  // Record wallet transaction
  await client.query(
    `INSERT INTO wallet_transactions
     (wallet_id, user_id, transaction_type, amount, balance_bucket, balance_after, status, reference_id, description)
     VALUES ($1, $2, 'simulated_earnings', $3, 'available', $4, 'completed', $5, $6)`,
    [
      purchase.wallet_id,
      purchase.user_id,
      totalPayout,
      newAvailableBalance,
      `PAYOUT-${purchase.id}-D${dayIndex}-${cycleDate}`,
      `Day ${dayIndex}/${durationDays} (${purchase.product_name}): +${dailyEarning.toFixed(2)} ETB earning + +${dailyCredit.toFixed(2)} ETB capital credit`,
    ]
  );

  // Update in-memory running total in case multiple days are caught up in one loop
  purchase.actual_recorded_earnings = newTotalEarnings;

  if (isCompleted) {
    await createNotification(
      purchase.user_id,
      'Product Cycle Completed',
      `Your ${purchase.product_name} (${durationDays} days) has completed! Total earnings: +${newTotalEarnings.toFixed(2)} ETB plus full ${price.toLocaleString()} ETB capital credit returned.`,
      'earnings_simulation',
      '/my-products'
    );
  }

  return { credited: true, dailyEarning, totalPayout, completed: isCompleted };
}

/**
 * Automatically settles any 24-hour product earning cycles due for a specific user.
 * Called on dashboard, portfolio, and wallet reads so earnings arrive every 24h automatically.
 */
export async function syncUserProductEarnings(userId: number): Promise<void> {
  const simulationEnabled = (await getSetting('simulation_enabled', 'true')) === 'true';
  if (!simulationEnabled) return;

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const purchasesRes = await client.query(
      `SELECT pp.id, pp.user_id, pp.product_id, pp.purchase_price, pp.duration_days,
              pp.start_date, pp.end_date, pp.projected_daily_earnings, pp.actual_recorded_earnings,
              pp.status, pp.last_earnings_date,
              p.name as product_name, p.projected_daily_rate, p.is_paused,
              w.id as wallet_id
       FROM product_purchases pp
       JOIN products p ON p.id = pp.product_id
       JOIN wallets w ON w.user_id = pp.user_id
       WHERE pp.user_id = $1 AND pp.status = 'Active' AND p.is_paused = FALSE
       FOR UPDATE OF pp`,
      [userId]
    );

    const nowMs = Date.now();

    for (const purchase of purchasesRes.rows) {
      const startMs = new Date(purchase.start_date).getTime();
      const durationDays = Math.max(1, parseInt(purchase.duration_days, 10));
      const cyclesElapsed = Math.min(durationDays, Math.floor(Math.max(0, nowMs - startMs) / MS_PER_DAY));

      if (cyclesElapsed <= 0) continue;

      const countRes = await client.query(
        `SELECT COUNT(*)::int as cnt FROM simulated_earnings WHERE purchase_id = $1`,
        [purchase.id]
      );
      const creditedCount = countRes.rows[0]?.cnt || 0;

      if (cyclesElapsed <= creditedCount) continue;

      for (let dayIndex = creditedCount + 1; dayIndex <= cyclesElapsed; dayIndex++) {
        const cycleDate = new Date(startMs + dayIndex * MS_PER_DAY).toISOString().split('T')[0];
        await creditSingleCycleForPurchase(client, purchase, cycleDate, dayIndex);
      }
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error syncing 24h product earnings:', err);
  } finally {
    client.release();
  }
}

/**
 * Admin / scheduled batch simulation engine for all active purchases on a target date.
 */
export async function runDailyEarningsSimulation(overrideDate?: string): Promise<SimulationResult> {
  const simulationEnabled = (await getSetting('simulation_enabled', 'true')) === 'true';
  if (!simulationEnabled) {
    return {
      success: false,
      message: 'Simulation engine is currently paused in platform settings.',
      processedCount: 0,
      totalSimulatedAmount: 0,
      completedPurchasesCount: 0,
      errors: ['Simulation paused'],
    };
  }

  const client = await getClient();
  const errors: string[] = [];
  let processedCount = 0;
  let totalSimulatedAmount = 0;
  let completedPurchasesCount = 0;

  try {
    await client.query('BEGIN');

    const purchasesRes = await client.query(
      `SELECT pp.id, pp.user_id, pp.product_id, pp.purchase_price, pp.duration_days,
              pp.start_date, pp.end_date, pp.projected_daily_earnings, pp.actual_recorded_earnings,
              pp.status, pp.last_earnings_date,
              p.name as product_name, p.projected_daily_rate, p.is_paused,
              w.id as wallet_id
       FROM product_purchases pp
       JOIN products p ON p.id = pp.product_id
       JOIN wallets w ON w.user_id = pp.user_id
       WHERE pp.status = 'Active' AND p.is_paused = FALSE
       FOR UPDATE OF pp`
    );

    const targetDate = overrideDate || new Date().toISOString().split('T')[0];

    for (const purchase of purchasesRes.rows) {
      try {
        const existingEarning = await client.query(
          `SELECT id FROM simulated_earnings WHERE purchase_id = $1 AND earning_date = $2`,
          [purchase.id, targetDate]
        );

        if (existingEarning.rows.length > 0) {
          continue;
        }

        const countRes = await client.query(
          `SELECT COUNT(*)::int as cnt FROM simulated_earnings WHERE purchase_id = $1`,
          [purchase.id]
        );
        const dayIndex = (countRes.rows[0]?.cnt || 0) + 1;

        const res = await creditSingleCycleForPurchase(client, purchase, targetDate, dayIndex);
        if (res.credited) {
          processedCount++;
          totalSimulatedAmount += res.totalPayout;
          if (res.completed) completedPurchasesCount++;
        }
      } catch (itemErr: any) {
        errors.push(`Purchase #${purchase.id}: ${itemErr.message}`);
      }
    }

    await client.query('COMMIT');

    return {
      success: true,
      message: `Successfully processed ${processedCount} simulated product updates for ${targetDate}.`,
      processedCount,
      totalSimulatedAmount: parseFloat(totalSimulatedAmount.toFixed(2)),
      completedPurchasesCount,
      errors,
    };
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Error during daily simulation run:', error);
    return {
      success: false,
      message: `Simulation error: ${error.message}`,
      processedCount: 0,
      totalSimulatedAmount: 0,
      completedPurchasesCount: 0,
      errors: [error.message],
    };
  } finally {
    client.release();
  }
}
