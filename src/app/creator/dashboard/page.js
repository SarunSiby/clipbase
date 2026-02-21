'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BarChart3, Eye, DollarSign, Film, Plus, ExternalLink, Users } from 'lucide-react';

export default function CreatorDashboard() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ totalCampaigns: 0, totalClips: 0, totalViews: 0, totalSpent: 0 });

    useEffect(() => {
        if (!authLoading && (!user || user.role !== 'creator')) {
            router.push('/login?role=creator');
            return;
        }
        if (user) fetchCampaigns();
    }, [user, authLoading]);

    async function fetchCampaigns() {
        try {
            const res = await fetch(`/api/campaigns?creator_id=${user.id}&status=active`);
            const data = await res.json();
            const activeCampaigns = data.campaigns || [];

            // Also fetch paused/completed
            const res2 = await fetch(`/api/campaigns?creator_id=${user.id}&status=paused`);
            const data2 = await res2.json();
            const res3 = await fetch(`/api/campaigns?creator_id=${user.id}&status=completed`);
            const data3 = await res3.json();

            const allCampaigns = [...activeCampaigns, ...(data2.campaigns || []), ...(data3.campaigns || [])];
            setCampaigns(allCampaigns);

            const totalClips = allCampaigns.reduce((sum, c) => sum + (c.clip_count || 0), 0);
            const totalViews = allCampaigns.reduce((sum, c) => sum + (c.total_views || 0), 0);
            const totalSpent = allCampaigns.reduce((sum, c) => sum + (c.budget - c.budget_remaining), 0);

            setStats({
                totalCampaigns: allCampaigns.length,
                totalClips,
                totalViews,
                totalSpent,
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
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
                        <h1 className="page-title">Creator Dashboard</h1>
                        <p className="page-subtitle">Welcome back, {user?.name}</p>
                    </div>
                    <Link href="/creator/campaigns/new" className="btn btn-primary">
                        <Plus size={16} /> New Campaign
                    </Link>
                </div>

                {/* Stats */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon"><Film size={20} /></div>
                        <div className="stat-value">{stats.totalCampaigns}</div>
                        <div className="stat-label">Campaigns</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon"><Users size={20} /></div>
                        <div className="stat-value">{stats.totalClips}</div>
                        <div className="stat-label">Submissions</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon"><Eye size={20} /></div>
                        <div className="stat-value">{stats.totalViews.toLocaleString()}</div>
                        <div className="stat-label">Total Views</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon"><DollarSign size={20} /></div>
                        <div className="stat-value">${stats.totalSpent.toFixed(2)}</div>
                        <div className="stat-label">Total Spent</div>
                    </div>
                </div>

                {/* Campaigns */}
                <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Your Campaigns</h2>

                {campaigns.length === 0 ? (
                    <div className="empty-state card">
                        <div className="empty-state-icon">🎬</div>
                        <h3 className="empty-state-title">No campaigns yet</h3>
                        <p className="empty-state-text">Create your first campaign to start getting clips from the community.</p>
                        <Link href="/creator/campaigns/new" className="btn btn-primary">
                            Create Campaign
                        </Link>
                    </div>
                ) : (
                    <div className="campaign-grid">
                        {campaigns.map((campaign) => (
                            <Link
                                key={campaign.id}
                                href={`/creator/campaigns/${campaign.id}`}
                                className="campaign-card"
                            >
                                {campaign.thumbnail_url ? (
                                    <img
                                        src={campaign.thumbnail_url}
                                        alt={campaign.title}
                                        className="campaign-card-thumb"
                                    />
                                ) : (
                                    <div className="campaign-card-thumb" style={{ background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Film size={32} style={{ color: 'var(--text-muted)' }} />
                                    </div>
                                )}
                                <div className="campaign-card-body">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                                        <span className={`badge badge-${campaign.status}`}>{campaign.status}</span>
                                        <span className="campaign-card-rate">
                                            <DollarSign size={14} />${campaign.payout_rate}/1K
                                        </span>
                                    </div>
                                    <h3 className="campaign-card-title">{campaign.title}</h3>
                                    <div style={{ marginTop: 8 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>
                                            <span>Budget: ${campaign.budget_remaining.toFixed(0)} / ${campaign.budget.toFixed(0)}</span>
                                            <span>{Math.round((campaign.budget_remaining / campaign.budget) * 100)}%</span>
                                        </div>
                                        <div className="progress-bar">
                                            <div className="progress-bar-fill" style={{ width: `${(campaign.budget_remaining / campaign.budget) * 100}%` }} />
                                        </div>
                                    </div>
                                    <div className="campaign-card-meta">
                                        <div className="campaign-card-stats">
                                            <span>📎 {campaign.clip_count} clips</span>
                                            <span>👁 {(campaign.total_views || 0).toLocaleString()} views</span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
