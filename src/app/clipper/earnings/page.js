'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { DollarSign, Eye, ArrowLeft, ExternalLink } from 'lucide-react';

export default function EarningsPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [summary, setSummary] = useState(null);
    const [breakdown, setBreakdown] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && (!user || user.role !== 'clipper')) {
            router.push('/login?role=clipper');
            return;
        }
        if (user) fetchEarnings();
    }, [user, authLoading]);

    async function fetchEarnings() {
        try {
            const res = await fetch('/api/payouts');
            const data = await res.json();
            setSummary(data.summary);
            setBreakdown(data.breakdown || []);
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
                <Link href="/clipper/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
                    <ArrowLeft size={16} /> Back to Dashboard
                </Link>

                <div className="page-header">
                    <div>
                        <h1 className="page-title">Earnings</h1>
                        <p className="page-subtitle">Detailed breakdown of your clip earnings</p>
                    </div>
                </div>

                {/* Total Earnings Card */}
                <div className="card" style={{ marginBottom: 32, textAlign: 'center', background: 'var(--gradient-card)', padding: 40 }}>
                    <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8 }}>Total Earnings</p>
                    <p style={{ fontSize: 48, fontWeight: 900, color: 'var(--green)', lineHeight: 1 }}>
                        ${summary?.totalEarnings?.toFixed(2) || '0.00'}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginTop: 20, fontSize: 14 }}>
                        <span style={{ color: 'var(--text-secondary)' }}>
                            <Eye size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} />
                            {(summary?.totalViews || 0).toLocaleString()} total views
                        </span>
                        <span style={{ color: 'var(--text-secondary)' }}>
                            📎 {summary?.totalClips || 0} clips
                        </span>
                        <span style={{ color: 'var(--text-secondary)' }}>
                            ✅ {summary?.approvedClips || 0} approved
                        </span>
                    </div>
                    <p style={{ marginTop: 16, fontSize: 12, color: 'var(--text-muted)' }}>
                        Payment is display only for now. Withdrawal feature coming soon.
                    </p>
                </div>

                {/* Breakdown */}
                {breakdown.length === 0 ? (
                    <div className="empty-state card">
                        <div className="empty-state-icon">📊</div>
                        <h3 className="empty-state-title">No earnings data yet</h3>
                        <p className="empty-state-text">Submit clips and get them approved to start earning.</p>
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Clip</th>
                                    <th>Campaign</th>
                                    <th>Views</th>
                                    <th>Rate</th>
                                    <th>Earned</th>
                                    <th>Status</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {breakdown.map((item) => (
                                    <tr key={item.clipId}>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <img
                                                    src={item.thumbnail_url || `https://img.youtube.com/vi/${item.youtube_video_id}/default.jpg`}
                                                    alt=""
                                                    style={{ width: 64, height: 36, borderRadius: 4, objectFit: 'cover' }}
                                                />
                                            </div>
                                        </td>
                                        <td style={{ fontWeight: 500 }}>{item.campaignTitle}</td>
                                        <td>{item.view_count.toLocaleString()}</td>
                                        <td style={{ color: 'var(--accent-light)' }}>${item.payout_rate}/1K</td>
                                        <td style={{ fontWeight: 700, color: 'var(--green)' }}>${item.earnings.toFixed(2)}</td>
                                        <td><span className={`badge badge-${item.status}`}>{item.status}</span></td>
                                        <td>
                                            <a href={item.youtube_url} target="_blank" rel="noopener noreferrer" className="btn-icon">
                                                <ExternalLink size={14} />
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
