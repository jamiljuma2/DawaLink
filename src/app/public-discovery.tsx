'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import {ArrowRight,Building2,Clock3,MapPin,Pill,ShieldCheck} from 'lucide-react';
import {freshness,stockState} from '@/lib/kenya';

type PublicReport={id:string;quantity:number;lowStockThreshold:number;available:boolean;lastUpdatedAt:string;medicine:{genericName:string;strength:string|null;dosageForm:string|null};facility:{name:string;town:string;county:string}};
type PublicFacility={id:string;name:string;facilityType:string;town:string;county:string};
type Payload={recentReports:PublicReport[];facilities:PublicFacility[]};

export default function PublicDiscovery(){
  const [data,setData]=useState<Payload|null>(null);
  const [unavailable,setUnavailable]=useState(false);
  useEffect(()=>{
    let active=true;
    fetch('/api/public/homepage',{cache:'no-store'}).then(async response=>{
      if(!response.ok)throw new Error('Public listings unavailable');
      return await response.json() as Payload;
    }).then(payload=>{if(active)setData(payload)}).catch(()=>{if(active)setUnavailable(true)});
    return()=>{active=false};
  },[]);

  return <>
    <section className="container discovery-section" aria-labelledby="recent-medicine-heading">
      <div className="discovery-heading"><div><h2 id="recent-medicine-heading">Medicine availability</h2><p>Stock information reported by participating facilities.</p></div><Link href="/search">Search all medicines <ArrowRight size={16}/></Link></div>
      {data?.recentReports.length?<div className="report-cards">{data.recentReports.map(report=>{
        const status=stockState(report.quantity,report.lowStockThreshold,report.available);
        const statusLabel=status==='AVAILABLE'?'Reported available':status==='LOW'?'Limited stock':'Reported unavailable';
        return <article className="public-report-card" key={report.id}>
          <div className="public-report-top"><span className="public-report-icon"><Pill size={19}/></span><span className={`public-stock-status status-${status.toLowerCase()}`}><span aria-hidden="true">{status==='AVAILABLE'?'✓':status==='LOW'?'!':'–'}</span>{statusLabel}</span></div>
          <h3>{report.medicine.genericName}</h3><p className="public-medicine-meta">{[report.medicine.strength,report.medicine.dosageForm].filter(Boolean).join(' · ')||'Catalog medicine'}</p>
          <div className="public-report-facility"><Building2 size={15}/><span><strong>{report.facility.name}</strong><small>{report.facility.town}, {report.facility.county}</small></span></div>
          <p className="public-report-updated"><Clock3 size={14}/>Updated {freshness(new Date(report.lastUpdatedAt))} · {new Date(report.lastUpdatedAt).toLocaleDateString('en-KE')}</p>
          <Link href={`/search?q=${encodeURIComponent(report.medicine.genericName)}`}>View availability <ArrowRight size={15}/></Link>
        </article>;
      })}</div>:unavailable?<div className="public-discovery-empty" role="status"><span><Pill size={20}/></span><div><strong>Medicine reports are temporarily unavailable</strong><p>Please try again shortly. The rest of DawaLink is still available.</p></div></div>:data?<div className="public-discovery-empty"><span><Pill size={20}/></span><div><strong>No recent medicine reports</strong><p>Participating facilities’ latest stock updates will appear here.</p></div></div>:<div className="public-loading-grid" aria-label="Loading recent medicine reports" aria-busy="true">{[0,1,2,3].map(item=><div className="public-loading-card" key={item}/>)}</div>}
    </section>
    <section className="container public-facility-section" aria-labelledby="public-facilities-heading">
      <div className="discovery-heading"><div><h2 id="public-facilities-heading">Healthcare facilities</h2><p>Browse approved providers and confirm details with them directly.</p></div><Link href="/facilities">Browse all facilities <ArrowRight size={16}/></Link></div>
      {data?.facilities.length?<div className="public-facility-cards">{data.facilities.map(facility=><article className="public-facility-card" key={facility.id}><span className="public-facility-icon"><Building2 size={20}/></span><div><span className="verified-label"><ShieldCheck size={13}/>Approved provider</span><h3>{facility.name}</h3><p>{facility.facilityType}</p><small><MapPin size={13}/>{facility.town}, {facility.county}</small></div><Link href={`/facilities/${facility.id}`} aria-label={`View ${facility.name}`}><ArrowRight size={17}/></Link></article>)}</div>:unavailable?<div className="public-discovery-empty" role="status"><span><Building2 size={20}/></span><div><strong>Facility listings are temporarily unavailable</strong><p>Please try again shortly.</p></div></div>:data?<div className="public-discovery-empty"><span><Building2 size={20}/></span><div><strong>No approved facilities listed yet</strong><p>Approved participating providers will appear here.</p></div></div>:<div className="public-facility-loading" aria-label="Loading healthcare facilities" aria-busy="true"><span/><span/><span/></div>}
    </section>
  </>;
}
