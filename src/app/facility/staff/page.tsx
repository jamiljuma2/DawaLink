'use client';

import Link from 'next/link';
import {ArrowLeft,ArrowRight,Building2,ShieldCheck,UserRound,UserRoundPlus,UserRoundX,Users} from 'lucide-react';
import {useEffect,useState} from 'react';
import styles from './staff.module.css';

type Facility={id:string;name:string};
type Member={id:string;permission:string;user:{id:string;name:string;email:string;role:string}};

export default function Staff(){
	const [facilities,setFacilities]=useState<Facility[]>([]);
	const [facilityId,setFacilityId]=useState('');
	const [members,setMembers]=useState<Member[]>([]);
	const [email,setEmail]=useState('');
	const [permission,setPermission]=useState('INVENTORY');
	const [message,setMessage]=useState('');
	const [loading,setLoading]=useState(false);

	useEffect(()=>{fetch('/api/my/facilities').then(async response=>{if(response.ok)setFacilities(await response.json())})},[]);

	async function load(id:string){
		setFacilityId(id);
		setMessage('');
		if(!id){setMembers([]);return}
		setLoading(true);
		const response=await fetch('/api/facility/staff?facilityId='+encodeURIComponent(id));
		const data=await response.json();
		if(response.ok)setMembers(data);
		else setMessage(data.error||'Unable to load staff.');
		setLoading(false);
	}

	async function add(event:React.FormEvent<HTMLFormElement>){
		event.preventDefault();
		setMessage('');
		const response=await fetch('/api/facility/staff',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({facilityId,email,permission})});
		const data=await response.json();
		setMessage(response.ok?'Facility access assigned.':data.error||'Unable to assign access.');
		if(response.ok){setEmail('');await load(facilityId)}
	}

	async function remove(userId:string){
		const response=await fetch('/api/facility/staff',{method:'DELETE',headers:{'content-type':'application/json'},body:JSON.stringify({facilityId,userId})});
		const data=await response.json();
		setMessage(response.ok?'Facility access removed.':data.error||'Unable to remove access.');
		if(response.ok)await load(facilityId);
	}

	return <main className={styles.page}><div className="container">
		<Link href="/facility/dashboard" className={styles.back}><ArrowLeft size={15}/>Facility dashboard</Link>
		<header className={styles.header}><div className={styles.headerIcon}><Users size={22}/></div><div><span className={styles.eyebrow}>Team access</span><h1>Facility staff</h1><p>Invite existing DawaLink users to manage a facility.</p></div></header>

		<section className={styles.facilityPicker}><div className={styles.pickerHeading}><div className={styles.pickerIcon}><Building2 size={18}/></div><div><h2>Select a facility</h2><p>Choose which facility’s access you want to manage.</p></div></div><label className={styles.selectLabel}><span>Facility</span><select className="input" value={facilityId} onChange={event=>load(event.target.value)}><option value="">Choose facility</option>{facilities.map(facility=><option value={facility.id} key={facility.id}>{facility.name}</option>)}</select></label></section>

		{facilityId?<div className={styles.contentGrid}>
			<section className={styles.addPanel}><div className={styles.panelHeading}><div className={styles.panelIcon}><UserRoundPlus size={19}/></div><div><h2>Assign access</h2><p>Staff must already have a DawaLink account.</p></div></div><form className={styles.addForm} onSubmit={add}><label>Email address<input className="input" type="email" placeholder="name@example.com" value={email} onChange={event=>setEmail(event.target.value)} required/></label><label>Permission<select className="input" value={permission} onChange={event=>setPermission(event.target.value)}><option value="INVENTORY">Inventory staff</option><option value="ADMIN">Facility administrator</option></select></label><button className={styles.assignButton}>Assign access<ArrowRight size={16}/></button></form></section>
			<section className={styles.membersPanel}><div className={styles.membersHeader}><div><span className={styles.eyebrow}>People</span><h2>Current access</h2></div><span className={styles.memberCount}>{members.length}</span></div>{loading?<p className={styles.memberHint}>Loading facility access…</p>:members.length?<div className={styles.memberList}>{members.map(member=><article className={styles.memberRow} key={member.id}><div className={styles.avatar}><UserRound size={18}/></div><div className={styles.memberInfo}><strong>{member.user.name}</strong><small>{member.user.email}</small></div><span className={styles.permission}>{member.permission==='ADMIN'?'Administrator':'Inventory'}</span><button className={styles.removeButton} type="button" onClick={()=>remove(member.user.id)} aria-label={`Remove ${member.user.name}`} title="Remove access"><UserRoundX size={17}/></button></article>)}</div>:<div className={styles.noMembers}><Users size={21}/><p>No staff access assigned yet.</p></div>}</section>
		</div>:<section className={styles.selectPrompt}><div><ShieldCheck size={24}/></div><h2>Choose a facility to continue</h2><p>Facility access and team members will appear here after you select a facility above.</p></section>}
		{message&&<p className={styles.message} role="status">{message}</p>}
	</div></main>;
}
