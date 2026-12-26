"use client";
import { useHubLanguage } from "@/components/HubLanguage";
import Link from "next/link";
import Image from "next/image";
import HubReports from "@/components/HubReports";
import SusDashboard from "@/components/SusDashboard";
import {useEffect,useState} from 'react';
type Topic={id:string;title:string;description:string;content:string;image_url:string|null;icon:string;display_order:number;is_published:boolean;quiz_title?:string;quiz_published?:boolean;activity_title?:string;activity_instructions?:string;drive_url?:string;activity_published?:boolean};
type Report={student_id:number;full_name:string;topic_id:string|null;topic_title:string|null;progress_percentage:number|null;is_completed:boolean|null;quiz_title:string|null;correct_answers:number|null;total_questions:number|null;score_percentage:number|null;attempted_at:string|null;activity_title:string|null;is_submitted:boolean|null;confirmed_at:string|null};
const blank={id:'',title:'',description:'',content:'',image_url:'',icon:'📘',display_order:0,is_published:false,quiz_title:'Topic Quiz',quiz_published:false,questions_text:'',activity_title:'Topic Activity',activity_instructions:'',drive_url:'',activity_published:false};
export default function Dashboard({susSheetConfigured}:{susSheetConfigured:boolean}){
  const { t: ui, language } = useHubLanguage();
const [tab,T]=useState('overview'),[topics,S]=useState<Topic[]>([]),[reports,R]=useState<Report[]>([]),[form,F]=useState<typeof blank|null>(null),[msg,M]=useState(''),[search,Q]=useState(''),[busy,B]=useState(false);
async function load(){const [a,b]=await Promise.all([fetch('/api/teacher/topics'),fetch('/api/teacher/reports')]);if(a.ok)S((await a.json()).topics||[]);if(b.ok)R((await b.json()).reports||[])}useEffect(()=>{void load()},[]);
async function edit(t?:Topic){M('');if(!t){F({...blank});return}F({...blank,id:t.id,title:t.title,description:t.description,content:t.content,image_url:t.image_url||'',icon:t.icon||'📘',display_order:t.display_order,is_published:t.is_published,quiz_title:t.quiz_title||ui("Kuiz Topik", "Topic Quiz"),quiz_published:!!t.quiz_published,activity_title:t.activity_title||ui("Aktiviti Topik", "Topic Activity"),activity_instructions:t.activity_instructions||'',drive_url:t.drive_url||'',activity_published:!!t.activity_published});const r=await fetch('/api/teacher/topics/'+encodeURIComponent(t.id)),d=await r.json();const qs=(d.questions||[]).map((q:{question:string;options:{value:string;label:string}[];correct_answer:string})=>q.question+'\n'+q.options.map(o=>o.value+'|'+o.label).join('\n')+'\n'+q.correct_answer).join('\n---\n');F(c=>c&&c.id===t.id?{...c,questions_text:qs}:c)}
async function save(e:React.FormEvent){e.preventDefault();if(!form)return;B(true);M('');try{const r=await fetch('/api/teacher/topics',{method:form.id&&topics.some(t=>t.id===form.id)?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)}),d=await r.json();if(!r.ok)throw new Error(d.error||ui("Tidak dapat disimpan.", "Could not save"));F(null);M(ui("Berjaya disimpan.", "Saved successfully."));await load()}catch(e){M(e instanceof Error?e.message:ui("Tidak dapat disimpan.", "Could not save"))}finally{B(false)}}
async function del(id:string){if(!confirm(ui("Padam topik, kuiz dan aktiviti ini? Tindakan ini tidak boleh dibuat asal.", "Delete this topic, quiz and activity? This cannot be undone.")))return;const r=await fetch('/api/teacher/topics/'+encodeURIComponent(id),{method:'DELETE'}),d=await r.json();M(r.ok?ui("Berjaya dipadam.", "Deleted."):d.error||ui("Tidak dapat dipadam.", "Could not delete"));if(r.ok)await load()}
async function logout(){await fetch('/api/teacher/logout',{method:'POST'});location.href='/teacher/login'}
const filtered=reports.filter(r=>r.full_name.toLowerCase().includes(search.toLowerCase()));const students=new Set(reports.map(r=>r.student_id)).size;const attempts=reports.filter(r=>r.score_percentage!==null);const avg=attempts.length?Math.round(attempts.reduce((n,r)=>n+Number(r.score_percentage||0),0)/attempts.length):0;
function csv(){const rows=[[ui("Murid", "Student"),ui("Topik", "Topic"),ui("Bacaan selesai", "Reading completed"),ui("Kuiz", "Quiz"),ui("Betul", "Correct"),ui("Jumlah", "Total"),ui("Markah %", "Score %"),ui("Tarikh kuiz", "Quiz date"),ui("Aktiviti", "Activity"),ui("Disahkan", "Confirmed"),ui("Tarikh pengesahan", "Confirmation date")],...filtered.map(r=>[r.full_name,r.topic_title||r.topic_id||'',r.is_completed?ui("Ya", "Yes"):ui("Tidak", "No"),r.quiz_title||'',r.correct_answers??'',r.total_questions??'',r.score_percentage??'',r.attempted_at||'',r.activity_title||'',r.is_submitted?ui("Ya", "Yes"):ui("Tidak", "No"),r.confirmed_at||''])];const s=rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n'),url=URL.createObjectURL(new Blob([s],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='microteaching-reports.csv';a.click();URL.revokeObjectURL(url)}
return <main className='container py-8'><header className='mb-8 flex flex-wrap items-center justify-between gap-4'><div><p className='text-sm font-bold uppercase text-[var(--purple)]'>Urban Bendang Innovators</p><h1 className='text-3xl font-bold'>{ui("Dashboard Guru", "Teacher Dashboard")}</h1><p className='muted mt-2'>{ui("Urus bahan pembelajaran dan pantau kemajuan murid.", "Manage content and monitor student progress.")}</p></div><div className='flex gap-2'><Link href='/' className='secondary'>{ui("Paparan murid", "Student view")}</Link><button className='secondary' onClick={()=>void logout()}>{ui("Log keluar", "Log out")}</button></div></header><nav className='mb-6 flex flex-wrap gap-2'>{[['overview',ui("Ringkasan", "Overview")],['topics',ui("Topik, kuiz dan aktiviti", "Topics, quizzes & activities")],['reports',ui("Laporan murid", "Student reports")],['hub',ui("Kemajuan Bendang", "Rice Field Progress")],['sus',ui("Kebolehgunaan SUS", "SUS usability")],['rph',ui('RPH','Lesson Plan')]].map(([v,l])=><button key={v} onClick={()=>{T(v);F(null)}} className={tab===v?'btn':'secondary'}>{l}</button>)}</nav>{msg&&<p className='mb-5 rounded-xl bg-[var(--lilac)] p-3 text-sm'>{msg}</p>}
{tab === 'overview' && (
  <div className="mb-6 grid gap-4 sm:grid-cols-2">
    {[
      [ui("Murid", "Students"), students],
      [ui("Topik diterbitkan", "Published Topics"), topics.filter(t => t.is_published).length],
    ].map(([label, value]) => (
      <div key={String(label)} className="panel p-5">
        <p className="muted text-sm">{label}</p>
        <p className="mt-2 text-3xl font-bold">{value}</p>
      </div>
    ))}
  </div>
)}
{tab==='topics'&&(!form?<section className='panel p-5'><div className='mb-5 flex flex-wrap items-center justify-between'><div><h2 className='text-xl font-bold'>{ui("Urus topik", "Manage topics")}</h2><p className='muted text-sm'>{ui("Murid hanya dapat melihat kandungan yang diterbitkan.", "Only published content is visible to students.")}</p></div><button className='btn' onClick={()=>void edit()}>{ui("+ Tambah topik", "+ Add topic")}</button></div>{topics.length===0?<p className='muted py-6'>{ui("Tiada topik lagi.", "No topics yet.")}</p>:<div className='space-y-3'>{topics.map(t=><div key={t.id} className='flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] p-4'><div><strong>{t.icon} {t.title}</strong> <span className='pill'>{t.is_published?ui("Diterbitkan", "Published"):ui("Draf", "Draft")}</span><p className='muted mt-1 text-sm'>{t.description}</p><p className='muted text-xs'>{ui("Kuiz: ", "Quiz: ")}{t.quiz_title||'—'}{ui(" · Aktiviti: ", " · Activity: ")}{t.activity_title||'—'}</p></div><div className='flex gap-2'><button className='secondary' onClick={()=>void edit(t)}>{ui("Sunting", "Edit")}</button><button className='secondary' onClick={()=>void del(t.id)}>{ui("Padam", "Delete")}</button></div></div>)}</div>}</section>:<section className='panel p-5 md:p-7'><div className='mb-5 flex justify-between'><h2 className='text-xl font-bold'>{form.id&&topics.some(t=>t.id===form.id)?ui("Sunting topik", "Edit topic"):ui("Tambah topik", "Add topic")}</h2><button className='secondary' onClick={()=>F(null)}>{ui("Batal", "Cancel")}</button></div><form onSubmit={save} className='space-y-5'><div className='grid gap-4 md:grid-cols-2'><div><label className='label'>{ui("ID topik (huruf kecil, angka, sempang)", "Topic ID (lowercase, numbers, hyphens)")}</label><input className='field' value={form.id} onChange={e=>F({...form,id:e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,'-')})} disabled={topics.some(t=>t.id===form.id)} required/></div><div><label className='label'>{ui("Tajuk", "Title")}</label><input className='field' value={form.title} onChange={e=>F({...form,title:e.target.value})} required/></div><div><label className='label'>{ui("Penerangan ringkas", "Short description")}</label><input className='field' value={form.description} onChange={e=>F({...form,description:e.target.value})}/></div><div><label className='label'>{ui("Emoji ikon", "Icon emoji")}</label><input className='field' value={form.icon} onChange={e=>F({...form,icon:e.target.value})}/></div><div><label className='label'>{ui("URL gambar atau bahan (pilihan)", "Image/resource URL (optional)")}</label><input className='field' type='url' value={form.image_url} onChange={e=>F({...form,image_url:e.target.value})}/></div><div><label className='label'>{ui("Susunan paparan", "Display order")}</label><input className='field' type='number' value={form.display_order} onChange={e=>F({...form,display_order:Number(e.target.value)})}/></div></div><div><label className='label'>{ui("Kandungan pembelajaran", "Lesson content")}</label><textarea className='field min-h-40' value={form.content} onChange={e=>F({...form,content:e.target.value})}/></div><label className='flex gap-3'><input type='checkbox' checked={form.is_published} onChange={e=>F({...form,is_published:e.target.checked})}/>{ui(" Terbitkan topik", " Publish topic")}</label><hr className='border-[var(--line)]'/><h3 className='text-lg font-bold'>{ui("Kuiz", "Quiz")}</h3><div><label className='label'>{ui("Tajuk kuiz", "Quiz title")}</label><input className='field' value={form.quiz_title} onChange={e=>F({...form,quiz_title:e.target.value})}/></div><div><label className='label'>{ui("Soalan kuiz", "Quiz questions")}</label><textarea className='field min-h-56 font-mono text-sm' value={form.questions_text} onChange={e=>F({...form,questions_text:e.target.value})} placeholder={'What is active listening?\nA|Paying attention\nB|Ignoring the speaker\nC|Changing topic\nD|Interrupting\nA\n---\nSecond question?\nA|Option A\nB|Option B\nC|Option C\nD|Option D\nB'}/><p className='muted mt-2 text-xs'>{ui("Untuk setiap soalan, tulis soalan pada baris pertama. Tulis pilihan pada baris seterusnya dalam format VALUE|Label. Letakkan nilai jawapan betul pada baris terakhir. Asingkan soalan dengan --- pada baris tersendiri.", "For each question: first line is the question, following lines are options in VALUE|Label format, final line is correct value. Separate questions with --- on its own line.")}</p></div><label className='flex gap-3'><input type='checkbox' checked={form.quiz_published} onChange={e=>F({...form,quiz_published:e.target.checked})}/>{ui(" Terbitkan kuiz", " Publish quiz")}</label><hr className='border-[var(--line)]'/><h3 className='text-lg font-bold'>{ui("Aktiviti", "Activity")}</h3><div><label className='label'>{ui("Tajuk aktiviti", "Activity title")}</label><input className='field' value={form.activity_title} onChange={e=>F({...form,activity_title:e.target.value})}/></div><div><label className='label'>{ui("Arahan", "Instructions")}</label><textarea className='field min-h-28' value={form.activity_instructions} onChange={e=>F({...form,activity_instructions:e.target.value})}/></div><div><label className='label'>{ui("Pautan folder Google Drive", "Google Drive folder link")}</label><input className='field' type='url' value={form.drive_url} onChange={e=>F({...form,drive_url:e.target.value})}/></div><label className='flex gap-3'><input type='checkbox' checked={form.activity_published} onChange={e=>F({...form,activity_published:e.target.checked})}/>{ui(" Terbitkan aktiviti", " Publish activity")}</label><button className='btn' disabled={busy}>{busy?ui("Sedang disimpan…", "Saving…"):ui("Simpan topik dan kandungan", "Save topic and content")}</button></form></section>)}
{tab==='hub'&&<HubReports/>}
<SusDashboard active={tab==='sus'} sheetConfigured={susSheetConfigured}/>
{tab==='rph'&&(
  <section className='panel p-5 md:p-7' aria-labelledby='rph-heading'>
    <h2 id='rph-heading' className='text-xl font-bold'>{ui("Rancangan Pengajaran Harian (RPH)", "Daily Lesson Plan")}</h2>
    <p className='muted mt-2'>{ui("Sains Tahun 4: Bagaimanakah pokok padi membuat makanan?", "Year 4 Science: How do rice plants make their food?")}</p>
    {language === 'en' ? (
      <div className='mt-5 space-y-5'>
        <p className='muted'>Photosynthesis · 30 minutes</p>
        <div>
          <h3 className='font-bold'>Learning outcomes</h3>
          <ol className='mt-2 list-decimal space-y-1 pl-6'>
            <li>Identify four things plants need for photosynthesis.</li>
            <li>Name two products of photosynthesis.</li>
            <li>Explain why rice plants need sunlight.</li>
          </ol>
        </div>
        <div>
          <h3 className='font-bold'>Lesson sequence</h3>
          <ol className='mt-2 grid gap-3'>
            {[
              ['Starter · 3 min', 'Watch the Urban Bendang video. Ask: “How do rice plants get their food?”'],
              ['Explore the concept · 10 min', 'Study the infographic. Identify the meaning of photosynthesis, four things it needs and two things it produces.'],
              ['Interactive activity · 15 min', 'Match the requirements and products. Explain what happens to a rice plant when it gets too little light.'],
              ['Review · 2 min', 'Complete an exit ticket and summarise why light matters.'],
            ].map(([title, detail])=>(
              <li key={title} className='rounded-xl border border-[var(--line)] p-3'><strong>{title}</strong><p>{detail}</p></li>
            ))}
          </ol>
        </div>
        <dl className='grid gap-3 sm:grid-cols-3'>
          <div><dt className='font-bold'>Materials</dt><dd>Urban Bendang video, infographic, picture cards and mini app.</dd></div>
          <div><dt className='font-bold'>Assessment</dt><dd>Match four requirements, name two products and explain why light matters.</dd></div>
          <div><dt className='font-bold'>Values</dt><dd>Cooperation and appreciation of plants.</dd></div>
        </dl>
      </div>
    ) : <>
    <Image
      src='/api/teacher/rph-fotosintesis'
      width={2048}
      height={1168}
      alt='RPH fotosintesis: set induksi 3 minit, teroka konsep 10 minit, aktiviti interaktif 15 minit dan kesimpulan 2 minit.'
      className='mt-4 h-auto w-full rounded-xl'
      unoptimized
    />
    <a className='secondary mt-4 inline-flex' href='/api/teacher/rph-fotosintesis' target='_blank' rel='noopener noreferrer'>
      Buka RPH saiz penuh ↗
    </a>
    </>}
  </section>
)}
{tab==='reports'&&<section className='panel p-5'><div className='mb-5 flex flex-wrap items-center justify-between gap-3'><div><h2 className='text-xl font-bold'>{ui("Laporan murid", "Student reports")}</h2><p className='muted text-sm'>{ui("Rekod bacaan, kuiz dan aktiviti yang tersedia.", "Available reading, quiz and activity records.")}</p></div><button className='secondary' onClick={csv}>{ui("Eksport CSV", "Export CSV")}</button></div><input className='field mb-4 max-w-sm' value={search} onChange={e=>Q(e.target.value)} placeholder={ui("Cari nama murid…", "Search student name…")}/><div className='overflow-x-auto'><table><thead><tr><th>{ui("Murid", "Student")}</th><th>{ui("Topik", "Topic")}</th><th>{ui("Bacaan", "Reading")}</th><th>{ui("Markah kuiz", "Quiz score")}</th><th>{ui("Aktiviti", "Activity")}</th><th>{ui("Pengesahan", "Confirmation")}</th><th>{ui("Tarikh kuiz", "Quiz date")}</th></tr></thead><tbody>{filtered.map((r,i)=><tr key={r.student_id+'-'+r.topic_id+'-'+i}><td>{r.full_name}</td><td>{r.topic_title||r.topic_id||'—'}</td><td>{r.is_completed?ui("Selesai", "Complete"):r.progress_percentage!==null?r.progress_percentage+'%':ui("Belum mula", "Not started")}</td><td>{r.score_percentage!==null?`${r.correct_answers}/${r.total_questions} (${r.score_percentage}%)`:'—'}</td><td>{r.activity_title||'—'}</td><td>{r.is_submitted?ui("Disahkan", "Confirmed"):ui("Belum disahkan", "Not confirmed")}</td><td>{r.attempted_at?new Date(r.attempted_at).toLocaleDateString(language === 'en' ? 'en-MY' : 'ms-MY'):'—'}</td></tr>)}</tbody></table></div>{filtered.length===0&&<p className='muted py-6 text-center'>{ui("Tiada rekod ditemui.", "No report rows found.")}</p>}</section>}</main>}
