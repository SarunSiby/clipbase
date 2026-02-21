/**
 * Calculate earnings based on view count and payout rate per 1K views
 */
export function calculateEarnings(viewCount, payoutRatePer1K) {
    return (viewCount / 1000) * payoutRatePer1K;
}

/**
 * Get total earnings for a clipper across all their clips
 */
export function getClipperEarnings(db, clipperId) {
    const result = db.prepare(`
    SELECT 
      COALESCE(SUM(c.earnings), 0) as totalEarnings,
      COALESCE(SUM(c.view_count), 0) as totalViews,
      COUNT(c.id) as totalClips,
      COUNT(CASE WHEN c.status = 'approved' THEN 1 END) as approvedClips,
      COUNT(CASE WHEN c.status = 'pending' THEN 1 END) as pendingClips
    FROM clips c
    WHERE c.clipper_id = ?
  `).get(clipperId);
    return result;
}

/**
 * Get campaign statistics
 */
export function getCampaignStats(db, campaignId) {
    const result = db.prepare(`
    SELECT 
      COUNT(c.id) as totalClips,
      COALESCE(SUM(c.view_count), 0) as totalViews,
      COALESCE(SUM(c.earnings), 0) as totalSpent,
      COUNT(CASE WHEN c.status = 'approved' THEN 1 END) as approvedClips,
      COUNT(CASE WHEN c.status = 'pending' THEN 1 END) as pendingClips,
      COUNT(CASE WHEN c.status = 'rejected' THEN 1 END) as rejectedClips
    FROM clips c
    WHERE c.campaign_id = ?
  `).get(campaignId);
    return result;
}

/**
 * Get earnings breakdown by campaign for a clipper
 */
export function getEarningsBreakdown(db, clipperId) {
    const rows = db.prepare(`
    SELECT 
      c.id as clipId,
      c.youtube_url,
      c.youtube_video_id,
      c.thumbnail_url,
      c.title as clipTitle,
      c.view_count,
      c.earnings,
      c.status,
      c.submitted_at,
      camp.title as campaignTitle,
      camp.payout_rate,
      camp.id as campaignId
    FROM clips c
    JOIN campaigns camp ON c.campaign_id = camp.id
    WHERE c.clipper_id = ?
    ORDER BY c.submitted_at DESC
  `).all(clipperId);
    return rows;
}
