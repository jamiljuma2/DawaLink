export const dynamic='force-dynamic';
import Link from 'next/link';import {Bell,ArrowLeft} from 'lucide-react';import {redirect} from 'next/navigation';import {getSession} from '@/lib/auth';import {db} from '@/lib/db';import NotificationList from './ui';
export default async function Notifications(){
  const s=await getSession();if(!s)redirect('/login');
  const items=await db.notification.findMany({where:{userId:s.userId},orderBy:{createdAt:'desc'},take:100});
  const unreadCount=items.filter(n=>!n.readAt).length;
  return <main className="notifications-page"><div className="container"><Link href="/account" className="notifications-back"><ArrowLeft size={16}/>Back to account</Link><header className="notifications-header"><div className="notifications-title-icon"><Bell size={22}/></div><div><span>Account updates</span><h1>Notifications</h1><p>System and facility updates for your account.</p></div><div className="notifications-count"><strong>{unreadCount}</strong><small>Unread</small></div></header><NotificationList initial={items.map(n=>({...n,createdAt:n.createdAt.toISOString(),readAt:n.readAt?.toISOString()||null}))}/></div></main>;
}
