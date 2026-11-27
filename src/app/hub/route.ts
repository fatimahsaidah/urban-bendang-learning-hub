import { NextRequest,NextResponse } from 'next/server';
import { getStudentId } from '@/lib/student-session';
import { sql } from '@/lib/db';
import { hubTemplate } from '@/lib/hub-template';
export async function GET(req:NextRequest){const id=await getStudentId();if(!id)return NextResponse.redirect(new URL('/',req.url));try{const rows=await sql`SELECT full_name FROM students WHERE id=${id}`;if(!rows.length)return NextResponse.redirect(new URL('/',req.url));const escaped=String(rows[0].full_name).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));return new Response(hubTemplate.replace('{{STUDENT_NAME}}',escaped),{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})}catch{return new Response('Tidak dapat membuka hub. Semak sambungan Neon dan cuba semula.',{status:503})}}
