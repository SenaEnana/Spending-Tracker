import { useState } from 'react';
import { KeyRound, Wallet } from 'lucide-react';

export function SignIn({ onSignIn }) {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function submit(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            await onSignIn(password);
        } catch (failure) {
            setError(failure.message || 'Sign-in failed. Please try again.');
        } finally {
            setBusy(false);
        }
    }

    return <main className="signin-shell">
        <form className="signin-card" onSubmit={submit}>
            <span className="signin-brand"><span className="brand-icon"><Wallet size={21} /></span> pocket<span className="brand-accent">wise</span></span>
            <p className="eyebrow">YOUR PERSONAL FINANCE DASHBOARD</p>
            <h1>Welcome back</h1>
            <p className="signin-copy">Enter your password to open your spending dashboard.</p>
            <label htmlFor="signin-password">Password</label>
            <input id="signin-password" autoFocus type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required />
            {error && <p className="signin-error" role="alert">{error}</p>}
            <button className="primary-button" disabled={busy}><KeyRound size={16} /> {busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
    </main>;
}
