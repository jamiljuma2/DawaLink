'use client';

import {Eye,EyeOff} from 'lucide-react';
import {useId,useState,type InputHTMLAttributes} from 'react';
import styles from './password-field.module.css';

type Props=Omit<InputHTMLAttributes<HTMLInputElement>,'type'|'id'|'className'> & {
  label:string;
  hint?:string;
  inputClassName?:string;
  wrapperClassName?:string;
  variant?:'default'|'auth';
};

export default function PasswordField({label,hint,inputClassName='',wrapperClassName='',variant='default',...inputProps}:Props){
  const [visible,setVisible]=useState(false);
  const inputId=useId();
  return <div className={`${styles.field} ${wrapperClassName}`}>
    <label className={styles.label} htmlFor={inputId}>{label}{hint&&<small>{hint}</small>}</label>
    <div className={styles.control}>
      <input {...inputProps} id={inputId} className={`${inputClassName} ${variant==='auth'?styles.authInput:''}`} type={visible?'text':'password'}/>
      <button className={styles.toggle} type="button" aria-label={visible?'Hide password':'Show password'} aria-pressed={visible} aria-controls={inputId} title={visible?'Hide password':'Show password'} onClick={()=>setVisible(value=>!value)}>
        {visible?<EyeOff size={17} aria-hidden="true"/>:<Eye size={17} aria-hidden="true"/>}
      </button>
    </div>
  </div>;
}