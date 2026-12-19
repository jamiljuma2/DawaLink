import Image from 'next/image';
import Link from 'next/link';

export default function AuthShell({
  title,
  children,
  eyebrow = 'Login',
}: {
  title: string;
  children: React.ReactNode;
  eyebrow?: 'Login' | 'Sign up';
}) {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-form-panel">
          <Link href="/" className="auth-brand" aria-label="DawaLink home">
            <Image src="/dawalink-logo-cropped.png" alt="DawaLink" width={112} height={112} priority />
          </Link>
          <div className="auth-form-content">
            <div className="auth-tabs" aria-label="Authentication options">
              <Link href="/login" className={eyebrow === 'Login' ? 'active' : ''}>Login</Link>
              <Link href="/register" className={eyebrow === 'Sign up' ? 'active' : ''}>Sign up</Link>
            </div>
            <h1>{title}</h1>
            {children}
          </div>
        </div>
        <div className="auth-visual-panel" aria-label="DawaLink medicine availability workspace">
          <div className="auth-orbit auth-orbit-one" />
          <div className="auth-orbit auth-orbit-two" />
          <div className="auth-workspace">
            <div className="auth-monitor">
              <div className="auth-monitor-top"><span /><span /><span /></div>
              <div className="auth-monitor-content">
                <div className="auth-search-line" />
                <div className="auth-result-line"><span /><b>Available</b></div>
                <div className="auth-result-line"><span /><b>Nearby</b></div>
              </div>
            </div>
            <div className="auth-desk" />
            <div className="auth-medicine-card">
              <span className="auth-cross">+</span>
              <div><strong>Medicine</strong><small>Availability</small></div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
