import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getVideoStats } from '@/lib/youtube';
import { calculateEarnings } from '@/lib/payouts';

// POST - Sync view counts from YouTube for all approved clips
export async function POST() {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const db = getDb();

        // Get all approved clips that need syncing
        const clips = db.prepare(`
      SELECT cl.*, camp.payout_rate, camp.id as camp_id, camp.budget_remaining
      FROM clips cl
      JOIN campaigns camp ON cl.campaign_id = camp.id
      WHERE cl.status = 'approved'
    `).all();

        if (clips.length === 0) {
            return NextResponse.json({ message: 'No clips to sync', synced: 0 });
        }

        // Get unique video IDs
        const videoIds = [...new Set(clips.map(c => c.youtube_video_id))];

        // Fetch stats from YouTube API
        const stats = await getVideoStats(videoIds);
        const statsMap = new Map(stats.map(s => [s.id, s]));

        let syncedCount = 0;

        const updateClip = db.prepare(`
      UPDATE clips SET view_count = ?, previous_view_count = ?, earnings = ?, last_synced_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

        const updateBudget = db.prepare(`
      UPDATE campaigns SET budget_remaining = MAX(0, budget_remaining - ?) WHERE id = ?
    `);

        const syncTransaction = db.transaction(() => {
            for (const clip of clips) {
                const stat = statsMap.get(clip.youtube_video_id);
                if (stat) {
                    const newViewCount = stat.viewCount;
                    const newEarnings = calculateEarnings(newViewCount, clip.payout_rate);
                    const earningsDiff = newEarnings - clip.earnings;

                    updateClip.run(newViewCount, clip.view_count, newEarnings, clip.id);

                    if (earningsDiff > 0) {
                        updateBudget.run(earningsDiff, clip.camp_id);
                    }

                    syncedCount++;
                }
            }
        });

        syncTransaction();

        return NextResponse.json({
            message: `Synced ${syncedCount} clips`,
            synced: syncedCount,
            total: clips.length
        });
    } catch (error) {
        console.error('YouTube sync error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
