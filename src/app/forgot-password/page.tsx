'use client';
import Link from 'next/link';
import {useState} from 'react';
import AuthShell from '@/components/auth-shell';

export default function ForgotPassword(){const [message,setMessage]=useState('');async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const r=await fetch('/api/auth/forgot-password',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))});const d=await r.json();setMessage(d.message||'If an account matches, reset instructions will be sent.')}return <AuthShell title=""><form className="auth-form" onSubmit={submit}><label className="auth-field"><span>Email</span><input type="email" name="email" required/></label>{message&&<p className="auth-message-text">{message}</p>}<div className="auth-actions"><Link href="/login" className="auth-link">Back to login</Link><button className="auth-submit">Send link</button></div></form></AuthShell>}
