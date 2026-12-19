import { sql } from '@/lib/db';
import { getStudentId } from '@/lib/student-session';
export const dynamic = 'force-dynamic';
const gameIds = ['strike','journey','detektif','water','tycoon','rescue'];
function response(data: unknown, status=200, cookie?: string) {
  const headers: Record<string,string> = {'Content-Type':'application/json','Cache-Control':'no-store'};
  if(cookie) headers['Set-Cookie']=cookie;
  return new Response(JSON.stringify(data), {status,headers});
}
function validWorksheets(w: any) {
  return w===undefined || (w && typeof w==='object' && !Array.isArray(w)
    && Object.entries(w).every(([id,v]:[string,any])=>['benih','cahaya','cahaya-v2','makanan'].includes(id)
      && v && typeof v==='object' && typeof v.checked==='boolean'
      && Array.isArray(v.answers) && v.answers.length===3
      && v.answers.every((a:unknown)=>typeof a==='string'&&a.length<=600)
      && v.answers.slice(0,2).every((a:string)=>['','0','1','2'].includes(a))));
}
function valid(p: any) {
  const short=(s: unknown,n: number)=>typeof s==='string'&&s.length<=n;
  return p&&typeof p==='object'&&!Array.isArray(p)&&p.done&&typeof p.done==='object'&&!Array.isArray(p.done)
    &&Object.entries(p.done).every(([k,v])=>gameIds.includes(k)&&short(v,100))
    &&validWorksheets(p.worksheets)&&short(p.reflection,1500)&&short(p.height,20)&&short(p.observation,1500)
    &&Array.isArray(p.checks)&&p.checks.length===3&&p.checks.every((x: unknown)=>typeof x==='boolean')
    &&Array.isArray(p.notes)&&p.notes.length<=500&&p.notes.every((n:any)=>n&&short(n.height,20)&&Number.isFinite(Number(n.height))&&Number(n.height)>=0&&Number(n.height)<=500&&short(n.text,1500));
}
async function handle(request: Request, write: boolean) {
  const studentId=await getStudentId();
  if(!studentId)return response({error:'SESSION_EXPIRED',message:'Sila masuk semula sebagai murid.'},401);
  if(write) {
    if(request.headers.get('origin')!==new URL(request.url).origin) return response({error:'FORBIDDEN'},403);
    if(!request.headers.get('content-type')?.includes('application/json'))return response({error:'JSON_REQUIRED'},415);
    if(Number(request.headers.get('content-length')||0)>1000000)return response({error:'TOO_LARGE'},413);
  }

  try {

    if(!write) {
      const rows=await sql`SELECT progress FROM ubi_hub_progress WHERE student_id=${studentId}`;
      return response({progress:rows[0]?.progress??null},200);
    }
    const raw=await request.text();
    if(raw.length>1000000)return response({error:'TOO_LARGE'},413);
    let p;try{p=JSON.parse(raw)}catch{return response({error:'INVALID_JSON'},400)}
    if(!valid(p))return response({error:'INVALID_PROGRESS'},400);
    const worksheets=Object.fromEntries(Object.entries(p.worksheets||{}).map(([id,v]:[string,any])=>[id,{answers:v.answers,checked:v.checked}]));
    const clean={worksheets,done:p.done,reflection:p.reflection,height:p.height,observation:p.observation,checks:p.checks,notes:p.notes.map((n:any)=>({height:n.height,text:n.text}))};
    await sql`INSERT INTO ubi_hub_progress (student_id,progress) VALUES (${studentId},${JSON.stringify(clean)}::jsonb) ON CONFLICT (student_id) DO UPDATE SET progress=EXCLUDED.progress,updated_at=NOW()`;
    return response({saved:true},200);
  } catch {
    // Never include database credentials or raw query errors in responses/logs.
    return response({error:'DATABASE_UNAVAILABLE',message:'Rekod belum dapat disimpan ke Neon. Cuba lagi.'},503);
  }
}
export function GET(request: Request){return handle(request,false)}
export function PUT(request: Request){return handle(request,true)}
