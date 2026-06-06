import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

function extractOtp(text = '') {
  const patterns = [
    /(?:otp|code|password|verification|pin)[^0-9]{0,20}(\d{4,8})/i,
    /\b(\d{6})\b/,
    /\b(\d{4})\b/
  ];
  for (const p of patterns) {
    const match = text.match(p);
    if (match) return match[1];
  }
  return '';
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('sbjotp@gmail.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return <div className="loginPage">
    <div className="loginCard">
      <div className="brandMark">SBJ</div>
      <h1>OTP Mail Portal</h1>
      <p>Secure access for latest insurance OTP and verification emails.</p>
      <form onSubmit={submit}>
        <label>Email ID</label>
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter email" />
        <label>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter portal password" />
        {error && <div className="error">{error}</div>}
        <button disabled={loading}>{loading ? 'Signing in...' : 'Login'}</button>
      </form>
    </div>
  </div>;
}

function Dashboard({ user, onLogout }) {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [provider, setProvider] = useState('all');

  async function loadEmails() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/emails', { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to fetch emails');
      setEmails(data.emails || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadEmails(); }, []);

  const providers = useMemo(() => {
    const set = new Set(emails.map(e => e.fromDomain).filter(Boolean));
    return [...set];
  }, [emails]);

  const filtered = emails.filter(e => {
    const text = `${e.from} ${e.subject} ${e.text}`.toLowerCase();
    const qOk = !query || text.includes(query.toLowerCase());
    const pOk = provider === 'all' || e.fromDomain === provider;
    return qOk && pOk;
  });

  async function logout() {
    await fetch('/api/logout', { method: 'POST', credentials: 'include' });
    onLogout();
  }

  return <div className="app">
    <header className="topbar">
      <div>
        <h1>SBJ Insurance OTP Portal</h1>
        <p>Logged in as {user?.email}</p>
      </div>
      <div className="actions">
        <button className="secondary" onClick={loadEmails} disabled={loading}>{loading ? 'Refreshing...' : 'Refresh'}</button>
        <button className="danger" onClick={logout}>Logout</button>
      </div>
    </header>

    <section className="stats">
      <div><strong>{emails.length}</strong><span>Total emails loaded</span></div>
      <div><strong>{filtered.length}</strong><span>Visible after filter</span></div>
      <div><strong>{emails.filter(e => e.otp).length}</strong><span>OTP detected</span></div>
    </section>

    <section className="filters">
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search sender, subject, OTP or body..." />
      <select value={provider} onChange={e => setProvider(e.target.value)}>
        <option value="all">All providers</option>
        {providers.map(p => <option key={p} value={p}>{p}</option>)}
      </select>
    </section>

    {error && <div className="error wide">{error}</div>}

    <main className="emailGrid">
      {filtered.map(mail => <article className="mailCard" key={mail.uid || mail.date + mail.subject}>
        <div className="mailHead">
          <div>
            <h3>{mail.subject || 'No subject'}</h3>
            <p>{mail.from}</p>
          </div>
          <span>{mail.receivedAt}</span>
        </div>
        <div className="otpBox">
          <span>OTP / Code</span>
          <strong>{mail.otp || extractOtp(mail.text) || 'Not detected'}</strong>
        </div>
        <p className="preview">{mail.text || 'No text preview available'}</p>
      </article>)}
      {!loading && filtered.length === 0 && <div className="empty">No emails found.</div>}
    </main>
  </div>;
}

function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch('/api/me', { credentials: 'include' })
      .then(r => r.json())
      .then(d => { if (d.user) setUser(d.user); })
      .finally(() => setChecking(false));
  }, []);

  if (checking) return <div className="center">Loading...</div>;
  if (!user) return <Login onLogin={setUser} />;
  return <Dashboard user={user} onLogout={() => setUser(null)} />;
}

createRoot(document.getElementById('root')).render(<App />);
