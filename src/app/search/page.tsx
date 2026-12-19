export const dynamic='force-dynamic';

import Image from 'next/image';
import Link from 'next/link';
import {ArrowRight,MapPin,Search,SearchX} from 'lucide-react';
import {db} from '@/lib/db';
import {distanceKm,freshness} from '@/lib/kenya';
import SearchControls from './controls';
import ReportButton from './report-button';
import SaveButton from './save-button';
import MapPanel from './map-panel-wrapper';
import RecentSearches from './recent-searches';
import styles from './results-state.module.css';

type Params={q?:string;county?:string;lat?:string;lon?:string;radius?:string};

export default async function Results({searchParams}:{searchParams:Promise<Params>}){
  const {q='',county='',lat,lon,radius='25'}=await searchParams;
  const origin=lat&&lon?{latitude:Number(lat),longitude:Number(lon)}:null;
  const radiusKm=Math.min(500,Math.max(1,Number(radius)||25));
  const medicines=q?await db.medicine.findMany({
    where:{active:true,OR:[
      {genericName:{contains:q,mode:'insensitive'}},
      {brandName:{contains:q,mode:'insensitive'}},
      {activeIngredient:{contains:q,mode:'insensitive'}},
      {aliases:{has:q.toLowerCase()}},
    ]},take:20,
  }):[];
  const rows=medicines.length?await db.inventory.findMany({
    where:{medicineId:{in:medicines.map(medicine=>medicine.id)},facility:{status:'APPROVED',...(county?{county:{contains:county,mode:'insensitive'}}:{})}},
    include:{medicine:true,facility:true},orderBy:{lastUpdatedAt:'desc'},take:300,
  }):[];
  const eligible=rows.filter(row=>row.quantity>0&&row.available);
  const ranked=eligible
    .map(row=>({...row,distance:origin&&row.facility.latitude!==null&&row.facility.longitude!==null?distanceKm(origin,{latitude:row.facility.latitude,longitude:row.facility.longitude}):null}))
    .filter(row=>!origin||row.distance===null||row.distance<=radiusKm)
    .sort((a,b)=>origin?(a.distance??Infinity)-(b.distance??Infinity):b.lastUpdatedAt.getTime()-a.lastUpdatedAt.getTime());
  const points=ranked
    .filter(row=>row.facility.latitude!==null&&row.facility.longitude!==null)
    .map(row=>({id:row.id,name:row.facility.name,town:row.facility.town,county:row.facility.county,phone:row.facility.phone,latitude:row.facility.latitude!,longitude:row.facility.longitude!,medicine:row.medicine.genericName,quantity:row.quantity,updated:row.lastUpdatedAt.toISOString()}));
  const searchLocation=origin?`within ${radiusKm} km of your location`:county?`in ${county}`:'across all locations';

  return <main className="results-page"><div className="container">
    <Link href="/" className="results-back">← DawaLink Kenya</Link>
    <div className="medicine-search-header"><div><h1>Medicine availability</h1><SearchControls q={q} county={county} lat={lat} lon={lon} radius={radius}/></div><div className="medicine-search-visual" aria-label="Pills and capsules"><Image src="/3d%20Icon%20Of%20Pills%20Drug%20Health%20Tablet%20Pharmaceutical,%20Pills,%20Capsule,%20Medicine%20PNG%20Transparent%20Clipart%20Image%20and%20PSD%20File%20for%20Free%20Download.jpeg" alt="Pills and capsules" fill sizes="180px" priority/></div></div>
    <RecentSearches query={q}/>
    {q&&<p className="results-summary"><strong>{ranked.length} {ranked.length===1?'facility':'facilities'}</strong> report availability for “{q}” {searchLocation}.</p>}

    {ranked.length>0?<div className={styles.resultList}>{ranked.map(row=><article className={styles.resultCard} key={row.id}>
      <div className={styles.resultIdentity}><span className={styles.resultIcon}><MapPin size={18}/></span><div><h2>{row.facility.name}</h2><p>{row.facility.facilityType} · {row.facility.town}, {row.facility.county}{row.distance!==null&&` · ${row.distance.toFixed(1)} km`}</p></div></div>
      <div className={styles.stockDetails}><strong>{row.medicine.genericName}{row.medicine.strength?` · ${row.medicine.strength}`:''}</strong><span className={row.quantity<=row.lowStockThreshold?styles.lowStock:styles.available}>{row.quantity<=row.lowStockThreshold?'Low stock':'Reported available'}</span><small>Updated {freshness(row.lastUpdatedAt)} · {row.lastUpdatedAt.toLocaleString('en-KE')}</small></div>
      <div className={styles.resultActions}><a href={`tel:${row.facility.phone}`}>Call facility</a>{row.facility.latitude!==null&&row.facility.longitude!==null&&<a target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${row.facility.latitude},${row.facility.longitude}`}>Directions</a>}<SaveButton type="medicines" id={row.medicineId}/><SaveButton type="facilities" id={row.facilityId}/><ReportButton facilityId={row.facilityId} inventoryId={row.id}/></div>
    </article>)}</div>:q?<section className={styles.emptyState}><div className={styles.emptyArtwork}><Image src="/3d%20Icon%20Of%20Pills%20Drug%20Health%20Tablet%20Pharmaceutical,%20Pills,%20Capsule,%20Medicine%20PNG%20Transparent%20Clipart%20Image%20and%20PSD%20File%20for%20Free%20Download.jpeg" alt="Medicine capsules" width={132} height={132}/></div><div className={styles.emptyCopy}><span className={styles.emptyEyebrow}><SearchX size={14}/>No matching reports</span><h2>No stock reports found for “{q}”</h2><p>No participating facility has reported this medicine {searchLocation}. Availability is unknown, not necessarily out of stock.</p><div className={styles.emptyActions}><Link href={`/search?q=${encodeURIComponent(q)}`} className={styles.primaryAction}>Search all counties<ArrowRight size={15}/></Link><Link href="/facilities" className={styles.secondaryAction}>Browse facilities</Link></div></div></section>:<section className={styles.startPrompt}><span><Search size={20}/></span><div><h2>Start with a medicine search</h2><p>Enter a medicine name above to see reported stock and nearby facilities.</p></div></section>}

    {q&&(points.length>0||origin||ranked.length>0)&&<MapPanel points={points} origin={origin}/>}
    <p className="muted results-disclaimer"><MapPin size={14}/> Availability may change. Call the facility before travelling.</p>
  </div></main>;
}