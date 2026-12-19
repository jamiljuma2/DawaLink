'use client';
import Link from 'next/link';
import {useState} from 'react';
import AuthShell from '@/components/auth-shell';
import PasswordField from '@/components/password-field';

export default function ResetPassword(){const [message,setMessage]=useState('');async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);const r=await fetch('/api/auth/reset-password',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:new URLSearchParams(location.search).get('token'),password:f.get('password')})});const d=await r.json();setMessage(r.ok?'Password updated. You can sign in now.':d.error||'Unable to reset password.')}return <AuthShell title=""><form className="auth-form" onSubmit={submit}><PasswordField label="New password" hint="At least 12 characters" name="password" autoComplete="new-password" variant="auth" minLength={12} required/>{message&&<p className="auth-message-text">{message}</p>}<div className="auth-actions"><Link href="/login" className="auth-link">Back to login</Link><button className="auth-submit">Save</button></div></form></AuthShell>}
