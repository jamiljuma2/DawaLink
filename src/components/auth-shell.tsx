import Image from 'next/image';
import Link from 'next/link';
import illustration from './auth-illustration.module.css';

export default function AuthShell({
  title,
  description,
  children,
  eyebrow = 'Login',
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  eyebrow?: 'Login' | 'Sign up';
}) {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-form-panel">
          <Link href="/" className="auth-brand" aria-label="MedKenya home">
            <Image src="/medkenya-wordmark.webp" alt="MedKenya — Find Medicines. Find Care." width={1200} height={465} priority />
          </Link>
          <div className={eyebrow === 'Sign up' ? 'auth-form-content auth-signup-content' : 'auth-form-content'}>
            <div className="auth-tabs" aria-label="Authentication options">
              <Link href="/login" className={eyebrow === 'Login' ? 'active' : ''}>Login</Link>
              <Link href="/register" className={eyebrow === 'Sign up' ? 'active' : ''}>Sign up</Link>
            </div>
            <h1>{title}</h1>
            {description&&<p className="auth-form-description">{description}</p>}
            {children}
          </div>
        </div>
        <div className={`auth-visual-panel ${illustration.panel}`} aria-label="MedKenya medicine availability workspace">
          <div className={`${illustration.orbit} ${illustration.orbitTop}`} />
          <div className={`${illustration.orbit} ${illustration.orbitBottom}`} />
          <div className={illustration.workspace}>
            <div className={illustration.monitor}>
              <div className={illustration.monitorTop}><span /><span /><span /></div>
              <div className={illustration.monitorContent}>
                <div className={illustration.searchLine} />
                <div className={illustration.resultLine}><span /><b>Available</b></div>
                <div className={illustration.resultLine}><span /><b>Nearby</b></div>
              </div>
            </div>
            <div className={illustration.desk} />
            <div className={illustration.medicineCard}>
              <span className={illustration.cross}>+</span>
              <div><strong>Medicine</strong><small>Availability</small></div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
