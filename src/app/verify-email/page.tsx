'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import AuthShell from '@/components/auth-shell';

export default function VerifyEmail(){const [status,setStatus]=useState('Verifying your email…');useEffect(()=>{const token=new URLSearchParams(location.search).get('token');if(!token){setStatus('Verification link is missing.');return}fetch('/api/auth/verify-email',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token})}).then(async r=>{const d=await r.json();setStatus(r.ok?'Email verified. You can now sign in.':d.error||'Unable to verify email.')}).catch(()=>setStatus('Unable to verify email.'))},[]);return <AuthShell title=""><div className="auth-message"><p className="auth-message-text">{status}</p><Link href="/login" className="auth-submit auth-submit-link">Go to login</Link></div></AuthShell>}
