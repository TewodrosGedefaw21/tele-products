import { query } from './db';

const defaultSettings: Record<string, string> = {
  platform_name: 'Tele Products',
  platform_tagline: 'Connect. Grow. Explore.',
  telegram_admin_username: 'TELE_PRODUCTS_ADMIN',
  signup_bonus_amount: '100.00',
  referral_bonus_amount: '50.00',
  min_withdrawal_amount: '2000.00',
  withdrawal_fee_percent: '2.50',
  withdrawal_processing_time: '1-24 Business Hours',
  simulation_enabled: 'true',
  platform_maintenance_mode: 'false',
};

export async function getPlatformSettings(): Promise<Record<string, string>> {
  try {
    const res = await query('SELECT key, value FROM platform_settings');
    const settings = { ...defaultSettings };
    for (const row of res.rows) {
      settings[row.key] = row.value;
    }
    return settings;
  } catch (error) {
    console.error('Error fetching platform settings:', error);
    return defaultSettings;
  }
}

export async function getSetting(key: string, defaultValue?: string): Promise<string> {
  try {
    const res = await query('SELECT value FROM platform_settings WHERE key = $1', [key]);
    if (res.rows.length > 0) {
      return res.rows[0].value;
    }
    return defaultValue ?? defaultSettings[key] ?? '';
  } catch {
    return defaultValue ?? defaultSettings[key] ?? '';
  }
}

export async function updateSetting(
  key: string,
  value: string,
  adminUserId?: number,
  description?: string
): Promise<void> {
  await query(
    `INSERT INTO platform_settings (key, value, description, updated_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = NOW()`,
    [key, value, description || null]
  );

  if (adminUserId) {
    await query(
      `INSERT INTO admin_actions (admin_user_id, action_type, target_type, target_id, details)
       VALUES ($1, 'SETTINGS_UPDATE', 'SYSTEM', $2, $3)`,
      [adminUserId, key, JSON.stringify({ key, value })]
    );
  }
}

export async function getTelegramSupportUrl(): Promise<string> {
  const username = await getSetting('telegram_admin_username', 'TELE_PRODUCTS_ADMIN');
  const clean = username.replace(/^@/, '');
  return `https://t.me/${clean}`;
}
