import { NextRequest,NextResponse } from 'next/server';
import { clearStudentSession } from '@/lib/student-session';
export async function POST(req:NextRequest){if(req.headers.get('origin')!==new URL(req.url).origin)return NextResponse.json({error:'Forbidden'},{status:403});await clearStudentSession();return NextResponse.json({ok:true})}
