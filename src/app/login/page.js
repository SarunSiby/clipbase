'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';

function LoginForm() {
    const { login } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const defaultRole = searchParams.get('role') || 'clipper';

    const [role, setRole] = useState(defaultRole);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const user = await login(email, password);
            if (user.role === 'creator') {
                router.push('/creator/dashboard');
            } else {
                router.push('/clipper/dashboard');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card slide-up">
                <h1 className="auth-title">Welcome back</h1>
                <p className="auth-subtitle">Sign in to your ClipBase account</p>

                <div className="auth-tabs">
                    <button
                        className={`auth-tab ${role === 'clipper' ? 'active' : ''}`}
                        onClick={() => setRole('clipper')}
                    >
                        🎬 Clipper
                    </button>
                    <button
                        className={`auth-tab ${role === 'creator' ? 'active' : ''}`}
                        onClick={() => setRole('creator')}
                    >
                        🎥 Creator
                    </button>
                </div>

                {error && <div className="auth-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary btn-lg"
                        style={{ width: '100%', justifyContent: 'center' }}
                        disabled={loading}
                    >
                        {loading ? 'Signing in...' : `Sign in as ${role === 'clipper' ? 'Clipper' : 'Creator'}`}
                    </button>
                </form>

                <p className="auth-footer">
                    Don&apos;t have an account?{' '}
                    <Link href={`/register?role=${role}`}>Sign up</Link>
                </p>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="loading"><div className="spinner" /></div>}>
            <LoginForm />
        </Suspense>
    );
}
