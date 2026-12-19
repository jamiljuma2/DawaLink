'use client';
import Link from 'next/link';
import {useState} from 'react';
import AuthShell from '@/components/auth-shell';
import PasswordField from '@/components/password-field';

export default function Login(){
  const [error,setError]=useState('');
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    setError('');
    const data=Object.fromEntries(new FormData(e.currentTarget));
    const r=await fetch('/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
    const x=await r.json();
    if(!r.ok)setError(x.error);
    else location.href=x.role==='PATIENT'?'/account':x.role==='NATIONAL_ADMIN'?'/admin':'/facility/dashboard';
  }
  return <AuthShell title=""><form className="auth-form" onSubmit={submit}><label className="auth-field"><span>Email or phone number</span><input name="email" type="email" required/></label><PasswordField label="Password" name="password" autoComplete="current-password" variant="auth" required/>{error&&<p className="auth-error">{error}</p>}<div className="auth-actions"><Link href="/forgot-password" className="auth-link">Forgot your password?</Link><button className="auth-submit">Login</button></div></form><p className="auth-footer">New here? <Link href="/register">Create an account</Link></p></AuthShell>;
}
