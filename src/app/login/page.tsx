'use client';
import Link from 'next/link';
import {ArrowRight,Building2,UserRound} from 'lucide-react';
import {useState} from 'react';
import AuthShell from '@/components/auth-shell';
import styles from './login.module.css';

export default function Login(){
  const [error,setError]=useState('');
  const [workspace,setWorkspace]=useState('');
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    setError('');
    const data=Object.fromEntries(new FormData(e.currentTarget));
    const r=await fetch('/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
    const x=await r.json();
    if(!r.ok)setError(x.error);
    else if(x.role==='PATIENT')location.href='/account';
    else if(x.role==='NATIONAL_ADMIN')location.href='/admin';
    else setWorkspace(x.role);
  }
  return <AuthShell title={workspace?'Choose a dashboard':''} description={workspace?'This account can access both patient and facility tools.':''}>{workspace?<div className={styles.workspaceChoices}><Link href="/account" className={styles.workspaceCard}><span className={styles.workspaceIcon}><UserRound size={20}/></span><span className={styles.workspaceText}><strong>Patient dashboard</strong><small>Search and save medicines or facilities.</small></span><ArrowRight size={17}/></Link><Link href="/facility/dashboard" className={styles.workspaceCard}><span className={styles.workspaceIcon}><Building2 size={20}/></span><span className={styles.workspaceText}><strong>Facility dashboard</strong><small>Manage facility inventory and staff access.</small></span><ArrowRight size={17}/></Link></div>:<><form className="auth-form" onSubmit={submit}><label className="auth-field"><span>Email or phone number</span><input name="email" type="email" required/></label><label className="auth-field"><span>Password</span><input name="password" type="password" required/></label>{error&&<p className="auth-error">{error}</p>}<div className="auth-actions"><Link href="/forgot-password" className="auth-link">Forgot your password?</Link><button className="auth-submit">Login</button></div></form><p className="auth-footer">New here? <Link href="/register">Create an account</Link></p></>}</AuthShell>;
}
