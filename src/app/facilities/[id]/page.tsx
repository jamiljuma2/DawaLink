export const dynamic='force-dynamic';

import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowLeft,Building2,Clock3,MapPin,Navigation,Phone,Pill,ShieldCheck} from 'lucide-react';
import {db} from '@/lib/db';
import {freshness,stockState} from '@/lib/kenya';

export default async function FacilityDetails({params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  const facility=await db.facility.findFirst({where:{id,status:'APPROVED'},include:{inventory:{include:{medicine:true},orderBy:{lastUpdatedAt:'desc'}}}});
  if(!facility)notFound();

  return <main className="facility-detail-page"><div className="container">
    <Link href="/facilities" className="facility-detail-back"><ArrowLeft size={15}/>Back to facilities</Link>
    <header className="facility-detail-hero"><div className="facility-detail-identity"><span className="facility-detail-icon"><Building2 size={25}/></span><div><span className="verified-label"><ShieldCheck size={14}/>Approved provider</span><h1>{facility.name}</h1><p>{facility.facilityType}</p></div></div><div className="facility-detail-actions"><a href={`tel:${facility.phone}`}><Phone size={16}/>Call facility</a>{facility.latitude!==null&&facility.longitude!==null&&<a target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${facility.latitude},${facility.longitude}`}><Navigation size={16}/>Directions</a>}</div></header>
    <div className="facility-detail-grid"><section className="facility-detail-info"><h2>Visit or contact the facility</h2><p><MapPin size={17}/>{facility.address?`${facility.address}, `:''}{facility.town}, {facility.subcounty}, {facility.county}</p><a href={`tel:${facility.phone}`}><Phone size={16}/>{facility.phone}</a>{facility.latitude!==null&&facility.longitude!==null&&<a target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${facility.latitude},${facility.longitude}`}><Navigation size={16}/>Open directions</a>}</section>
      <section className="facility-detail-stock"><div className="facility-detail-stock-heading"><h2>Medicine availability</h2><span className="facility-detail-count">{facility.inventory.length} {facility.inventory.length===1?'report':'reports'}</span></div>{facility.inventory.length?<div className="facility-detail-medicines">{facility.inventory.map(item=>{const status=stockState(item.quantity,item.lowStockThreshold,item.available);const label=status==='AVAILABLE'?'Reported available':status==='LOW'?'Limited stock':'Reported unavailable';return <article key={item.id}><span className="facility-medicine-icon"><Pill size={18}/></span><div><strong>{item.medicine.genericName}</strong><small>{[item.medicine.strength,item.medicine.dosageForm].filter(Boolean).join(' · ')||'Catalog medicine'}</small></div><span className={`public-stock-status status-${status.toLowerCase()}`}>{label}</span><small className="facility-medicine-updated"><Clock3 size={13}/>Updated {freshness(item.lastUpdatedAt)} · {item.lastUpdatedAt.toLocaleDateString('en-KE')}</small></article>})}</div>:<div className="public-discovery-empty"><span><Pill size={20}/></span><div><strong>No medicine reports yet</strong><p>This facility has not reported inventory.</p></div></div>}<p className="facility-detail-note">Availability can change. Call the facility to confirm before travelling.</p></section>
    </div>
  </div></main>;
}
