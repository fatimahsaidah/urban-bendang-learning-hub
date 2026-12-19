"use client";
import { useHubLanguage } from "@/components/HubLanguage";
import {useCallback,useEffect,useState} from 'react';
type Progress={done?:Record<string,string>;reflection?:string;notes?:{height:string;text:string}[];worksheets?:Record<string,{answers:string[];checked:boolean}>};
type Row={student_id:string;full_name:string;progress:Progress|null;updated_at:string|null};
const games=[['strike','Bendang Strike'],['journey','Padi Journey'],['detektif','Detektif Bendang'],['water','Bendang Escape'],['tycoon','Bendang Tycoon Mini'],['rescue','Rice Rescue']];
const currentWorksheetIds = ['benih', 'cahaya-v2', 'makanan'];

function PhotosynthesisMarkingGuide() {
  const { t } = useHubLanguage();
  return (
    <details className="my-4 rounded-xl border border-[var(--line)] p-4">
      <summary className="cursor-pointer font-semibold">
        {t('Panduan semakan: Misi Cahaya & Fotosintesis', 'Marking guide: Light & Photosynthesis Mission')}
      </summary>
      <div className="mt-3 space-y-2 text-sm">
        <p>{t('Soalan 1: B. Soalan 2: C. Beri satu markah bagi setiap jawapan pilihan yang tepat.', 'Question 1: B. Question 2: C. Award one mark for each correct choice.')}</p>
        <p className="font-semibold">{t('Soalan 3: Semak alasan murid secara manual (0–2 markah).', 'Question 3: Mark the pupil’s explanation manually (0–2 marks).')}</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>{t('2 markah: Menjawab tidak dan menerangkan bahawa cahaya membekalkan tenaga untuk fotosintesis.', '2 marks: Answers no and explains that light provides energy for photosynthesis.')}</li>
          <li>{t('1 markah: Menjawab tidak tetapi tidak menerangkan peranan cahaya dengan tepat.', '1 mark: Answers no but does not accurately explain the role of light.')}</li>
          <li>{t('0 markah: Menjawab ya, memberikan jawapan yang bercanggah atau tidak menjawab.', '0 marks: Answers yes, gives a contradictory answer or leaves it blank.')}</li>
        </ul>
      </div>
    </details>
  );
}

export default function HubReports(){
  const { t: ui, language } = useHubLanguage();
const [rows,setRows]=useState<Row[]>([]),[message,setMessage]=useState(ui("Memuatkan rekod…", "Loading records…")),[search,setSearch]=useState('');const load=useCallback(async()=>{setMessage(ui("Memuatkan rekod…", "Loading records…"));try{const r=await fetch('/api/teacher/hub-progress',{cache:'no-store'});const d=await r.json();if(!r.ok)throw Error(ui("Tidak dapat membaca rekod", "Could not load records"));setRows(d.reports);setMessage('')}catch(e){setMessage(e instanceof Error?e.message:ui("Tidak dapat membaca rekod", "Could not load records"))}},[ui]);useEffect(()=>{void load()},[load]);return <section className="panel p-5"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">{ui("Kemajuan Urban Bendang", "Urban Bendang Progress")}</h2><button className="secondary" onClick={()=>void load()}>{ui("Muat semula", "Reload")}</button></div><p className="muted mb-4">{ui("Permainan, lembaran kerja, catatan tanaman dan refleksi. Skor permainan dan semakan kendiri bukan penilaian lengkap penguasaan.", "Games, worksheets, plant notes and reflections. Game scores and self-checks do not measure overall mastery.")}</p><PhotosynthesisMarkingGuide/><label className="label" htmlFor="hub-search">{ui("Cari nama murid", "Find a pupil")}</label><input id="hub-search" className="field mb-4" value={search} onChange={e=>setSearch(e.target.value)}/>{message&&<p role="status">{message}</p>}{rows.filter(r=>r.full_name.toLowerCase().includes(search.toLowerCase())).map(r=><details key={r.student_id} className="mb-3 rounded-xl border p-4"><summary className="cursor-pointer font-bold">{r.full_name} · {Object.keys(r.progress?.done||{}).length}{ui("/6 permainan · ", "/6 games · ")}{currentWorksheetIds.filter(id=>r.progress?.worksheets?.[id]?.checked).length}{ui("/3 latihan", "/3 worksheets")}</summary><div className="mt-4 grid gap-5 md:grid-cols-2"><div><h3 className="font-bold">{ui("Permainan", "Games")}</h3>{games.map(([id,title])=><p key={id}>{title}: {r.progress?.done?.[id]||ui("Belum selesai", "Not completed")}</p>)}<h3 className="mt-4 font-bold">{ui("Catatan tanaman", "Plant notes")}</h3>{(r.progress?.notes||[]).map((n,i)=><p key={i} className="whitespace-pre-wrap">{n.height} cm · {n.text}</p>)}{!r.progress?.notes?.length&&<p>{ui("Belum ada catatan.", "No notes yet.")}</p>}</div><div><h3 className="font-bold">{ui("Refleksi", "Reflection")}</h3><p className="whitespace-pre-wrap">{r.progress?.reflection||ui("Belum ditulis.", "Not yet written.")}</p><h3 className="mt-4 font-bold">{ui("Lembaran kerja", "Worksheets")}</h3>{Object.entries(r.progress?.worksheets||{}).map(([id,w])=><div key={id} className="mt-3 rounded border p-3"><b>{id==='benih'?ui('Dari Benih ke Beras','From Seed to Rice'):id==='cahaya-v2'?ui('Misi Cahaya & Fotosintesis','Light & Photosynthesis Mission'):id==='cahaya'?ui('Misi Cahaya & Fotosintesis (versi terdahulu)','Light & Photosynthesis Mission (previous version)'):id==='makanan'?ui('Hargai Setiap Butir Nasi','Value Every Grain of Rice'):id}</b><p>{w.checked?ui("Disemak sendiri", "Self-checked"):ui("Draf", "Draft")}</p>{w.answers.map((a,i)=><p key={i} className="whitespace-pre-wrap">{i+1}. {i<2&&a!==''?['A','B','C'][Number(a)]:a||ui("Belum dijawab", "Not yet answered")}</p>)}</div>)}</div></div><p className="muted mt-4 text-xs">{ui("Kemaskini: ", "Updated: ")}{r.updated_at?new Date(r.updated_at).toLocaleString(language === 'en' ? 'en-MY' : 'ms-MY'):ui("Belum ada rekod", "No records yet")}</p></details>)}</section>}
