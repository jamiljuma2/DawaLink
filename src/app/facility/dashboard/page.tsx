export const dynamic = "force-dynamic";
import Link from 'next/link';
import {ArrowRight,Building2,MapPin,PackageCheck,ShieldCheck} from 'lucide-react';
import {redirect} from 'next/navigation';
import {getSession} from '@/lib/auth';
import {db} from '@/lib/db';
import styles from './dashboard.module.css';

export default async function Dashboard(){
	const session=await getSession();
	if(!session)redirect('/login');
	if(session.role!=='FACILITY_ADMIN'&&session.role!=='FACILITY_STAFF')return <main className="container" style={{padding:50}}>Facility staff access is required. <Link href="/">Return home</Link></main>;
	const member=await db.membership.findFirst({where:{userId:session.userId},include:{facility:true}});
	if(!member)return <main className="container" style={{padding:'60px 0'}}><h1>No facility access</h1><p className="muted">A national administrator must create a facility membership before staff can manage inventory.</p></main>;
	const items=await db.inventory.findMany({where:{facilityId:member.facilityId},include:{medicine:true},orderBy:{lastUpdatedAt:'desc'}});
	const approved=member.facility.status==='APPROVED';

	return <main className={styles.page}><div className="container">
		<Link href="/" className={styles.back}>← DawaLink Kenya</Link>
		<header className={styles.header}>
			<div className={styles.facilityIdentity}>
				<div className={styles.facilityIcon}><Building2 size={22}/></div>
				<div><span className={styles.eyebrow}>Facility workspace</span><h1>{member.facility.name}</h1><p><MapPin size={14}/>{member.facility.town}, {member.facility.county}</p></div>
			</div>
			<span className={`${styles.status} ${approved?styles.approved:styles.pending}`}><span/>{approved?'Approved':member.facility.status.charAt(0)+member.facility.status.slice(1).toLowerCase()}</span>
		</header>

		{!approved&&<section className={styles.reviewNotice}><ShieldCheck size={21}/><div><strong>Facility review in progress</strong><p>You can prepare inventory now. Your facility and stock will appear in public search after approval.</p></div></section>}

		<div className={styles.overview}>
			<div><span>Inventory records</span><strong>{items.length}</strong></div>
			<div><span>Facility status</span><strong>{approved?'Live':'Under review'}</strong></div>
		</div>

		<section className={styles.inventorySection}>
			<div className={styles.sectionHeader}><div><span className={styles.eyebrow}>Stock overview</span><h2>Inventory</h2><p>Manage the medicines and quantities reported by your facility.</p></div><div className={styles.actions}><Link href={`/facility/inventory?facilityId=${member.facilityId}`} className={styles.primaryAction}>Manage inventory<ArrowRight size={16}/></Link>{session.role==='FACILITY_ADMIN'&&<Link href="/facility/staff" className={styles.secondaryAction}>Manage staff</Link>}</div></div>
			{items.length?<div className={styles.inventoryList}>{items.map(item=><article className={styles.inventoryItem} key={item.id}><div className={styles.itemIcon}><PackageCheck size={19}/></div><div className={styles.itemName}><strong>{item.medicine.genericName}</strong>{item.medicine.strength&&<small>{item.medicine.strength}</small>}</div><div className={styles.itemQuantity}><strong>{item.quantity}</strong><span>units</span></div><div className={styles.itemUpdated}><span>Last updated</span><time>{item.lastUpdatedAt.toLocaleString('en-KE')}</time></div></article>)}</div>:<div className={styles.emptyState}><div className={styles.emptyIcon}><PackageCheck size={23}/></div><h3>No inventory reported yet</h3><p>Add your first medicine and stock quantity to prepare your facility listing.</p><Link href={`/facility/inventory?facilityId=${member.facilityId}`} className={styles.emptyAction}>Add inventory<ArrowRight size={15}/></Link></div>}
		</section>
	</div></main>;
}
