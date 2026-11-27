const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),ts=require('typescript');
(async()=>{
 const jose=await import('jose');const jar=new Map();let sid=null,queries=[],fail=false;
 const sql=async(parts,...values)=>{queries.push({parts,values});if(fail)throw Error('private database URL');return []};
 function module(path,extra={}){const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,process:{env:{AUTH_SECRET:'test-secret-for-session-unit-validation-only',NODE_ENV:'test'}},TextEncoder,Request,Response,URL,require:n=>n==='jose'?jose:n==='next/headers'?{cookies:async()=>({get:n=>jar.has(n)?{value:jar.get(n)}:undefined,set:(n,v)=>jar.set(n,v)})}:extra[n]});return exports}
 const sessions=module('src/lib/student-session.ts');assert.equal(await sessions.getStudentId(),null);await sessions.createStudentSession('12');assert.equal(await sessions.getStudentId(),'12');jar.set('ubi_student_session',jar.get('ubi_student_session')+'tampered');assert.equal(await sessions.getStudentId(),null);await sessions.createStudentSession('12');await sessions.clearStudentSession();assert.equal(await sessions.getStudentId(),null);
 const routes=module('src/app/api/bendang/progress/route.ts',{'@/lib/db':{sql},'@/lib/student-session':{getStudentId:async()=>sid}});
 const data={done:{strike:'100/130 mata'},reflection:'Saya belajar tentang padi.',height:'12',observation:'Daun hijau',checks:[true,false,false],notes:[{height:'12',text:'Daun baharu'}],worksheets:{benih:{answers:['0','1','Benih bercambah.'],checked:true}}};
 const url='https://hub.test/api/bendang/progress';const put=(body,origin='https://hub.test')=>routes.PUT(new Request(url,{method:'PUT',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)}));
 assert.equal((await put(data)).status,401);assert.equal(queries.length,0);sid='12';assert.equal((await put(data,'https://other.test')).status,403);assert.equal(queries.length,0);
 assert.equal((await put(data)).status,200);assert.equal(queries[0].values[0],'12');const saved=JSON.parse(queries[0].values[1]);assert.equal(saved.reflection,data.reflection);assert.equal(saved.worksheets.benih.answers[2],'Benih bercambah.');
 assert.equal((await put({...data,studentId:'999'})).status,200);assert.equal(queries.at(-1).values[0],'12');
 for(const change of [{done:{unknown:'x'}},{worksheets:{unknown:{answers:['','',''],checked:false}}},{worksheets:{benih:{answers:['9','',''],checked:false}}},{worksheets:{benih:{answers:['0','1','x'.repeat(601)],checked:true}}},{notes:[{height:'-1',text:'x'}]}])assert.equal((await put({...data,...change})).status,400);
 fail=true;const response=await put(data);assert.equal(response.status,503);assert.ok(!(await response.text()).includes('private database URL'));
 // New static hub keeps all six game entry points and only same-origin API paths.
 const app=fs.readFileSync('public/urban-bendang/app.js','utf8');assert.ok(app.includes("'/api/bendang/progress'"));assert.ok(!app.includes("'/api/progress'"));for(const game of ['strike','journey','detektif','water','tycoon','rescue'])assert.ok(app.includes("'"+game+"'"));
 const shell=fs.readFileSync('src/lib/hub-template.ts','utf8');assert.ok(shell.includes('/urban-bendang/app.js'));assert.ok(shell.includes('{{STUDENT_NAME}}'));
 console.log('PASS: signed student sessions, tamper rejection, logout, student-scoped writes, origin checks, legacy reflection preservation, worksheet validation, sanitized errors and hub assets.');
})().catch(e=>{console.error(e);process.exit(1)});
