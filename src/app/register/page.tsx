'use client';
import Link from 'next/link';
import {useState} from 'react';
import AuthShell from '@/components/auth-shell';

export default function Register(){
  const [error,setError]=useState('');const [done,setDone]=useState('');
  async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const r=await fetch('/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))});const x=await r.json();if(!r.ok)setError(x.error?.formErrors?.[0]||x.error||'Unable to register');else setDone(x.message)}
  return <AuthShell title="" eyebrow="Sign up">{done?<div className="auth-message"><p>{done}</p><Link className="auth-submit auth-submit-link" href="/login">Continue to login</Link></div>:<form className="auth-form" onSubmit={submit}><label className="auth-field"><span>Full name</span><input name="name" required minLength={2}/></label><label className="auth-field"><span>Email</span><input type="email" name="email" required/></label><label className="auth-field"><span>Password (12+ characters)</span><input type="password" name="password" minLength={12} required/></label>{error&&<p className="auth-error">{error}</p>}<div className="auth-actions"><span className="auth-link">Facility accounts are provisioned</span><button className="auth-submit">Sign up</button></div></form>}</AuthShell>;
}
