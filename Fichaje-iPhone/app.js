const KEY='mi-jornada-v1';
let data=JSON.parse(localStorage.getItem(KEY)||'{"days":{},"monthlyNotes":{}}');
let selected=new Date();
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const dateKey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const monthKey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}`;
const fmtDuration=ms=>{let m=Math.max(0,Math.floor(ms/60000));return `${Math.floor(m/60)} h ${pad(m%60)} m`};
const time=ts=>new Date(ts).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'});
const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
function dayTotal(day, includeOpen=true){let total=0; for(let i=0;i<day.punches.length;i+=2){if(day.punches[i+1])total+=day.punches[i+1]-day.punches[i];else if(includeOpen)total+=Date.now()-day.punches[i]}return total}
function getDay(key){return data.days[key]||(data.days[key]={punches:[],note:''})}
function today(){return getDay(dateKey(new Date()))}
function renderHome(){let d=today(), open=d.punches.length%2===1, total=dayTotal(d); $('todayLabel').textContent=new Date().toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'}); $('state').textContent=open?`En jornada desde las ${time(d.punches.at(-1))}`:'No estás en jornada'; $('liveTime').textContent=fmtDuration(total); $('todayTotal').textContent=fmtDuration(total); $('todayPunches').textContent=d.punches.length; $('clockButton').textContent=open?'Marcar salida':'Marcar entrada'; $('clockButton').className='clock'+(open?' out':''); $('clockHint').textContent=open?'Pulsa al terminar tu jornada':'Pulsa al empezar tu jornada'; $('statusDot').style.color=open?'var(--green)':'var(--muted)'; if(document.activeElement!==$('dailyNote'))$('dailyNote').value=d.note||''; }
function renderReport(){let key=monthKey(selected), rows=Object.entries(data.days).filter(([k])=>k.startsWith(key)).sort().reverse(), total=rows.reduce((n,[,d])=>n+dayTotal(d),0), worked=rows.filter(([,d])=>dayTotal(d)>0).length; $('monthName').textContent=selected.toLocaleDateString('es-AR',{month:'long',year:'numeric'}); $('monthTotal').textContent=fmtDuration(total); $('daysWorked').textContent=worked; $('dayList').innerHTML=rows.length?rows.map(([k,d])=>{let o=d.punches.length%2, slots=d.punches.reduce((a,p,i)=>i%2?a+`– ${time(p)} `:a+`${time(p)} `,'');return `<div class="row"><div><b>${new Date(k+'T12:00').toLocaleDateString('es-AR',{weekday:'short',day:'numeric',month:'short'})}</b><small>${slots}${o?'· En curso':''}</small></div><div class="duration ${o?'open':''}">${fmtDuration(dayTotal(d))}</div></div>`}).join(''):'<p class="empty">Aún no hay fichajes en este mes.</p>'}
function renderNotes(){let key=monthKey(selected); $('monthlyNoteTitle').textContent=selected.toLocaleDateString('es-AR',{month:'long',year:'numeric'}); if(document.activeElement!==$('monthlyNote'))$('monthlyNote').value=data.monthlyNotes[key]||''; let notes=Object.entries(data.days).filter(([k,d])=>k.startsWith(key)&&d.note).sort().reverse(); $('notesList').innerHTML=notes.length?notes.map(([k,d])=>`<div class="row"><div><b>${new Date(k+'T12:00').toLocaleDateString('es-AR',{weekday:'long',day:'numeric'})}</b><small>${escapeHtml(d.note)}</small></div></div>`).join(''):'<p class="empty">No hay anotaciones diarias este mes.</p>'}
const escapeHtml=s=>s.replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
function render(){renderHome();renderReport();renderNotes()}
$('clockButton').onclick=()=>{today().punches.push(Date.now());save();render()};
document.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>{if(b.dataset.save==='daily')today().note=$('dailyNote').value.trim();else data.monthlyNotes[monthKey(selected)]=$('monthlyNote').value.trim();save();render();let el=$(b.dataset.save+'Saved');el.textContent='Guardado';setTimeout(()=>el.textContent='',1600)});
$('prevMonth').onclick=()=>{selected.setMonth(selected.getMonth()-1);render()}; $('nextMonth').onclick=()=>{selected.setMonth(selected.getMonth()+1);render()};
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>{document.querySelectorAll('.nav,.tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');$(b.dataset.tab).classList.add('active');render()});
setInterval(renderHome,30000); if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js'); render();
