import { query } from './db';

export async function createNotification(
  userId: number,
  title: string,
  message: string,
  type: string,
  linkUrl?: string
) {
  try {
    await query(
      `INSERT INTO notifications (user_id, title, message, type, link_url)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, title, message, type, linkUrl || null]
    );
  } catch (error) {
    console.error('Failed to create notification:', error);
  }
}
