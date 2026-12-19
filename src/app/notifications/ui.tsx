'use client';
import {Bell,Check} from 'lucide-react';
import {useState} from 'react';
type Item={id:string;title:string;body:string;createdAt:string;readAt:string|null};
export default function NotificationList({initial}:{initial:Item[]}){
  const [items,setItems]=useState(initial);
  async function mark(id:string){const r=await fetch('/api/notifications',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({notificationId:id})});if(r.ok)setItems(items.map(n=>n.id===id?{...n,readAt:new Date().toISOString()}:n))}
  async function markAll(){await Promise.all(items.filter(n=>!n.readAt).map(n=>fetch('/api/notifications',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({notificationId:n.id})})));setItems(items.map(n=>({...n,readAt:n.readAt||new Date().toISOString()})))}
  return items.length?<><div className="notifications-toolbar"><div><strong>All updates</strong><span>{items.length} total</span></div>{items.some(n=>!n.readAt)&&<button type="button" onClick={markAll}><Check size={15}/>Mark all read</button>}</div><div className="notifications-list">{items.map(n=><article className={n.readAt?'notification-card is-read':'notification-card is-unread'} key={n.id}><div className="notification-icon"><Bell size={18}/></div><div className="notification-content"><div className="notification-heading"><h2>{n.title}</h2>{!n.readAt&&<span>Unread</span>}</div><p>{n.body}</p><time>{new Date(n.createdAt).toLocaleString('en-KE')}</time></div>{!n.readAt&&<button type="button" className="notification-mark" onClick={()=>mark(n.id)}><Check size={15}/>Mark read</button>}</article>)}</div></>:<section className="notifications-empty"><div><Bell size={26}/></div><h2>You have no notifications</h2><p>Updates from your facilities and DawaLink will appear here.</p></section>;
}
