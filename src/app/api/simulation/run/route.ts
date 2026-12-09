import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { runDailyEarningsSimulation } from '@/lib/earnings';
import { query } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Allow admins, or demo trigger
    const body = await req.json().catch(() => ({}));
    const dateOverride = body.date || undefined;

    const result = await runDailyEarningsSimulation(dateOverride);

    // Audit log if admin
    if (user.role === 'admin') {
      await query(
        `INSERT INTO admin_actions (admin_user_id, action_type, target_type, details)
         VALUES ($1, 'SIMULATION_RUN', 'SYSTEM', $2)`,
        [user.id, JSON.stringify(result)]
      );
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Simulation execution error:', error);
    return NextResponse.json({ error: 'Failed to run simulation engine' }, { status: 500 });
  }
}
