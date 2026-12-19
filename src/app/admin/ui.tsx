'use client';

import {useEffect,useState} from 'react';
import {Building2,Check,Clock3,Flag,Pill,ShieldCheck,Users} from 'lucide-react';
import styles from './admin.module.css';

type Facility={id:string;name:string;status:string;county:string;town:string;facilityType:string;_count:{memberships:number;inventory:number}};
type Report={id:string;details:string;createdAt:string;facility:{name:string;county:string;town:string}};
type FacilityStatusCount={status:string;count:number};
type ActivityDay={date:string;label:string;count:number};
type Stats={facilities:number;users:number;medicines:number;openReports:number;pending:number;facilityStatuses:FacilityStatusCount[];inventoryActivity:ActivityDay[]};
type Medicine={genericName:string;brandName:string;strength:string;dosageForm:string;activeIngredient:string;category:string;aliases:string};

export default function AdminConsole(){
	const [facilities,setFacilities]=useState<Facility[]>([]);
	const [reports,setReports]=useState<Report[]>([]);
	const [stats,setStats]=useState<Stats|null>(null);
	const [message,setMessage]=useState('');
	const [email,setEmail]=useState('');
	const [facilityId,setFacilityId]=useState('');
	const [permission,setPermission]=useState('INVENTORY');
	const [medicine,setMedicine]=useState<Medicine>({genericName:'',brandName:'',strength:'',dosageForm:'',activeIngredient:'',category:'',aliases:''});

	async function load(){
		const [facilityResponse,reportResponse,statsResponse]=await Promise.all([fetch('/api/admin/facilities'),fetch('/api/admin/reports'),fetch('/api/admin/overview')]);
		if(facilityResponse.ok)setFacilities(await facilityResponse.json());
		if(reportResponse.ok)setReports(await reportResponse.json());
		if(statsResponse.ok)setStats(await statsResponse.json());
	}
	useEffect(()=>{load()},[]);

	async function request(url:string,method:string,body:unknown){
		const response=await fetch(url,{method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
		const data=await response.json();
		setMessage(response.ok?'Saved successfully.':data.error?.formErrors?.join(', ')||data.error||'Request failed.');
		if(response.ok)await load();
	}

	const metrics=[
		{label:'Facilities',value:stats?.facilities??'—',icon:Building2,tone:styles.green},
		{label:'Pending review',value:stats?.pending??'—',icon:Clock3,tone:styles.amber},
		{label:'Users',value:stats?.users??'—',icon:Users,tone:styles.blue},
		{label:'Medicines',value:stats?.medicines??'—',icon:Pill,tone:styles.teal},
		{label:'Open reports',value:stats?.openReports??'—',icon:Flag,tone:styles.red},
	];
	const statusChart=[
		{status:'PENDING',label:'Pending',count:stats?.facilityStatuses.find(item=>item.status==='PENDING')?.count??0,tone:styles.chartPending},
		{status:'APPROVED',label:'Approved',count:stats?.facilityStatuses.find(item=>item.status==='APPROVED')?.count??0,tone:styles.chartApproved},
		{status:'REJECTED',label:'Rejected',count:stats?.facilityStatuses.find(item=>item.status==='REJECTED')?.count??0,tone:styles.chartRejected},
		{status:'SUSPENDED',label:'Suspended',count:stats?.facilityStatuses.find(item=>item.status==='SUSPENDED')?.count??0,tone:styles.chartSuspended},
	];
	const maxActivity=Math.max(1,...(stats?.inventoryActivity.map(day=>day.count)??[]));

	return <div className={styles.console}>
		<div className={styles.metrics}>{metrics.map(({label,value,icon:Icon,tone})=><article className={styles.metric} key={label}><span className={`${styles.metricIcon} ${tone}`}><Icon size={18}/></span><div><span className={styles.metricLabel}>{label}</span><strong>{value}</strong></div></article>)}</div>
		{message&&<p className={message==='Saved successfully.'?styles.success:styles.error} role="status">{message}</p>}
		<div className={styles.chartsGrid}>
			<section className={styles.chartCard} aria-labelledby="facility-status-chart-title"><header className={styles.chartHeader}><div><span className={styles.eyebrow}>Network overview</span><h2 id="facility-status-chart-title">Facility status</h2></div><strong>{stats?.facilities??'—'}<small>total</small></strong></header>{stats?<><div className={styles.statusBar} role="img" aria-label={statusChart.map(item=>`${item.count} ${item.label.toLowerCase()}`).join(', ')}>{statusChart.filter(item=>item.count>0).map(item=><span key={item.status} className={item.tone} style={{width:`${stats.facilities?item.count/stats.facilities*100:0}%`}} title={`${item.label}: ${item.count}`}/>)}</div><div className={styles.chartLegend}>{statusChart.map(item=><div key={item.status}><i className={item.tone}/><span>{item.label}</span><strong>{item.count}</strong></div>)}</div></>:<div className={styles.chartLoading}>Loading facility data…</div>}</section>
			<section className={styles.chartCard} aria-labelledby="inventory-activity-chart-title"><header className={styles.chartHeader}><div><span className={styles.eyebrow}>Last seven days</span><h2 id="inventory-activity-chart-title">Inventory updates</h2></div><strong>{stats?.inventoryActivity.reduce((sum,day)=>sum+day.count,0)??'—'}<small>updates</small></strong></header>{stats?<div className={styles.activityChart} role="img" aria-label="Daily inventory update counts for the last seven days">{stats.inventoryActivity.map(day=><div className={styles.activityColumn} key={day.date}><span className={styles.activityValue}>{day.count}</span><div className={styles.activityTrack}><span className={styles.activityBar} style={{height:`${Math.max(day.count?5:2,day.count/maxActivity*104)}px`}}/></div><span className={styles.activityLabel}>{day.label}</span></div>)}</div>:<div className={styles.chartLoading}>Loading inventory activity…</div>}</section>
		</div>

		<section className={styles.section}>
			<header className={styles.sectionHeader}><div><span className={styles.eyebrow}>Review queue</span><h2>Facility applications</h2><p>Approve facilities before their stock appears in public search.</p></div><span className={styles.count}>{facilities.length}</span></header>
			{facilities.length?<div className={styles.facilityList}>{facilities.map(facility=>{const transitions=facility.status==='PENDING'?[{status:'APPROVED',label:'Approve'},{status:'REJECTED',label:'Reject'}]:facility.status==='APPROVED'?[{status:'SUSPENDED',label:'Suspend'}]:facility.status==='SUSPENDED'?[{status:'APPROVED',label:'Reinstate'}]:[{status:'PENDING',label:'Reopen application'}];return <article className={styles.facilityRow} key={facility.id}><div className={styles.facilityIcon}><Building2 size={19}/></div><div className={styles.facilityDetails}><strong>{facility.name}</strong><span>{facility.facilityType} · {facility.town}, {facility.county}</span><small>{facility._count.memberships} team members · {facility._count.inventory} stock records</small></div><span className={`${styles.status} ${facility.status==='APPROVED'?styles.statusApproved:facility.status==='PENDING'?styles.statusPending:styles.statusMuted}`}>{facility.status}</span><div className={styles.facilityActions}>{transitions.map(({status,label})=><button className={status==='APPROVED'?styles.approveButton:styles.statusButton} key={status} onClick={()=>request('/api/admin/facilities','PATCH',{facilityId:facility.id,status})}>{status==='APPROVED'&&<Check size={14}/>}<span>{label}</span></button>)}</div></article>})}</div>:<div className={styles.empty}>No facility applications yet.</div>}
		</section>

		<div className={styles.toolsGrid}>
			<section className={styles.section}>
				<header className={styles.sectionHeader}><div><span className={styles.eyebrow}>Medicine data</span><h2>Catalog</h2><p>Add a verified medicine to public search.</p></div><span className={styles.sectionIcon}><Pill size={18}/></span></header>
				<form className={styles.formGrid} onSubmit={event=>{event.preventDefault();request('/api/admin/medicines','POST',{...medicine,aliases:medicine.aliases.split(',').map(alias=>alias.trim()).filter(Boolean),verified:true})}}>
					{([['Generic name','genericName'],['Brand name','brandName'],['Active ingredient','activeIngredient'],['Strength','strength'],['Dosage form','dosageForm'],['Category','category'],['Aliases (comma separated)','aliases']] as const).map(([label,key])=><label className={key==='aliases'?styles.formWide:''} key={key}>{label}<input className="input" required={key==='genericName'} value={medicine[key]} onChange={event=>setMedicine({...medicine,[key]:event.target.value})}/></label>)}
					<button className={styles.primaryButton}><Pill size={16}/>Add verified medicine</button>
				</form>
			</section>

			<section className={styles.section}>
				<header className={styles.sectionHeader}><div><span className={styles.eyebrow}>Team permissions</span><h2>Assign facility access</h2><p>Grant an existing account access to one facility.</p></div><span className={styles.sectionIcon}><ShieldCheck size={18}/></span></header>
				<form className={styles.accessForm} onSubmit={event=>{event.preventDefault();request('/api/admin/memberships','POST',{email,facilityId,permission})}}>
					<label>User email<input className="input" type="email" placeholder="Existing user email" value={email} onChange={event=>setEmail(event.target.value)} required/></label>
					<label>Facility<select className="input" value={facilityId} onChange={event=>setFacilityId(event.target.value)} required><option value="">Select facility</option>{facilities.map(facility=><option value={facility.id} key={facility.id}>{facility.name}</option>)}</select></label>
					<label>Permission<select className="input" value={permission} onChange={event=>setPermission(event.target.value)}><option value="INVENTORY">Inventory staff</option><option value="ADMIN">Facility administrator</option></select></label>
					<button className={styles.primaryButton}>Assign access</button>
				</form>
			</section>
		</div>

		<section className={styles.section}>
			<header className={styles.sectionHeader}><div><span className={styles.eyebrow}>Quality and accuracy</span><h2>Stock discrepancy reports</h2><p>Review user reports about inaccurate availability.</p></div><span className={styles.count}>{reports.length}</span></header>
			{reports.length?<div className={styles.reportList}>{reports.map(report=><article className={styles.reportRow} key={report.id}><div className={styles.reportIcon}><Flag size={17}/></div><div className={styles.reportDetails}><strong>{report.facility.name}</strong><span>{report.facility.town}, {report.facility.county}</span><p>{report.details}</p><time>{new Date(report.createdAt).toLocaleString('en-KE')}</time></div><div className={styles.reportActions}><button onClick={()=>request('/api/admin/reports','PATCH',{reportId:report.id,status:'REVIEWED'})}>Mark reviewed</button><button onClick={()=>request('/api/admin/reports','PATCH',{reportId:report.id,status:'DISMISSED'})}>Dismiss</button></div></article>)}</div>:<div className={styles.empty}>No open stock reports.</div>}
		</section>
	</div>;
}
