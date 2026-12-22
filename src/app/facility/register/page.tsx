'use client';

import Link from 'next/link';
import {useState} from 'react';
import {counties} from '@/lib/kenya';
import PasswordField from '@/components/password-field';
import Brand from '@/components/brand';

export default function FacilityRegistration(){
	const [error,setError]=useState('');

	async function submit(e:React.FormEvent<HTMLFormElement>){
		e.preventDefault();
		setError('');
		const form=new FormData(e.currentTarget);
		const body:Record<string,string|number>=Object.fromEntries(form) as Record<string,string|number>;
		for(const key of ['latitude','longitude']){
			if(body[key]==='')delete body[key];
			else if(body[key]!==undefined)body[key]=Number(body[key]);
		}
		const response=await fetch('/api/auth/register-facility',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
		const result=await response.json();
		if(response.ok)location.href='/facility/dashboard';
		else setError(result.error?.formErrors?.join(', ')||result.error||'Unable to register facility.');
	}

	return <main className="facility-signup-page"><div className="facility-signup-container">
		<div className="facility-signup-topbar"><Brand width={190}/><Link href="/register" className="facility-signup-back">← Back to account type</Link></div>
		<header className="facility-signup-header"><span>Healthcare facility</span><h1>Create a facility account</h1><p>Set up administrator access and submit your facility for review.</p></header>
		<form className="facility-signup-form" onSubmit={submit}>
			<section className="facility-signup-section"><h2>Administrator account</h2><div className="facility-signup-fields">
				<label>Full name<input className="input" name="ownerName" autoComplete="name" required minLength={2}/></label>
				<label>Email<input className="input" name="email" type="email" autoComplete="email" required/></label>
				<PasswordField label="Password" hint="At least 12 characters" wrapperClassName="facility-field-wide" inputClassName="input" name="password" autoComplete="new-password" minLength={12} required/>
			</div></section>
			<section className="facility-signup-section"><h2>Facility details</h2><div className="facility-signup-fields">
				<label>Facility name<input className="input" name="facilityName" required/></label>
				<label>Facility type<input className="input" name="facilityType" placeholder="Clinic, pharmacy, hospital" required/></label>
				<label>Phone<input className="input" name="phone" type="tel" autoComplete="tel" required/></label>
				<label>Facility email <small>Optional</small><input className="input" name="facilityEmail" type="email"/></label>
				<label className="facility-field-wide">Street address<input className="input" name="address" autoComplete="street-address" required/></label>
				<label>County<select className="input" name="county" required defaultValue=""><option value="" disabled>Select county</option>{counties.map(county=><option key={county}>{county}</option>)}</select></label>
				<label>Subcounty<input className="input" name="subcounty" required/></label>
				<label>Town<input className="input" name="town" required/></label>
				<label>Latitude <small>Optional</small><input className="input" type="number" step="any" min="-5" max="5" name="latitude" placeholder="e.g. -1.2864"/></label>
				<label>Longitude <small>Optional</small><input className="input" type="number" step="any" min="33" max="42" name="longitude" placeholder="e.g. 36.8172"/></label>
			</div></section>
			<p className="facility-review-note">Your account is ready immediately. The facility will remain pending until an administrator reviews it.</p>
			{error&&<p className="facility-signup-error" role="alert">{error}</p>}
			<button className="facility-signup-submit">Create facility account</button>
		</form>
	</div></main>;
}
