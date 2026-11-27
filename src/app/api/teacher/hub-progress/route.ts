import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { teacherGuard } from '@/lib/guard';
export async function GET(){const denied=await teacherGuard();if(denied)return denied;try{const reports=await sql`SELECT s.id AS student_id,s.full_name,h.progress,h.updated_at FROM students s LEFT JOIN ubi_hub_progress h ON h.student_id=s.id ORDER BY s.full_name`;return NextResponse.json({reports},{headers:{'Cache-Control':'no-store'}})}catch{return NextResponse.json({error:'Tidak dapat membaca rekod. Jalankan database/setup.sql dalam Neon dan semak DATABASE_URL.'},{status:503})}}
