'use client';
import Link from 'next/link';
import {ArrowRight,Building2,CheckCircle2,UserRound} from 'lucide-react';
import {useState} from 'react';
import AuthShell from '@/components/auth-shell';
import styles from './register.module.css';

export default function Register(){
  const [error,setError]=useState('');const [done,setDone]=useState('');
  async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const r=await fetch('/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))});const x=await r.json();if(!r.ok)setError(x.error?.formErrors?.[0]||x.error||'Unable to register');else setDone('complete')}
  return <AuthShell title={done?'Account ready':'Create your account'} description={done?'Your patient account is ready to use.':'Choose how you’ll use DawaLink.'} eyebrow="Sign up">
    {done?<div className={styles.success}><div className={styles.successIcon}><CheckCircle2 size={26}/></div><p>Your DawaLink account is ready. Sign in to find reported medicine availability and save items for later.</p><Link className={`auth-submit auth-submit-link ${styles.successButton}`} href="/login">Sign in</Link></div>:<>
      <div className="signup-account-types" aria-label="Choose account type">
        <div className="signup-account-type is-selected" aria-current="page"><UserRound size={17}/><span>Patient</span><small>Find medicines</small></div>
        <Link className="signup-account-type" href="/facility/register"><Building2 size={17}/><span>Healthcare facility</span><small>Manage facility stock</small><ArrowRight size={14}/></Link>
      </div>
      <form className="auth-form" onSubmit={submit}>
        <label className="auth-field"><span>Full name</span><input name="name" required minLength={2}/></label>
        <label className="auth-field"><span>Email</span><input type="email" name="email" required/></label>
        <label className="auth-field"><span>Password (12+ characters)</span><input type="password" name="password" minLength={12} required/></label>
        {error&&<p className="auth-error">{error}</p>}
        <button className="auth-submit signup-submit">Create patient account</button>
      </form>
    </>}
  </AuthShell>;
}
