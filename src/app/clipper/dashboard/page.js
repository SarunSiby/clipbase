'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { DollarSign, Eye, Film, TrendingUp, RefreshCw } from 'lucide-react';

export default function ClipperDashboard() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [clips, setClips] = useState([]);
    const [stats, setStats] = useState({ totalEarnings: 0, totalViews: 0, totalClips: 0, approvedClips: 0, pendingClips: 0 });
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);

    useEffect(() => {
        if (!authLoading && (!user || user.role !== 'clipper')) {
            router.push('/login?role=clipper');
            return;
        }
        if (user) fetchData();
    }, [user, authLoading]);

    async function fetchData() {
        try {
            const [payoutsRes, clipsRes] = await Promise.all([
                fetch('/api/payouts'),
                fetch(`/api/clips?clipper_id=${user.id}`),
            ]);
            const payoutsData = await payoutsRes.json();
            const clipsData = await clipsRes.json();

            if (payoutsData.summary) setStats(payoutsData.summary);
            setClips(clipsData.clips || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    async function handleSync() {
        setSyncing(true);
        try {
            await fetch('/api/youtube/sync', { method: 'POST' });
            await fetchData();
        } catch (err) {
            console.error(err);
        } finally {
            setSyncing(false);
        }
    }

    if (authLoading || loading) {
        return <div className="page-wrapper"><div className="loading"><div className="spinner" /></div></div>;
    }

    return (
        <div className="page-wrapper">
            <div className="container" style={{ padding: '32px 24px' }}>
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Clipper Dashboard</h1>
                        <p className="page-subtitle">Welcome back, {user?.name}</p>
                    </div>
                    <div style={{ display: 'flex', gap: 12 }}>
                        <button className="btn btn-secondary" onClick={handleSync} disabled={syncing}>
                            <RefreshCw size={16} /> {syncing ? 'Syncing...' : 'Sync Views'}
                        </button>
                        <Link href="/clipper/campaigns" className="btn btn-primary">
                            <Film size={16} /> Browse Campaigns
                        </Link>
                    </div>
                </div>

                {/* Stats */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(0, 214, 143, 0.2)', color: 'var(--green)' }}><DollarSign size={20} /></div>
                        <div className="stat-value" style={{ color: 'var(--green)' }}>${stats.totalEarnings.toFixed(2)}</div>
                        <div className="stat-label">Total Earnings</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon"><Eye size={20} /></div>
                        <div className="stat-value">{stats.totalViews.toLocaleString()}</div>
                        <div className="stat-label">Total Views</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon"><Film size={20} /></div>
                        <div className="stat-value">{stats.totalClips}</div>
                        <div className="stat-label">Total Clips</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon"><TrendingUp size={20} /></div>
                        <div className="stat-value">{stats.approvedClips}</div>
                        <div className="stat-label">Approved</div>
                    </div>
                </div>

                {/* Recent clips */}
                <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Your Submissions</h2>

                {clips.length === 0 ? (
                    <div className="empty-state card">
                        <div className="empty-state-icon">✂️</div>
                        <h3 className="empty-state-title">No clips submitted yet</h3>
                        <p className="empty-state-text">Browse campaigns and start submitting clips to earn!</p>
                        <Link href="/clipper/campaigns" className="btn btn-primary">
                            Browse Campaigns
                        </Link>
                    </div>
                ) : (
                    clips.map((clip) => (
                        <div key={clip.id} className="clip-item fade-in">
                            <a href={clip.youtube_url} target="_blank" rel="noopener noreferrer">
                                <img
                                    src={clip.thumbnail_url || `https://img.youtube.com/vi/${clip.youtube_video_id}/mqdefault.jpg`}
                                    alt="Clip"
                                    className="clip-thumb"
                                />
                            </a>
                            <div className="clip-info">
                                <div className="clip-title">{clip.campaign_title}</div>
                                <div className="clip-meta">
                                    <span>👁 {clip.view_count.toLocaleString()} views</span>
                                    <span>💰 ${clip.earnings?.toFixed(2) || '0.00'}</span>
                                    <span style={{ color: 'var(--text-muted)' }}>@ ${clip.payout_rate}/1K</span>
                                    <span className={`badge badge-${clip.status}`}>{clip.status}</span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
