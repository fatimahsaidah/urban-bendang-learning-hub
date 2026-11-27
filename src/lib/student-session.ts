import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
const COOKIE='ubi_student_session';
function key(){const secret=process.env.AUTH_SECRET;if(!secret||secret.length<32)throw new Error('AUTH_SECRET must contain at least 32 characters');return new TextEncoder().encode(secret)}
const options={httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax' as const,path:'/'};
export async function createStudentSession(id:number|string){const token=await new SignJWT({role:'student'}).setProtectedHeader({alg:'HS256'}).setSubject(String(id)).setIssuedAt().setExpirationTime('8h').sign(key());(await cookies()).set(COOKIE,token,{...options,maxAge:28800})}
export async function getStudentId():Promise<string|null>{try{const token=(await cookies()).get(COOKIE)?.value;if(!token)return null;const {payload}=await jwtVerify(token,key(),{algorithms:['HS256']});return payload.role==='student'&&typeof payload.sub==='string'&&/^[1-9][0-9]*$/.test(payload.sub)?payload.sub:null}catch{return null}}
export async function clearStudentSession(){(await cookies()).set(COOKIE,'',{...options,maxAge:0})}
