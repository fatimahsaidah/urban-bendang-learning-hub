const main=document.querySelector('#main'),dialog=document.querySelector('#dialog'),game=document.querySelector('#game');
const menus=[['utama','⌂','Utama'],['belajar','🌿','Belajar'],['arena','🎮','Permainan'],['misi','🌱','Misi Bendang'],['lembaran','📝','Lembaran Kerja'],['refleksi','💭','Refleksi']];
const games=[['strike','Bendang Strike','🎯','Uji pengetahuan sawah dengan 10 soalan dan kawalan jari.','Kuiz & gesture','#dce8cf'],['journey','Padi Journey','🌾','Seret kad mengikut urutan, atau ambil dan letak menggunakan jari di kamera.','Seret & kamera','#e1edf0'],['detektif','Detektif Bendang','🔎','Teroka gambar, cari petunjuk tersembunyi dan selesaikan tiga kes.','Cari petunjuk','#e4e9c7'],['water','Bendang Escape','🗝️','Cari petunjuk di rumah benih, selesaikan teka-teki dan buka pintu keluar.','Escape room','#d7eaf1'],['tycoon','Bendang Tycoon Mini','🪙','Beli bekalan di pasar dan lengkapkan tiga pesanan dengan bajet terhad.','Strategi bajet','#f8e6b7'],['rescue','Rice Rescue','🍚','Gerakkan mangkuk, tangkap nasi secukupnya dan hidang lima pesanan.','Arked tangkap','#f4e9c9']];
const state={done:{},reflection:'',height:'',observation:'',checks:[false,false,false],notes:[],worksheets:{}};let cleanup=()=>{};
let cloudReady=false;let cloudLoaded=false;
let saveQueue=Promise.resolve();
function cloudStatus(message){const el=document.querySelector('#cloud-status');if(el)el.textContent=message}
async function initialiseProgress(){
 cloudStatus('Memuatkan rekod Neon...');
 try{const r=await fetch('/api/bendang/progress',{credentials:'same-origin',cache:'no-store'});if(!r.ok)throw Error();const data=await r.json();if(data.progress)Object.assign(state,data.progress);if(!state.worksheets||typeof state.worksheets!=='object')state.worksheets={};cloudLoaded=true;cloudStatus('● Rekod bersambung ke Neon · Kemajuan murid semasa.');}
 catch{cloudStatus('Neon belum tersedia. Kemajuan hanya dalam sesi ini sehingga simpanan berjaya.');}
 cloudReady=true;render();
}
function saveProgress(){
 if(!cloudLoaded){cloudStatus('Neon belum dimuatkan. Rekod kekal dalam sesi ini. Sambungkan Neon dan muat semula sebelum mencatat rekod baharu.');return Promise.resolve(false)}
 const snapshot=JSON.stringify(state);
 cloudStatus('Menyimpan rekod ke Neon...');
 const task=saveQueue.then(async()=>{try{const r=await fetch('/api/bendang/progress',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:snapshot});if(!r.ok)throw Error();cloudStatus('Rekod berjaya disimpan ke Neon.');return true}catch{cloudStatus('Belum disimpan ke Neon. Rekod masih ada dalam sesi ini. Cuba simpan semula.');return false}});
 saveQueue=task.then(()=>{});return task;
}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function cards(){return `
<article class="card">
  <div class="card-art"
       style="background:linear-gradient(135deg,#d9f99d,#fde68a);font-size:65px">
    🌾
  </div>

  <div class="card-body">
    <h3>Misi Si Padi 3D</h3>

    <p>
      Jelajah sawah padi dan bongkar
      rahsia fotosintesis!
    </p>

    <div class="game-mode-note">
      🎮 Pengembaraan 3D | 5 Stesen
    </div>

    <div class="card-bottom">
      <span class="tag">⭐ Baharu</span>

       <a href="/urban-bendang/Misi_Si_Padi_3D.html"
         target="_blank"
         rel="noopener noreferrer"
         style="background:#166534;
                color:white;
                padding:10px 20px;
                border-radius:12px;
                text-decoration:none;
                font-weight:bold;">
        Main
      </a>
    </div>
  </div>
</article>
` + games.map(g=>`<article class="card"><div class="card-art" style="--tone:${g[5]}">${g[2]}</div><div class="card-body"><h3>${g[1]}</h3><p>${g[3]}</p><div class="game-mode-note">${g[4]}</div><div class="card-bottom"><span class="tag">${state.done[g[0]]?'✓ Selesai':'Sedia dimainkan'}</span><button data-game="${g[0]}">Main</button></div></div></article>`).join('')}
function progress(){const n=games.filter(g=>state.done[g[0]]).length;return `<section class="progress-panel" aria-label="Kemajuan permainan"><div class="progress-label"><span aria-hidden="true">🌱</span><b>Kemajuan Saya</b></div><div class="progress-steps" aria-hidden="true">${games.map(g=>`<i class="${state.done[g[0]]?'finished':''}">${state.done[g[0]]?'✓':''}</i>`).join('')}</div><span>${n} daripada 6 permainan selesai</span><a href="#pencapaian" class="progress-detail">Lihat rekod →</a></section>`}
function pageHeading(kicker,title,description){return `<div class="page-heading"><a class="back-link" href="#utama">← Kembali ke utama</a><div class="eyebrow">${kicker}</div><h1>${title}</h1><p class="muted">${description}</p></div>`}
function illustration(type){const common='viewBox="0 0 240 130" fill="none" aria-hidden="true"';if(type==='plant')return `<svg ${common}><ellipse cx="120" cy="111" rx="78" ry="8" fill="#d8e1b8"/><path d="M65 109q-5-45 10-62M65 90q-31-5-27-27q28 3 27 27M67 75q30-4 29-27q-27 5-29 27M124 108V40m0 42q-32-5-36-32q31 5 36 32m0-16q28-8 30-32q-29 4-30 32M175 109V23" stroke="#478536" stroke-width="5" stroke-linecap="round"/><path d="M176 24q31-8 36 12" stroke="#c99521" stroke-width="4"/><g fill="#e8b737"><ellipse cx="187" cy="27" rx="5" ry="9" transform="rotate(-35 187 27)"/><ellipse cx="199" cy="30" rx="5" ry="9" transform="rotate(-35 199 30)"/><ellipse cx="210" cy="38" rx="5" ry="9" transform="rotate(-35 210 38)"/></g></svg>`;if(type==='mission')return `<svg ${common}><path d="M94 109V30m0 48Q53 72 54 43q34 2 40 35m0-18q31-9 34-32q-29 2-34 32" stroke="#548540" stroke-width="6" stroke-linecap="round"/><circle cx="143" cy="57" r="31" fill="#f6fbef" fill-opacity=".7" stroke="#d2a234" stroke-width="9"/><path d="m166 80 29 29" stroke="#315f43" stroke-width="13" stroke-linecap="round"/><path d="m129 52 9 10 18-22" stroke="#72a950" stroke-width="5" stroke-linecap="round"/></svg>`;if(type==='sheet')return `<svg ${common}><rect x="64" y="13" width="105" height="108" rx="9" fill="#fffef8" stroke="#bbc8ad" stroke-width="2" transform="rotate(-6 64 13)"/><rect x="87" y="9" width="50" height="14" rx="5" fill="#72a74b"/><g stroke="#79955f" stroke-width="3"><path d="M91 43h52M91 65h52M91 87h35"/><path d="m74 40 4 4 8-10m-12 29 4 4 8-10"/></g><path d="m161 104 27-64 12 5-27 64-15 11z" fill="#efbd47" stroke="#b78222" stroke-width="2"/></svg>`;return `<svg ${common}><path d="M38 35q41-15 82 4q42-19 83-4v78q-42-13-83 3q-41-16-82-3z" fill="#fff8dc" stroke="#b69761" stroke-width="3"/><path d="M120 40v76M52 54h48M52 69h48M52 84h35M137 56h47M137 71h47M137 86h35" stroke="#d4c59e" stroke-width="3"/><path d="M151 15h49q12 0 12 12v20q0 12-12 12h-17l-14 12V59h-18q-12 0-12-12V27q0-12 12-12z" fill="#f4cf66" stroke="#cda23a" stroke-width="2"/><g fill="#6f763e"><circle cx="159" cy="36" r="3"/><circle cx="175" cy="36" r="3"/><circle cx="191" cy="36" r="3"/></g></svg>`}
function home(){const links=[['belajar','plant','Kenali Fotosintesis','Bagaimanakah pokok padi membuat makanan?','Teroka'],['misi','mission','Misi Bendang','Perhatikan dan catat tanaman.','Mula Misi'],['lembaran','sheet','Lembaran Kerja','3 latihan untuk dicuba.','Buka Latihan'],['refleksi','journal','Refleksi Saya',state.reflection?'Sambung catatan kamu.':'Apa yang kamu pelajari?','Buka Refleksi']];return `<section class="hero hub-hero"><img src="/urban-bendang/hero.png" alt="Dua murid memerhatikan pokok padi di kebun sekolah" fetchpriority="high"><div class="hero-copy"><div class="eyebrow hero-badge">HUB PEMBELAJARAN · SAINS TAHUN 4</div><h1>Dari Benih ke Padi,<br>Jom Teroka Sains!</h1><p>Belajar, bermain dan siasat dunia padi.</p><div class="hero-actions"><button data-page="${state.notes.length?'misi':'belajar'}">${state.notes.length?'Sambung Misi':'Mula Belajar'} <span aria-hidden="true">→</span></button><button class="outline" data-game="strike">Main Bendang Strike</button></div><div class="hero-caption">Teroka. Siasat. Main. Kongsi.</div></div></section>${progress()}<div class="section-title"><div><div class="eyebrow">SATU LANGKAH, SATU PENEMUAN</div><h2>Jom Sambung Belajar <span aria-hidden="true">✦</span></h2></div></div><div class="hub-grid">${links.map(x=>`<a class="hub-card" href="#${x[0]}"><div class="hub-art art-${x[1]}">${illustration(x[1])}</div><div class="hub-card-body"><h3>${x[2]}</h3><p>${x[3]}</p><span class="card-action">${x[4]} <span aria-hidden="true">→</span></span></div></a>`).join('')}</div><section class="next-step"><span class="next-icon" aria-hidden="true">🌱</span><div><b>Cadangan langkah seterusnya</b><p>${state.reflection?'Baca semula refleksi kamu. Apakah yang ingin kamu cuba selepas ini?':'Selepas bermain, lengkapkan latihan dan tulis satu perkara baharu dalam refleksi.'}</p></div><a href="#${state.reflection?'lembaran':'refleksi'}">${state.reflection?'Buka latihan':'Tulis refleksi'} →</a></section><div class="section-title arena-title"><div><div class="eyebrow">BELAJAR SAMBIL BERMAIN</div><h2>Enam permainan, banyak penemuan.</h2></div><a href="#arena">Lihat semua →</a></div><div class="grid">${cards()}</div>`}
function renderReflection(){main.innerHTML=pageHeading('FIKIR DAN CERITAKAN','Refleksi Saya','Sambung refleksi yang sama. Catatan terdahulu kamu dikekalkan.')+`<div class="reflection-layout"><aside class="reflection-guide panel"><div class="guide-icon">💭</div><h2>Berhenti seketika,<br>fikirkan pengalamanmu.</h2><p>Tidak perlu jawapan panjang. Ceritakan dengan kata-kata sendiri.</p><ul><li>Apakah perkara baharu yang saya pelajari?</li><li>Apakah bukti daripada aktiviti saya?</li><li>Apakah yang masih mengelirukan?</li><li>Apakah yang akan saya cuba selepas ini?</li></ul></aside><form class="panel reflection-editor" id="reflection-form"><div class="eyebrow">CATATAN PEMBELAJARAN</div><label for="reflection">Apa yang ingin kamu ceritakan?</label><textarea id="reflection" required maxlength="1500" placeholder="Hari ini saya belajar…">${escape(state.reflection)}</textarea><p class="note">Maksimum 1,500 aksara. Refleksi ini boleh dikemas kini selepas aktiviti seterusnya.</p><button>Simpan refleksi</button><p id="reflection-status" role="status" class="note"></p><a class="text-link" href="#pencapaian">Lihat pencapaian saya →</a></form></div>`;document.querySelector('#reflection-form').onsubmit=async e=>{e.preventDefault();state.reflection=document.querySelector('#reflection').value.trim();const saved=await saveProgress();const el=document.querySelector('#reflection-status');if(el)el.textContent=saved?'✓ Refleksi disimpan ke Neon.':'Refleksi ada dalam sesi ini. Belum disimpan ke Neon.'};}
function renderPhotosynthesisLesson(){
  const videoId='R-aMSWAy7iY'
  return pageHeading('SAINS TAHUN 4 · 30 MINIT','Bagaimanakah Pokok Padi Membuat Makanan?','Kenali fotosintesis melalui contoh pokok padi.')+`
<section class="panel ub-foto-section">
  <h2>Objektif pembelajaran</h2>
  <p>Pada akhir pembelajaran, kamu dapat:</p>
  <ol>
    <li>Menyatakan empat keperluan fotosintesis dengan betul.</li>
    <li>Menamakan dua hasil fotosintesis.</li>
    <li>Menerangkan kepentingan cahaya matahari kepada pokok padi.</li>
  </ol>
</section>
<section class="panel ub-foto-section">
  <div class="eyebrow">01 · SET INDUKSI · 3 MINIT</div>
  <h2>Tonton dan fikir</h2>
  <p>Bagaimanakah pokok padi mendapat makanan?</p>
  <iframe class="ub-foto-video" src="https://www.youtube-nocookie.com/embed/${videoId}" title="Misi Fotosintesis" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>
  <p class="note">Jika video tidak dapat dimainkan di sini, <a href="https://youtu.be/${videoId}" target="_blank" rel="noopener noreferrer">tonton Misi Fotosintesis di YouTube ↗</a>.</p>
</section>
<section class="panel ub-foto-section">
  <div class="eyebrow">02 · TEROKA KONSEP · 10 MINIT</div>
  <h2>Infografik: Jom Kenali Fotosintesis</h2>
  <a href="/urban-bendang/nota-fotosintesis.webp" target="_blank" rel="noopener noreferrer" aria-label="Besarkan infografik fotosintesis dalam tab baharu">
    <img class="ub-foto-image" src="/urban-bendang/nota-fotosintesis.webp" width="2048" height="1161" alt="Infografik pokok padi dengan empat keperluan dan dua hasil fotosintesis. Versi teks disediakan di bawah.">
  </a>
  <details class="lesson"><summary>Baca nota dalam bentuk teks</summary>
    <p>Fotosintesis ialah proses tumbuhan membuat makanan sendiri menggunakan tenaga cahaya.</p>
    <h3>Empat keperluan</h3>
    <ul>
      <li><b>Cahaya matahari:</b> Membekalkan tenaga.</li>
      <li><b>Air:</b> Diserap oleh akar dan dibawa ke daun.</li>
      <li><b>Karbon dioksida:</b> Gas daripada udara yang masuk ke daun.</li>
      <li><b>Klorofil:</b> Bahan hijau dalam daun yang menyerap tenaga cahaya.</li>
    </ul>
    <h3>Dua hasil</h3>
    <ul><li><b>Glukosa:</b> Gula yang menjadi makanan tumbuhan dan menyokong pertumbuhan.</li><li><b>Oksigen:</b> Gas yang terhasil dan boleh dibebaskan ke udara.</li></ul>
  </details>
</section>
<section class="panel ub-foto-section">
  <div class="eyebrow">03 · AKTIVITI INTERAKTIF · 15 MINIT</div>
  <h2>Jom Fikir!</h2>
  <p>Pokok padi mendapat air yang mencukupi tetapi berada di tempat gelap. Adakah air sahaja mencukupi untuk fotosintesis? Berikan alasan.</p>
  <p>Gunakan <b>Misi Cahaya &amp; Fotosintesis</b> dalam Lembaran Kerja untuk menyemak kefahaman kamu.</p>
  <a class="button-link" href="#lembaran">Buka Lembaran Kerja →</a>
</section>
<section class="panel ub-foto-section">
  <div class="eyebrow">04 · KESIMPULAN · 2 MINIT</div>
  <h2>Tiket keluar</h2>
  <p>Lengkapkan ayat dalam ruang Refleksi: <b>Pokok padi memerlukan cahaya matahari kerana …</b></p>
  <a class="button-link" href="#refleksi">Buka Refleksi →</a>
</section>
<details class="panel ub-foto-section">
  <summary>Rancangan Pengajaran Harian (RPH)</summary>
  <a href="/urban-bendang/rph-fotosintesis.webp" target="_blank" rel="noopener noreferrer" aria-label="Besarkan RPH dalam tab baharu">
    <img class="ub-foto-image" src="/urban-bendang/rph-fotosintesis.webp" width="2048" height="1168" loading="lazy" alt="RPH Sains Tahun 4, Fotosintesis: set induksi 3 minit, teroka konsep 10 minit, aktiviti interaktif 15 minit dan kesimpulan 2 minit.">
  </a>
</details>`
}

function render(){if(!cloudReady){main.innerHTML='<p role="status">Memuatkan rekod pembelajaran…</p>';return}const page=location.hash.slice(1)||'utama';document.querySelector('#nav').innerHTML=menus.map(m=>`<a href="#${m[0]}" class="${page===m[0]?'active':''}" ${page===m[0]?'aria-current="page"':''}>${m[2]}</a>`).join('')+'<a href="/kelas">Bahan Cikgu</a>';document.title=(menus.find(m=>m[0]===page)?.[2]||'Pencapaian')+' | Urban Bendang';if(page==='utama'){main.innerHTML=home()}else if(page==='arena'){main.innerHTML=pageHeading('BELAJAR MELALUI PERMAINAN','Arena Permainan','Enam cara bermain: gesture, seret kad, siasatan, escape room, strategi bajet dan arked.')+`<div class="grid">${cards()}</div>`}else if(page==='belajar'){main.innerHTML=renderPhotosynthesisLesson()}else if(page==='misi'){main.innerHTML=pageHeading('BELAJAR DI LUAR SKRIN','Misi Bendang Sebenar','Perhatikan tanaman bersama guru. Catat apa yang benar-benar kamu lihat.')+`<div class="two"><section class="panel"><h3>Senarai misi</h3>${['Perhatikan warna dan keadaan daun','Ukur tinggi pokok dengan pembaris','Bincangkan perubahan dengan guru'].map((s,i)=>`<label class="check"><input type="checkbox" data-check="${i}" ${state.checks[i]?'checked':''}>${s}</label>`).join('')}</section><section class="panel"><form id="observation"><h3>Catatan tanaman</h3><label for="height">Tinggi pokok (cm)</label><input id="height" type="number" min="0" max="500" step="0.1" value="${escape(state.height)}" required><label for="observation-text">Apakah yang kamu perhatikan?</label><textarea id="observation-text" required maxlength="1500" placeholder="Contoh: Saya melihat satu daun baharu.">${escape(state.observation)}</textarea><button>Simpan catatan</button><p class="note">Semak status simpanan di bahagian atas. Rekod dikaitkan dengan murid yang sedang masuk.</p><div id="saved" role="status"></div></form></section></div><h2>Catatan tanaman saya</h2>${state.notes.length?state.notes.map(n=>`<div class="panel observation-note"><b>Tinggi: ${escape(n.height)} cm</b><p>${escape(n.text)}</p></div>`).join(''):'<p class="muted">Belum ada catatan. Mulakan dengan satu pemerhatian.</p>'}`;document.querySelector('#observation').onsubmit=async e=>{e.preventDefault();state.height=document.querySelector('#height').value;state.observation=document.querySelector('#observation-text').value.trim();if(!state.observation)return;if(state.notes.length>=500){document.querySelector('#saved').textContent='Had 500 catatan telah dicapai.';return}state.notes.push({height:state.height,text:state.observation});render();const saved=await saveProgress();const el=document.querySelector('#saved');if(el)el.textContent=saved?'Catatan disimpan ke Neon.':'Catatan ada dalam sesi ini. Belum disimpan ke Neon.'};document.querySelectorAll('[data-check]').forEach(c=>c.onchange=()=>{state.checks[+c.dataset.check]=c.checked;saveProgress()})}else if(page==='lembaran'){renderWorksheets()}else if(page==='refleksi'){renderReflection()}else if(page==='pencapaian'){main.innerHTML=pageHeading('LIHAT PERKEMBANGAN KAMU','Pencapaian Saya','Rekod aktiviti peribadi daripada hub ini.')+progress()+`<div class="two"><section class="panel"><h3>Aktiviti yang diselesaikan</h3>${games.map(g=>`<p>${state.done[g[0]]?'✅':'○'} ${g[1]} <span class="pill">${escape(state.done[g[0]]||'Belum selesai')}</span></p>`).join('')}</section><section class="panel"><h3>Jejak pembelajaran</h3><p>🌱 ${state.notes.length} catatan tanaman</p><p>📝 ${Object.values(state.worksheets).filter(w=>w.checked).length} daripada 3 lembaran disemak sendiri</p><p>💭 ${state.reflection?'Refleksi telah ditulis':'Refleksi belum ditulis'}</p><a class="button-link" href="#refleksi">Buka refleksi saya →</a><p class="note">Skor permainan ialah maklum balas aktiviti, bukan ukuran menyeluruh penguasaan.</p></section></div>`}else if(page==='guru'){main.innerHTML=pageHeading('RUANG GURU','Panduan fasilitator','Sokong pembelajaran melalui pemerhatian, perbincangan dan refleksi.')+`<p class="notice">Paparan ini ialah panduan sesi pembelajaran. Cikgu boleh melihat rekod kelas melalui dashboard selepas login cikgu.</p><div class="stat-grid"><div class="panel"><div class="number">${Object.keys(state.done).length}/6</div>Permainan selesai</div><div class="panel"><div class="number">${state.notes.length}</div>Catatan pemerhatian</div><div class="panel"><div class="number">${state.reflection?1:0}</div>Refleksi ditulis</div></div><section class="panel facilitator"><h3>Cadangan sesi pembelajaran</h3><ol><li>Buka Jom Kenali Padi bersama murid.</li><li>Pilih permainan yang sesuai dengan objektif pelajaran.</li><li>Bincangkan sebab di sebalik jawapan.</li><li>Lengkapkan lembaran kerja dan bincangkan jawapan terbuka.</li><li>Jalankan pemerhatian tanaman dan tulis refleksi.</li></ol><a class="button-link" href="#lembaran">Lihat lembaran kerja →</a><p class="note">Jawapan pilihan boleh disemak sendiri. Penjelasan murid dibincangkan bersama guru. Markah permainan bukan ukuran menyeluruh penguasaan.</p></section>`}else{location.hash='utama';return}}
function complete(id,label){state.done[id]=label;render();saveProgress()}
function openGame(id){cleanup();cleanup=()=>{};const g=games.find(g=>g[0]===id);if(!g)return;document.querySelector('#dialog-title').textContent=g[1];game.innerHTML='';if(!dialog.open)dialog.showModal();dialog.scrollTop=0;if(id==='strike'){game.innerHTML='<iframe src="/urban-bendang/bendang-strike.html" title="Bendang Strike" allow="camera"></iframe><p class="note">Benarkan kamera untuk kawalan jari. Internet diperlukan untuk pengesan tangan.</p>';cleanup=()=>{game.innerHTML=''};return}const play={journey:'journey',detektif:'detective',water:'escapeRoom',tycoon:'tycoon',rescue:'rescue'}[id];if(play&&globalThis.BendangActivities)globalThis.BendangActivities[play]();}
document.querySelector('.skip-link').addEventListener('click',e=>{e.preventDefault();main.focus()});
document.addEventListener('click',e=>{let p=e.target.closest('[data-page]'),g=e.target.closest('[data-game]');if(p)location.hash=p.dataset.page;if(g)openGame(g.dataset.game)});document.querySelector('#close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{cleanup();game.innerHTML=''});window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close();render();window.scrollTo({top:0,behavior:'instant'});main.focus({preventScroll:true})});window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===game.querySelector('iframe')?.contentWindow&&e.data?.type==='bendang-complete'&&Number.isFinite(e.data.score)){complete('strike',e.data.score+'/130 mata')}});initialiseProgress();
if(document.modelContext?.registerTool){try{Promise.resolve(document.modelContext.registerTool({name:'open_bendang_activity',description:'Open one learning game in Urban Bendang Innovator.',inputSchema:{type:'object',properties:{game:{type:'string',enum:games.map(g=>g[0])}},required:['game'],additionalProperties:false},annotations:{readOnlyHint:false},execute:({game:id})=>{if(!games.some(g=>g[0]===id))throw Error('Unknown game');openGame(id);return{opened:id}}})).catch(()=>{})}catch{}}

document.querySelector('#switch-student')?.addEventListener('click',async()=>{const r=await fetch('/api/student/logout',{method:'POST'});if(r.ok){try{sessionStorage.removeItem('ubi_student')}catch{}location.assign('/')}else alert('Tidak dapat menukar murid. Cuba lagi.')});
