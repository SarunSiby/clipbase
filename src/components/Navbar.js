'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { LogOut, User, Clapperboard } from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    const isActive = (path) => pathname.startsWith(path) ? 'navbar-link active' : 'navbar-link';

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link href="/" className="navbar-logo">
                    <Clapperboard style={{ display: 'inline', marginRight: 8, verticalAlign: 'middle' }} size={24} />
                    ClipBase
                </Link>

                {user ? (
                    <>
                        <div className="navbar-links">
                            {user.role === 'creator' ? (
                                <>
                                    <Link href="/creator/dashboard" className={isActive('/creator/dashboard')}>
                                        Dashboard
                                    </Link>
                                    <Link href="/creator/campaigns/new" className={isActive('/creator/campaigns/new')}>
                                        New Campaign
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link href="/clipper/dashboard" className={isActive('/clipper/dashboard')}>
                                        Dashboard
                                    </Link>
                                    <Link href="/clipper/campaigns" className={isActive('/clipper/campaigns')}>
                                        Browse Campaigns
                                    </Link>
                                    <Link href="/clipper/earnings" className={isActive('/clipper/earnings')}>
                                        Earnings
                                    </Link>
                                </>
                            )}
                        </div>
                        <div className="navbar-user">
                            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                                {user.name}
                            </span>
                            <div className="navbar-avatar">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <button onClick={handleLogout} className="btn-icon" title="Logout">
                                <LogOut size={16} />
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="navbar-links">
                        <Link href="/login" className="navbar-link">Login</Link>
                        <Link href="/register" className="btn btn-primary btn-sm">Get Started</Link>
                    </div>
                )}
            </div>
        </nav>
    );
}
