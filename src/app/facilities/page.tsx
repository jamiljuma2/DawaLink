export const dynamic='force-dynamic';

import Image from 'next/image';
import Link from 'next/link';
import {Building2,MapPin,Phone,Search,Navigation,ShieldCheck,ArrowRight} from 'lucide-react';
import {db} from '@/lib/db';

type Params={county?:string;town?:string;subcounty?:string;name?:string;type?:string;medicine?:string};

export default async function Facilities({searchParams}:{searchParams:Promise<Params>}){
  const {county='',town='',subcounty='',name='',type='',medicine=''}=await searchParams;
  const [rows,facilityTypes]=await Promise.all([
    db.facility.findMany({
      where:{
        status:'APPROVED',
        ...(name?{name:{contains:name,mode:'insensitive' as const}}:{}),
        ...(county?{county:{contains:county,mode:'insensitive' as const}}:{}),
        ...(town?{town:{contains:town,mode:'insensitive' as const}}:{}),
        ...(subcounty?{subcounty:{contains:subcounty,mode:'insensitive' as const}}:{}),
        ...(type?{facilityType:{equals:type,mode:'insensitive' as const}}:{}),
        ...(medicine?{inventory:{some:{available:true,quantity:{gt:0},medicine:{OR:[{genericName:{contains:medicine,mode:'insensitive'}},{brandName:{contains:medicine,mode:'insensitive'}},{activeIngredient:{contains:medicine,mode:'insensitive'}},{strength:{contains:medicine,mode:'insensitive'}},{dosageForm:{contains:medicine,mode:'insensitive'}}]}}}}:{}),
      },
      orderBy:[{county:'asc'},{name:'asc'}],
      take:100,
    }),
    db.facility.findMany({where:{status:'APPROVED'},select:{facilityType:true},distinct:['facilityType'],orderBy:{facilityType:'asc'}}),
  ]);
  const hasFilters=Boolean(county||town||subcounty||name||type||medicine);

  return <main className="facilities-page"><div className="container">
    <Link href="/" className="facilities-back">← MedKenya Kenya</Link>
    <header className="facilities-header">
      <div className="facilities-header-copy"><h1>Participating facilities</h1><p>Find a care provider and contact them before you travel.</p></div>
      <div className="facilities-hero-photo"><Image src="/jami1.jpeg" alt="A pharmacist assisting a customer" fill sizes="(max-width: 780px) 100vw, 280px" /></div>
      <div className="facility-count"><strong>{rows.length}</strong><span>{rows.length===1?'facility':'facilities'} found</span></div>
    </header>
    <form action="/facilities" className="facility-filter">
      <div className="facility-filter-fields">
        <label><span>Facility name</span><input name="name" defaultValue={name} placeholder="Search by name"/></label>
        <label><span>County</span><input name="county" defaultValue={county} placeholder="Any county"/></label>
        <label><span>Subcounty</span><input name="subcounty" defaultValue={subcounty} placeholder="Any subcounty"/></label>
        <label><span>Town</span><input name="town" defaultValue={town} placeholder="Any town"/></label>
        <label><span>Facility type</span><select name="type" defaultValue={type}><option value="">All types</option>{facilityTypes.map(item=><option key={item.facilityType} value={item.facilityType}>{item.facilityType}</option>)}</select></label>
        <label><span>Medicine reported</span><input name="medicine" defaultValue={medicine} placeholder="Medicine name"/></label>
      </div>
      <button className="facility-filter-button"><Search size={17}/> Search</button>
    </form>
    {rows.length?<div className="facility-results">{rows.map(f=><article className="facility-card" key={f.id}>
      <div className="facility-card-icon"><Building2 size={22}/></div>
      <div className="facility-card-main"><div className="facility-card-heading"><h2>{f.name}</h2><span><ShieldCheck size={12}/> Approved</span></div><p className="facility-location"><MapPin size={15}/>{f.address?`${f.address} · `:''}{f.town}, {f.subcounty}, {f.county}</p><p className="facility-type">{f.facilityType}</p></div>
      <div className="facility-actions"><Link href={`/facilities/${f.id}`}>View facility <ArrowRight size={15}/></Link><a href={`tel:${f.phone}`}><Phone size={16}/> Call</a>{f.latitude!==null&&f.longitude!==null&&<a target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${f.latitude},${f.longitude}`}><Navigation size={16}/> Directions</a>}</div>
    </article>)}</div>:<section className="facility-empty"><div className="facility-empty-icon"><Building2 size={28}/></div><h2>No facilities found</h2><p>{hasFilters?'No approved facilities match those filters. Try a broader search.':'Approved participating facilities will appear here when available.'}</p>{hasFilters&&<Link href="/facilities" className="facility-reset">Clear filters</Link>}</section>}
  </div></main>;
}
