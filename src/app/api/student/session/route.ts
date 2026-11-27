import { NextResponse } from 'next/server';
import { getStudentId } from '@/lib/student-session';
import { sql } from '@/lib/db';
export async function GET(){const id=await getStudentId();if(!id)return NextResponse.json({student:null},{status:401});try{const rows=await sql`SELECT id,full_name FROM students WHERE id=${id}`;if(!rows.length)return NextResponse.json({student:null},{status:401});return NextResponse.json({student:rows[0]},{headers:{'Cache-Control':'no-store'}})}catch{return NextResponse.json({error:'Database unavailable'},{status:503})}}
