import { useState } from 'react';
import { KeyRound, Wallet } from 'lucide-react';

export function SignIn({ onSignIn }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [createAccount, setCreateAccount] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function submit(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            await onSignIn(email, password, createAccount);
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
            <h1>{createAccount ? 'Create your account' : 'Welcome back'}</h1>
            <p className="signin-copy">{createAccount ? 'Create an account to keep your spending data private to you.' : 'Sign in to open your spending dashboard.'}</p>
            <div className="signin-field">
                <label htmlFor="signin-email">Email address</label>
                <input id="signin-email" autoFocus type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={event => setEmail(event.target.value)} required />
            </div>
            <div className="signin-field">
                <label htmlFor="signin-password">Password</label>
                <input id="signin-password" type="password" autoComplete={createAccount ? 'new-password' : 'current-password'} minLength="10" placeholder={createAccount ? 'At least 10 characters' : 'Enter your password'} value={password} onChange={event => setPassword(event.target.value)} required />
            </div>
            {error && <p className="signin-error" role="alert">{error}</p>}
            <button className="primary-button" disabled={busy}><KeyRound size={16} /> {busy ? 'Please wait…' : createAccount ? 'Create account' : 'Sign in'}</button>
            <button type="button" className="auth-switch" onClick={() => { setCreateAccount(!createAccount); setError(''); }}>
                {createAccount ? 'Already have an account? Sign in' : 'New here? Create an account'}
            </button>
        </form>
    </main>;
}
