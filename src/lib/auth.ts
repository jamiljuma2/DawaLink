import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db';
export type Session={userId:string;role:'PATIENT'|'FACILITY_ADMIN'|'FACILITY_STAFF'|'NATIONAL_ADMIN'};
function secret(){const s=process.env.NEXTAUTH_SECRET;if(!s)throw new Error('NEXTAUTH_SECRET is required');return s;}
export function signSession(session:Session){const payload=Buffer.from(JSON.stringify({...session,exp:Date.now()+7*864e5})).toString('base64url');return `${payload}.${createHmac('sha256',secret()).update(payload).digest('base64url')}`;}
export async function getSession():Promise<Session|null>{const token=(await cookies()).get('session')?.value;if(!token)return null;const [p,sig]=token.split('.');if(!p||!sig)return null;const expected=createHmac('sha256',secret()).update(p).digest();let got:Buffer;try{got=Buffer.from(sig,'base64url')}catch{return null}if(got.length!==expected.length||!timingSafeEqual(got,expected))return null;try{const data=JSON.parse(Buffer.from(p,'base64url').toString());if(data.exp<Date.now())return null;return{userId:data.userId,role:data.role}}catch{return null}}
export async function requireFacilityAccess(facilityId:string){const session=await getSession();if(!session||!['FACILITY_ADMIN','FACILITY_STAFF'].includes(session.role))throw new Error('Unauthorized');const membership=await db.membership.findFirst({where:{userId:session.userId,facilityId}});if(!membership)throw new Error('Forbidden');return session;}
