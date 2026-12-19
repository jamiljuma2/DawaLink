'use client';

import Link from 'next/link';import {useEffect,useState} from 'react';
import {ArrowLeft,ArrowRight,Building2,CalendarDays,PackageCheck,PackagePlus} from 'lucide-react';
import styles from './inventory.module.css';

type Facility={id:string;name:string;status:string};
type Medicine={id:string;genericName:string;brandName:string|null;strength:string|null;dosageForm:string|null};
type Item={id:string;quantity:number;lowStockThreshold:number;available:boolean;medicine:Medicine;lastUpdatedAt:string;expiryDate:string|null};

export default function Inventory(){
	const [facilities,setFacilities]=useState<Facility[]>([]);
	const [facilityId,setFacilityId]=useState('');
	const [items,setItems]=useState<Item[]>([]);
	const [medicines,setMedicines]=useState<Medicine[]>([]);
	const [medicineId,setMedicineId]=useState('');
	const [quantity,setQuantity]=useState('');
	const [threshold,setThreshold]=useState('5');
	const [expiryDate,setExpiryDate]=useState('');
	const [error,setError]=useState('');
	const [message,setMessage]=useState('');
	const [loading,setLoading]=useState(false);

	useEffect(()=>{
		fetch('/api/my/facilities').then(async response=>response.ok?setFacilities(await response.json()):setError('Sign in with your facility account.'));
		fetch('/api/medicines').then(async response=>response.ok&&setMedicines(await response.json()));
	},[]);

	async function load(id:string){
		setFacilityId(id);
		setError('');
		if(!id){setItems([]);return}
		setLoading(true);
		const response=await fetch('/api/inventory?facilityId='+encodeURIComponent(id));
		const data=await response.json();
		if(response.ok)setItems(data);
		else setError(data.error||'Unable to load inventory.');
		setLoading(false);
	}

	async function save(event:React.FormEvent<HTMLFormElement>){
		event.preventDefault();
		setError('');
		setMessage('');
		const response=await fetch('/api/inventory',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({facilityId,medicineId,quantity:Number(quantity),lowStockThreshold:Number(threshold),expiryDate:expiryDate||undefined,available:Number(quantity)>0})});
		const data=await response.json();
		if(!response.ok){setError(data.error||'Unable to save inventory.');return}
		setQuantity('');
		setExpiryDate('');
		await load(facilityId);
		setMessage('Inventory updated and recorded in the activity log.');
	}

	const selectedFacility=facilities.find(facility=>facility.id===facilityId);

	return <main className={styles.page}><div className="container">
		<Link href="/facility/dashboard" className={styles.back}><ArrowLeft size={15}/>Facility dashboard</Link>
		<header className={styles.header}><div className={styles.headerIcon}><PackageCheck size={22}/></div><div><span className={styles.eyebrow}>Facility workspace</span><h1>Inventory management</h1><p>Keep medicine quantities and expiry details up to date.</p></div></header>

		<section className={styles.facilityPicker}><div className={styles.pickerHeading}><div className={styles.pickerIcon}><Building2 size={18}/></div><div><h2>Choose a facility</h2><p>Select the location whose inventory you want to update.</p></div></div><label className={styles.selectLabel}><span>Facility</span><select className="input" value={facilityId} onChange={event=>load(event.target.value)}><option value="">Choose your facility</option>{facilities.map(facility=><option key={facility.id} value={facility.id}>{facility.name} · {facility.status}</option>)}</select></label></section>

		{facilityId&&<>
			<div className={styles.summary}><div><span>Facility</span><strong>{selectedFacility?.name}</strong></div><div><span>Medicine records</span><strong>{items.length}</strong></div><div><span>Status</span><strong>{selectedFacility?.status}</strong></div></div>
			<div className={styles.workspaceGrid}>
				<section className={styles.formPanel}><div className={styles.panelHeading}><div className={styles.panelIcon}><PackagePlus size={19}/></div><div><h2>Add or update stock</h2><p>Saving an existing medicine updates its current record.</p></div></div><form className={styles.stockForm} onSubmit={save}>
					<label className={styles.fullWidth}>Catalog medicine<select className="input" value={medicineId} onChange={event=>setMedicineId(event.target.value)} required><option value="">Select a medicine</option>{medicines.map(medicine=><option key={medicine.id} value={medicine.id}>{medicine.genericName} {medicine.strength||''} {medicine.dosageForm||''}</option>)}</select></label>
					<label>Quantity<input className="input" type="number" min="0" value={quantity} onChange={event=>setQuantity(event.target.value)} required/></label>
					<label>Low-stock threshold<input className="input" type="number" min="0" value={threshold} onChange={event=>setThreshold(event.target.value)} required/></label>
					<label className={styles.fullWidth}>Expiry date<input className="input" type="date" value={expiryDate} onChange={event=>setExpiryDate(event.target.value)}/></label>
					{error&&<p className={styles.error} role="alert">{error}</p>}
					{message&&<p className={styles.success} role="status">{message}</p>}
					<button className={styles.saveButton}>Save stock update<ArrowRight size={16}/></button>
				</form></section>

				<section className={styles.recordsPanel}><div className={styles.recordsHeader}><div><span className={styles.eyebrow}>Stock overview</span><h2>Current records</h2></div><span className={styles.recordCount}>{items.length}</span></div>
					{loading?<p className={styles.recordsHint}>Loading inventory…</p>:items.length?<div className={styles.recordsList}>{items.map(item=>{const state=item.quantity===0?'Out of stock':item.quantity<=item.lowStockThreshold?'Low stock':item.available?'Available':'Unavailable';const stateClass=state==='Available'?styles.available:state==='Low stock'?styles.lowStock:styles.unavailable;return <article className={styles.record} key={item.id}><div className={styles.recordIcon}><PackageCheck size={18}/></div><div className={styles.recordName}><strong>{item.medicine.genericName}</strong><small>{[item.medicine.strength,item.medicine.dosageForm].filter(Boolean).join(' · ')||'Catalog medicine'}</small></div><div className={styles.recordMeta}><strong>{item.quantity}</strong><span>units</span></div><span className={`${styles.stockStatus} ${stateClass}`}>{state}</span><div className={styles.expiry}><CalendarDays size={13}/>{item.expiryDate?`Expires ${new Date(item.expiryDate).toLocaleDateString('en-KE')}`:'No expiry date'}</div></article>})}</div>:<div className={styles.emptyState}><div><PackageCheck size={22}/></div><h3>No stock records yet</h3><p>Add a catalog medicine and its current quantity to start reporting availability.</p></div>}
				</section>
			</div>
		</>}
		{!facilityId&&<section className={styles.selectPrompt}><div><PackageCheck size={24}/></div><h2>Select a facility to view its stock</h2><p>Once selected, you can add medicine quantities and review existing inventory records.</p></section>}
	</div></main>;
}
