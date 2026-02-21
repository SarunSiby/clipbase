'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { DollarSign, Eye, Film, Users } from 'lucide-react';

export default function BrowseCampaignsPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && (!user || user.role !== 'clipper')) {
            router.push('/login?role=clipper');
            return;
        }
        if (user) fetchCampaigns();
    }, [user, authLoading]);

    async function fetchCampaigns() {
        try {
            const res = await fetch('/api/campaigns?status=active');
            const data = await res.json();
            setCampaigns(data.campaigns || []);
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
                        <h1 className="page-title">Browse Campaigns</h1>
                        <p className="page-subtitle">Find campaigns and start clipping to earn</p>
                    </div>
                </div>

                {campaigns.length === 0 ? (
                    <div className="empty-state card">
                        <div className="empty-state-icon">🎬</div>
                        <h3 className="empty-state-title">No active campaigns</h3>
                        <p className="empty-state-text">Check back later for new campaigns from creators.</p>
                    </div>
                ) : (
                    <div className="campaign-grid">
                        {campaigns.map((campaign) => (
                            <Link
                                key={campaign.id}
                                href={`/clipper/campaigns/${campaign.id}`}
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
                                    <div className="campaign-card-creator">
                                        <Users size={12} style={{ display: 'inline', marginRight: 4 }} />
                                        {campaign.creator_name}
                                    </div>
                                    <h3 className="campaign-card-title">{campaign.title}</h3>
                                    <div className="campaign-card-meta">
                                        <span className="campaign-card-rate">
                                            <DollarSign size={14} />${campaign.payout_rate}/1K
                                        </span>
                                        <div className="campaign-card-stats">
                                            <span>📎 {campaign.clip_count} clips</span>
                                        </div>
                                    </div>
                                    <div style={{ marginTop: 12 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4 }}>
                                            <span>Budget remaining</span>
                                            <span>${campaign.budget_remaining.toFixed(0)} left</span>
                                        </div>
                                        <div className="progress-bar">
                                            <div className="progress-bar-fill" style={{ width: `${(campaign.budget_remaining / campaign.budget) * 100}%` }} />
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
