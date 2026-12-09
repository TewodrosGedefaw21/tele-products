import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getClient } from '@/lib/db';
import { createNotification } from '@/lib/notifications';
import { getSetting } from '@/lib/settings';

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'You must be logged in to purchase products.' }, { status: 401 });
    }

    // 1. Backend verification: Account Approval Status
    if (user.status !== 'FULLY_APPROVED') {
      const telegramAdmin = await getSetting('telegram_admin_username', 'TELE_PRODUCTS_ADMIN');
      return NextResponse.json(
        {
          error:
            'Your account is partially approved. To complete account verification and gain access to the platform\'s product purchasing features, contact our administration team.',
          code: 'ACCOUNT_NOT_FULLY_APPROVED',
          telegram_url: `https://t.me/${telegramAdmin.replace(/^@/, '')}`,
        },
        { status: 403 }
      );
    }

    const { product_id } = await req.json();
    if (!product_id) {
      return NextResponse.json({ error: 'Product ID is required.' }, { status: 400 });
    }

    const client = await getClient();

    try {
      await client.query('BEGIN');

      // 2. Fetch and lock product details
      const productRes = await client.query(
        `SELECT id, name, price, duration_days, projected_daily_rate, projected_total_return, is_active, is_paused
         FROM products
         WHERE id = $1 FOR SHARE`,
        [product_id]
      );

      if (productRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
      }

      const product = productRes.rows[0];
      if (!product.is_active || product.is_paused) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'This product is currently paused or inactive.' }, { status: 400 });
      }

      const price = parseFloat(product.price);
      const durationDays = parseInt(product.duration_days, 10);
      const dailyRate = parseFloat(product.projected_daily_rate);
      const projectedDailyEarnings = parseFloat(((price * dailyRate) / 100).toFixed(2));
      const projectedTotalEarnings = parseFloat(product.projected_total_return);

      // 3. Fetch and lock user wallet to verify sufficient available balance
      const walletRes = await client.query(
        `SELECT id, available_balance, promotional_balance, active_products_invested
         FROM wallets
         WHERE user_id = $1 FOR UPDATE`,
        [user.id]
      );

      if (walletRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'User wallet not found.' }, { status: 500 });
      }

      const wallet = walletRes.rows[0];
      const availableBalance = parseFloat(wallet.available_balance);

      // Rule: Never allow purchase if available balance is insufficient
      if (availableBalance < price) {
        await client.query('ROLLBACK');
        return NextResponse.json(
          {
            error: `Insufficient available balance. Required: ${price.toLocaleString()} ETB, Available: ${availableBalance.toLocaleString()} ETB.`,
            code: 'INSUFFICIENT_BALANCE',
            required: price,
            available: availableBalance,
          },
          { status: 400 }
        );
      }

      // 4. Calculate start and end dates
      const startDate = new Date();
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + durationDays);

      // 5. Insert product purchase into user portfolio
      const purchaseRes = await client.query(
        `INSERT INTO product_purchases
         (user_id, product_id, purchase_price, duration_days, start_date, end_date, projected_daily_earnings, projected_total_earnings, actual_recorded_earnings, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0.00, 'Active')
         RETURNING id`,
        [user.id, product.id, price, durationDays, startDate, endDate, projectedDailyEarnings, projectedTotalEarnings]
      );
      const purchaseId = purchaseRes.rows[0].id;

      // 6. Update user's wallet
      const newAvailableBalance = parseFloat((availableBalance - price).toFixed(2));
      await client.query(
        `UPDATE wallets
         SET available_balance = $1,
             active_products_invested = active_products_invested + $2,
             updated_at = NOW()
         WHERE id = $3`,
        [newAvailableBalance, price, wallet.id]
      );

      // 7. Record wallet transaction
      const referenceId = `PURCH-${purchaseId}-${Date.now().toString().slice(-6)}`;
      await client.query(
        `INSERT INTO wallet_transactions
         (wallet_id, user_id, transaction_type, amount, balance_bucket, balance_after, status, reference_id, description)
         VALUES ($1, $2, 'product_purchase', $3, 'available', $4, 'completed', $5, $6)`,
        [
          wallet.id,
          user.id,
          -price,
          newAvailableBalance,
          referenceId,
          `Product purchase: ${product.name} (${durationDays} days duration)`,
        ]
      );

      // 8. Create user notification
      await client.query(
        `INSERT INTO notifications (user_id, title, message, type, link_url)
         VALUES ($1, 'Product Activated Successfully', $2, 'product_purchase', '/my-products')`,
        [
          user.id,
          `Your ${product.name} node (${price} ETB) has been allocated. Simulated daily tracking will update your portfolio.`,
        ]
      );

      await client.query('COMMIT');

      return NextResponse.json({
        success: true,
        message: `Successfully purchased ${product.name}!`,
        purchase_id: purchaseId,
        new_balance: newAvailableBalance,
      });
    } catch (txErr) {
      await client.query('ROLLBACK');
      throw txErr;
    } finally {
      client.release();
    }
  } catch (error: any) {
    console.error('Purchase product error:', error);
    return NextResponse.json({ error: error.message || 'Failed to complete product purchase' }, { status: 500 });
  }
}
