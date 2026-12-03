const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const VISUALS=window.ACOMPANA_VISUALS;
const ic=n=>'<svg class="i"><use href="#'+n+'"/></svg>';

// Marca y navegación compartidas
$$('#map .side,#cmp .side,#rep .side,#aut .side,#reg .side,#dir .side').forEach(s=>s.innerHTML=$('#dash .side').innerHTML);$('#cmp .nav').dataset.on=1;$('#map .nav').dataset.on=2;$('#rep .nav').dataset.on=3;$('#aut .nav').dataset.on=3;$('#reg .nav').dataset.on=4;$('#dir .nav').dataset.on=5;
$$('.brand').forEach(b=>b.innerHTML='<div class="bi">'+ic('shield')+'</div><div><b>Acompaña</b><span>PORTAL INSTITUCIONAL</span></div>');
const go=['dash','cmp','map','aut','reg','dir'],items=[['grid','Resumen'],['','Comparativa'],['map','Mapa de Incidencias'],['file','Reportes'],['','Gestión de registros'],['bld','Directorio']];
$$('.nav').forEach(n=>{const on=n.dataset.on;n.innerHTML=items.map((t,i)=>'<a'+(on!==undefined&&go[i]?' data-go='+go[i]+' tabindex=0 role=link':'')+(' class="'+[on==i?'on':'',t[0]?'':'sub',(on==1&&!i)||(on==4&&i==3)?'par':''].join(' ')+'"')+'>'+(t[0]?ic(t[0]):'')+t[1]+'</a>').join('')});

// Cambio de pantalla (copia de la barra de resumen para reiniciar la animación)
function show(id){
  $$('.screen').forEach(s=>s.classList.toggle('on',s.id===id));
  scrollTo(0,0);closeDr();
  if(id==='map')requestAnimationFrame(()=>initMap());
}

// 1 → 2: pantalla de carga y luego acceso
const loadTimer=setTimeout(()=>show('login'),2600);
$('#skipLoad').addEventListener('click',()=>{clearTimeout(loadTimer);show('login')});

// 2 → 3: el correo es opcional (si se escribe debe ser nombre@gmail.com); la casilla de términos es obligatoria
const em=$('#em'),ck=$('#ck'),al=$('#al'),ckw=ck.closest('.chk');
const okMail=v=>/^[A-Za-z0-9._%+-]+@gmail\.com$/i.test(v);
function clr(){em.parentNode.classList.remove('err');em.removeAttribute('aria-invalid');ckw.classList.remove('err');al.classList.remove('on')}
em.addEventListener('input',clr);ck.addEventListener('change',clr);
$('#f').addEventListener('submit',e=>{
 e.preventDefault();
 const v=em.value.trim(),badMail=v!==''&&!okMail(v),noTerms=!ck.checked,msg=[];
 clr();
 if(badMail){em.parentNode.classList.add('err');em.setAttribute('aria-invalid','true');msg.push('Error al iniciar sesión','Revisa tu correo: debe tener el formato nombre@gmail.com.')}
 if(noTerms){ckw.classList.add('err');msg.push('Debe marcar la casilla de términos y condiciones.')}
 if(msg.length){al.innerHTML='<b>'+msg[0]+'</b>'+msg.slice(1).map(m=>'<span>'+m+'</span>').join('');al.classList.add('on');(badMail?em:ck).focus();return}
 show('dash');
});
$$('.out').forEach(b=>b.onclick=()=>show('login'));

// Mostrar/ocultar contraseña
$('#eye').onclick=()=>{
  const p=$('#pw'),h=p.type==='password';
  p.type=h?'text':'password';
  $('#slash').style.display=h?'none':'';
};
$('#ck').onchange=e=>$('#hint').textContent='Obligatorio para ingresar · '+(e.target.checked?'Casilla marcada':'Casilla sin marcar');

// ===== Mapa de incidencias =====
// [zona, x, y, [verbal, seguimiento, físico]]; datos agregados de demostración.
const DATA=window.ACOMPANA_DATA;
const {zones:Z,zoneCoords:ZONE_COORDS,safeZones:SAFE_ZONES,mapCenter:MAP_CENTER,mapZoom:MAP_ZOOM,hourlyWeights:HW}=DATA;
const F={t:[1,1,1],a:0,b:24};let sel=-1,tm;
const p2=h=>String(h).padStart(2,'0')+':00';
// Peso por hora: 61% entre 18:00 y 22:00.
function toast(m){const t=$('#ts');t.textContent=m;t.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>t.classList.remove('on'),2800)}
function initMap(){VISUALS.initMap({filter:F,selectedIndex:sel,onZoneSelect:openDr,onSafeZoneSelect:openSafe})}
function draw(){VISUALS.drawMap({filter:F,selectedIndex:sel,onZoneSelect:openDr,onSafeZoneSelect:openSafe})}
function openDr(i){sel=i;draw();const z=Z[i];$('#dr').classList.remove('safe-mode');$('#safeInfo').hidden=true;$('#drLabel').textContent='BITÁCORA DE ZONA';$('#drTitle').firstChild.textContent='Añadir información complementaria';$('#dz').textContent='Zona '+z[0];$('#zt').textContent=z[0]+' · Septiembre 2026';$('#zs').textContent=VISUALS.countZone(z,F)+' reportes · Datos de demostración';updSt();$('#dr').classList.add('on');$('#tx').focus()}
function openSafe(zone){sel=-1;draw();$('#dr').classList.add('safe-mode','on');$('#drLabel').textContent='INFORMACIÓN DE ZONA SEGURA';$('#drTitle').firstChild.textContent='Zona segura';$('#dz').textContent='';$('#zt').textContent=zone.name;$('#zs').textContent='Marcada como zona segura';$('#safeHeading').textContent=zone.name;$('#safeText').textContent=zone.name+' está identificada como zona segura en esta vista.';$('#safeMeta').textContent=zone.detail;$('#safeInfo').hidden=false;$('#dx').focus()}
function closeDr(){sel=-1;$('#dr').classList.remove('on','safe-mode');$('#safeInfo').hidden=true;$('#drLabel').textContent='BITÁCORA DE ZONA';draw()}
$('#dx').onclick=closeDr;document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(a)show(a.dataset.go)});document.addEventListener('keydown',e=>{const a=e.target.closest&&e.target.closest('[data-go]');if(e.key==='Enter'&&a)show(a.dataset.go);if(e.key==='Escape')closeDr()});
function panicStamp(d){const p=n=>String(n).padStart(2,'0');return{f:d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()),h:p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds()),createdAt:d.toISOString(),timezoneOffset:d.getTimezoneOffset()}}
let panicStatusTimer=0;
function showPanicStatus(message){if(!$('#map').classList.contains('on')){toast(message);return}const s=$('#panicStatus');s.textContent=message;s.hidden=false;clearTimeout(panicStatusTimer);panicStatusTimer=setTimeout(()=>s.hidden=true,10000)}
function requestPanicLocation(code,done){
 const record=R.find(x=>x.id===code);if(!record){if(done)done();return}
 const finish=message=>{savePanicRecords();rr();ri();renderSummary();showPanicStatus(message);if(done)done()};
 const failed=reason=>{record.lat=record.lng=record.accuracy=null;record.gpsText='Ubicación no disponible';record.locationError=reason;const report=INC.find(x=>x.c===code);if(report)Object.assign(report,{lat:null,lng:null,accuracy:null,gpsText:record.gpsText,locationError:reason});finish('Alerta guardada con fecha y hora. No se obtuvo la ubicación ('+reason+'); puedes reintentarla o completar el resto en Gestión de registros.')};
 if(!navigator.geolocation){failed('geolocalización no disponible');return}
 try{navigator.geolocation.getCurrentPosition(pos=>{const c=pos.coords;record.lat=c.latitude;record.lng=c.longitude;record.accuracy=c.accuracy;record.gpsText=gpsLabel(record);record.locationError='';record.locationCapturedAt=new Date().toISOString();const report=INC.find(x=>x.c===code);if(report)Object.assign(report,{lat:record.lat,lng:record.lng,accuracy:record.accuracy,gpsText:record.gpsText,locationError:'',locationCapturedAt:record.locationCapturedAt});finish('Alerta guardada · ubicación GPS registrada ('+record.gpsText+').')},err=>{const reason=err.code===1?'permiso denegado':err.code===2?'señal no disponible':'tiempo de espera agotado';failed(reason)},{enableHighAccuracy:true,maximumAge:0,timeout:15000})}catch(e){failed('el navegador no permitió solicitarla')}
}
function startPanicAlert(){
 const button=$('#panicBtn');if(button.disabled)return;button.disabled=true;button.querySelector('span').textContent='Registrando alerta…';
 const now=new Date(),ts=panicStamp(now),code='PAN-'+ts.f.replace(/-/g,'')+'-'+ts.h.replace(/:/g,'')+'-'+Math.random().toString(36).slice(2,5).toUpperCase();
 const entry={id:code,c:code,panic:true,o:'Alerta de pánico',f:ts.f,h:ts.h,z:null,t:null,d:'',lat:null,lng:null,accuracy:null,gpsText:'Ubicación pendiente',createdAt:ts.createdAt,timezoneOffset:ts.timezoneOffset};
 R.push(entry);INC.push({...entry});const saved=savePanicRecords();rr();ri();renderSummary();
 showPanicStatus(saved?'Alerta guardada. Solicitando permiso de ubicación…':'Alerta guardada en esta sesión. Solicitando permiso de ubicación…');
 requestPanicLocation(code,()=>{button.disabled=false;button.querySelector('span').textContent='Alerta de pánico'});
}
$('#panicBtn').onclick=startPanicAlert;
$('#retryGps').onclick=()=>{if(!ed||!ed.panic)return;const b=$('#retryGps');b.disabled=true;requestPanicLocation(ed.id,()=>{if(ed){$('#gpsValue').textContent=gpsLabel(ed);b.hidden=hasGps(ed)}b.disabled=false})};
// Franja horaria (dos controles que no se cruzan).
const r0=$('#r0'),r1=$('#r1'),rg=$('.rng');function rs(e){if(e&&e.target===r0&&+r0.value>=+r1.value)r0.value=Math.max(0,r1.value-1);if(e&&e.target===r1&&+r1.value<=+r0.value)r1.value=Math.min(24,+r0.value+1);$('#h0').textContent=p2(r0.value);$('#h1').textContent=p2(r1.value);rg.style.setProperty('--a',r0.value/24);rg.style.setProperty('--b',r1.value/24)}r0.oninput=r1.oninput=rs;
$('#ap').onclick=()=>{F.t=[...$$('.ft input')].map(c=>+c.checked);F.a=+r0.value;F.b=+r1.value;draw();toast('Filtros aplicados.')};$('#pdf').onclick=()=>{toast('Preparando PDF…');setTimeout(()=>{try{print()}catch(e){}},400)};
// Fecha y hora tomadas del dispositivo (zona horaria local del usuario).
function stamp(){const n=new Date(),p=x=>String(x).padStart(2,'0');return{f:n.getFullYear()+'-'+p(n.getMonth()+1)+'-'+p(n.getDate()),h:p(n.getHours())+':'+p(n.getMinutes()),v:p(n.getDate())+'/'+p(n.getMonth()+1)+'/'+n.getFullYear()}}function updSt(){const s=stamp();$('#st').textContent='Se registrará automáticamente: '+s.v+' · '+s.h+' (hora del dispositivo)'}setInterval(()=>{if($('#dr').classList.contains('on')&&!$('#dr').classList.contains('safe-mode'))updSt()},15000);
// Bitácora de zona.
$('#tx').oninput=e=>$('#cc').textContent=e.target.value.length+' / 1.000 caracteres';$('#sv').onclick=()=>{const t=$('#tx'),o=$('#or'),ty=$('#mapType');if(sel<0)return toast('Selecciona primero una zona con reportes.');if(!t.value.trim())return toast('Escribe el resumen de hallazgos antes de guardar.');if(!ty.value)return toast('Selecciona el tipo de incidente.');if(!o.value)return toast('Selecciona el origen de la información.');const s=stamp();R.push({id:'R-'+String(R.length+1).padStart(3,'0'),o:o.value,f:s.f,h:s.h,z:Z[sel][0],t:ty.value,d:t.value.trim()});INC.push({c:'ACC-'+String(INC.length+1).padStart(4,'0'),f:s.f,h:s.h,z:Z[sel][0],d:t.value.trim(),o:o.value,t:ty.value});saveRegistryRecords();ri();ch=[];filterZones=[];filterTypes=[];missingOnly=false;$('#filterDate').value='';$('#missingToggle').classList.remove('on');$('#missingToggle').setAttribute('aria-pressed','false');$$('.cp[data-c]').forEach(x=>x.classList.toggle('on',!x.dataset.c));$$('#zoneChoices .cp,#typeChoices .cp').forEach(x=>x.classList.remove('on'));rr();renderSummary();toast('Guardado en la bitácora de '+Z[sel][0]+' y en Gestión de registros ('+s.v+' · '+s.h+').');t.value=o.value=ty.value='';$('#cc').textContent='0 / 1.000 caracteres';closeDr()};draw();

// Comparativa: gráficas de línea A y B (misma escala para A y B)
// Períodos editables: sin datos reales, las series se simulan (la misma fecha siempre da la misma serie)
// Cada período se define con UNA fecha de inicio y abarca 30 días (se corta en la fecha de hoy del dispositivo). Rango permitido: 01/01/2020 hasta hoy
const D0={a:'2026-09-01',b:'2026-10-01'},LV={a:'2026-09-01',b:'2026-10-01'},MIN='2020-01-01',M3=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const hoy=()=>stamp().f;
const fin=a=>{const e=add(a,29),h=hoy();return e>h?h:e};
const fx=s=>{const[y,m,d]=s.split('-');return +d+' '+M3[m-1]+' '+y};
const rgp=(a,b)=>fx(a)+' – '+fx(b);
const PRE=DATA.predefinedComparisons;
const nd=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5)+1;
const add=(a,o)=>{const d=new Date(a);d.setUTCDate(d.getUTCDate()+o);return d.toISOString().slice(0,10)};
const lbl=(a,b,i)=>add(a,3*i).slice(8)+'-'+add(a,Math.min(3*i+2,nd(a,b)-1)).slice(8);
function rnd(k){let s=0;for(const c of k)s=(s*31+c.charCodeAt(0))>>>0;return()=>(s=(s*1664525+1013904223)>>>0)/4294967296}
function ser(a,b){const k=a+'|'+b;if(PRE[k])return PRE[k];const n=Math.ceil(nd(a,b)/3),r=rnd(k);let v=6+r()*8;const o=[];for(let i=0;i<n;i++){v=Math.min(20,Math.max(3,v+(r()-.5)*8));o.push(Math.round(v))}return o}
function rcmp(){
 const s0=x=>$('#'+x+'0').value||D0[x],P=['a','b'].map(x=>[s0(x),fin(s0(x))]),S=P.map(p=>ser(p[0],p[1])),mv=Math.max(...S.flat()),st=mv>25?10:5,mx=Math.max(20,Math.ceil(mv/st)*st);
 [0,1].forEach(k=>{
  const[a,b]=P[k],d=S[k],n=d.length,tot=d.reduce((s,v)=>s+v,0),id='ab'[k],lab=[...new Set([0,Math.floor((n-1)/2),n-1])].map(i=>[lbl(a,b,i),i]);
  VISUALS.drawLineChart('#c'+id,d,k?'#d6d6e2':'#b79ee3',mx,st,lab);
  $('#t'+id).textContent=tot;
  $('#l'+id).textContent=k?'B · Simulación ilustrativa, '+nd(a,b)+' días':'A · Distribución ilustrativa, total base '+tot;
 });
 $('#sa').textContent=(PRE[P[0].join('|')]?'Base de demostración':'Muestra simulada')+' · '+rgp(...P[0]);$('#sb').textContent=rgp(...P[1])+' · Muestra simulada · No es evidencia real';
 $('#sc').textContent='Misma escala · A: '+nd(...P[0])+' días · B: '+nd(...P[1])+' días';
}
function limCmp(){
 const a=$('#a0'),b=$('#b0'),h=hoy();
 a.min=MIN;a.max=add(h,-1);
 b.min=add(a.value||D0.a,1);b.max=h;
}
function chg(x,f2){
 const i=$('#'+x+'0'),hi=hoy(),a=$('#a0'),b=$('#b0');
 if(!i.value){if(f2)i.value=LV[x];limCmp();return}
 const min=x==='b'?add(a.value||D0.a,1):MIN,max=x==='a'?add(hi,-1):hi;
 if(i.value<min||i.value>max){
  i.value=LV[x];
  toast(x==='b'?'El período B debe empezar después del período A y no puede superar hoy.':'El período A debe estar entre el 01/01/2020 y ayer.');
  limCmp();return
 }
 LV[x]=i.value;
 if(x==='a'&&b.value<=i.value){b.value=add(i.value,1);LV.b=b.value}
 limCmp();rcmp();
}
['a','b'].forEach(x=>{const i=$('#'+x+'0');i.value=D0[x];i.addEventListener('change',()=>chg(x,false));i.addEventListener('blur',()=>chg(x,true))});
limCmp();rcmp();

// ===== Reportes =====
const MS=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
$('#gm').innerHTML=MS.map((m,i)=>`<option${i==8?' selected':''}>${m}</option>`).join('');
$('#gg').onclick=()=>{$('#dj').textContent=$('#gj').value+' · '+$('#gm').value+' '+$('#gy').value;toast('Vista previa actualizada. No se exporta ningún archivo.')};
$('#aq').addEventListener('keydown',e=>{if(e.key!=='Enter')return;const q=e.target.value.trim().toUpperCase(),i=INC.findIndex(x=>x.c===q);if(i<0)return toast('No se encontró un incidente con ese código.');const w=il.children[i];w.scrollIntoView({behavior:'smooth',block:'start'});w.classList.add('hl');setTimeout(()=>w.classList.remove('hl'),2200);toast('Incidente '+INC[i].c+' encontrado.')});
$('#pr').onclick=()=>show('rep');

// ===== Gestión de registros =====
const MO=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const R=DATA.seedRecords.map(record=>({...record}));
$('#criticalZoneCount').textContent=Z.filter(zone=>zone[3].reduce((sum,value)=>sum+value,0)>=DATA.privacy.criticalZoneReports).length;
$('#criticalZoneLabel').textContent='Áreas con '+DATA.privacy.criticalZoneReports+' reportes o más';
const REGISTRY_KEY='acompanha.registry.records.v1';
const PANIC_KEY='acompanha.panic.records.v1';
function readRegistryRecords(){try{const saved=JSON.parse(localStorage.getItem(REGISTRY_KEY)||'[]');return Array.isArray(saved)?saved.filter(x=>x&&x.id):[]}catch(e){return[]}}
function saveRegistryRecords(){try{localStorage.setItem(REGISTRY_KEY,JSON.stringify(R));return true}catch(e){return false}}
function readPanicRecords(){try{const saved=JSON.parse(localStorage.getItem(PANIC_KEY)||'[]');return Array.isArray(saved)?saved.filter(x=>x&&x.panic&&x.id):[]}catch(e){return[]}}
function savePanicRecords(){try{localStorage.setItem(PANIC_KEY,JSON.stringify(R.filter(x=>x.panic)));return saveRegistryRecords()}catch(e){return false}}
readRegistryRecords().forEach(x=>{const i=R.findIndex(r=>r.id===x.id);if(i<0)R.push(x);else R[i]={...R[i],...x}});
readPanicRecords().forEach(x=>{const i=R.findIndex(r=>r.id===x.id);if(i<0)R.push(x);else R[i]={...R[i],...x}});
let ch=[],filterZones=[],filterTypes=[],missingOnly=false,ed=null;
const fd=s=>{const[a,b,c]=s.split('-');return +c+' '+MO[b-1]+' '+a};
const PE=`<svg class='i' style='width:13px;height:13px'><use href='#pen'/></svg>`;
const escCell=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sc=(r,v)=>'<td>'+(v?escCell(v):`<span class=si>Sin información</span><button class=pe data-e=${r.id} aria-label=Completar>${PE}</button>`)+'</td>';
const hasGps=r=>r.lat!==null&&r.lat!==undefined&&r.lng!==null&&r.lng!==undefined&&Number.isFinite(+r.lat)&&Number.isFinite(+r.lng);
const gpsLabel=r=>!r.panic?'—':hasGps(r)?`${(+r.lat).toFixed(6)}, ${(+r.lng).toFixed(6)} · precisión ±${Math.round(+r.accuracy||0)} m`:r.gpsText||'Ubicación no disponible';
function rr(){
 const date=$('#filterDate').value;
 const missing=r=>[r.f,r.h,r.z,r.t,r.d].some(x=>!x)||(r.panic&&!hasGps(r));
 const L=R.filter(r=>(!ch.length||ch.includes(r.o))&&(!date||r.f===date)&&(!filterZones.length||filterZones.includes(r.z||'__missing__'))&&(!filterTypes.length||filterTypes.includes(r.t||'__missing__'))&&(!missingOnly||missing(r)));
 const m=L.reduce((s,r)=>s+[r.f,r.h,r.z,r.t,r.d].filter(x=>!x).length+(r.panic&&!hasGps(r)?1:0),0);
 $('#rb').innerHTML=L.map(r=>`<tr data-v=${r.id}><td><button class=idb>${r.id}</button></td><td>${r.o}</td>${sc(r,r.f&&fd(r.f))}${sc(r,r.h)}${sc(r,r.z)}${sc(r,r.t)}${sc(r,gpsLabel(r))}${sc(r,r.d)}</tr>`).join('');
 $('#wn').textContent=m?m+(m==1?' celda por completar':' celdas por completar'):'Sin celdas por completar';
 const channels=ch.length?ch.join(', '):'Todos los canales';
 $('#rc').textContent=L.length+' registros · '+channels+(date?' · '+fd(date):'')+(filterZones.length?' · Zona: '+filterZones.map(x=>x==='__missing__'?'Sin información':x).join(', '):'')+(filterTypes.length?' · Tipo: '+filterTypes.map(x=>x==='__missing__'?'Sin clasificar':x).join(', '):'')+(missingOnly?' · Información pendiente':'');
 $('#pg').textContent='‹ 1–'+L.length+' de '+L.length+' ›';
}
$$('.cp[data-c]').forEach(b=>b.onclick=()=>{const c=b.dataset.c;if(!c)ch=[];else ch=ch.includes(c)?ch.filter(x=>x!==c):[...ch,c];$$('.cp[data-c]').forEach(x=>x.classList.toggle('on',x.dataset.c?ch.includes(x.dataset.c):!ch.length));rr()});
$('#filterDate').addEventListener('change',rr);
$('#filterCalendar').onclick=()=>{const i=$('#filterDate');if(i.showPicker)i.showPicker();else i.focus()};
$('#missingToggle').onclick=()=>{missingOnly=!missingOnly;$('#missingToggle').classList.toggle('on',missingOnly);$('#missingToggle').setAttribute('aria-pressed',String(missingOnly));rr()};
$('#zoneChoices').addEventListener('click',e=>{const b=e.target.closest('[data-zone]');if(!b)return;const v=b.dataset.zone;filterZones=filterZones.includes(v)?filterZones.filter(x=>x!==v):[...filterZones,v];b.classList.toggle('on',filterZones.includes(v));rr()});
$('#typeChoices').addEventListener('click',e=>{const b=e.target.closest('[data-type]');if(!b)return;const v=b.dataset.type;filterTypes=filterTypes.includes(v)?filterTypes.filter(x=>x!==v):[...filterTypes,v];b.classList.toggle('on',filterTypes.includes(v));rr()});
$('#clearFilters').onclick=()=>{$('#filterDate').value='';ch=[];filterZones=[];filterTypes=[];missingOnly=false;$('#missingToggle').classList.remove('on');$('#missingToggle').setAttribute('aria-pressed','false');$$('.cp[data-c]').forEach(x=>x.classList.toggle('on',!x.dataset.c));$$('#zoneChoices .cp,#typeChoices .cp').forEach(x=>x.classList.remove('on'));rr()};
$('#rb').addEventListener('click',e=>{const pe=e.target.closest('.pe');if(pe)return openMd(pe.dataset.e);const tr=e.target.closest('tr[data-v]');if(tr)openVw(tr.dataset.v)});
$('#fz').innerHTML=`<option value=''>Sin información</option>`+['Estación Norte','Paradero Central','Mercado','Av. Central','Parque Central','Centro'].map(z=>`<option>${z}</option>`).join('');
$('#ftp').innerHTML=`<option value=''>Sin clasificar</option>`+['Verbal','Seguimiento','Físico'].map(z=>`<option>${z}</option>`).join('');
const availableZones=[...new Set([...Z.map(z=>z[0]),...R.map(r=>r.z).filter(Boolean)])];
const choice=(attr,val,label)=>"<button type='button' class='cp filterChoice' data-"+attr+"='"+val+"'><svg class='i'><use href='#chk'/></svg>"+label+"</button>";
$('#zoneChoices').innerHTML=availableZones.map(z=>choice('zone',z,z)).join('');
$('#typeChoices').innerHTML=['Verbal','Seguimiento','Físico'].map(t=>choice('type',t,t)).join('');
// Si el dato es desconocido, el campo queda vacío y bloqueado: nunca se rellena con valores estimados
function unk(i,u,ty){i.disabled=u.checked;i.type=u.checked?'text':ty;if(u.checked)i.value='';i.placeholder='Sin información'}
$('#fu').onchange=()=>unk($('#ff'),$('#fu'),'date');$('#fk').onchange=()=>unk($('#fh'),$('#fk'),'time');
function openMd(id){
 const now=stamp();ed=id?R.find(r=>r.id===id):null;const r=ed||{o:'Llamada',f:now.f,h:now.h,z:null,t:null};
 $('#fo').value=r.o||'';
 $('#fu').checked=!r.f;unk($('#ff'),$('#fu'),'date');if(r.f)$('#ff').value=r.f;
 $('#fk').checked=!r.h;unk($('#fh'),$('#fk'),'time');if(r.h)$('#fh').value=r.h;
 $('#fz').value=r.z||'';$('#ftp').value=r.t||'';$('#fdsc').value=r.d||'';
 $('#gpsField').hidden=!r.panic;$('#gpsValue').textContent=r.panic?gpsLabel(r):'';$('#retryGps').hidden=!r.panic||hasGps(r);$('#retryGps').disabled=false;
 $('#ov').classList.add('on');$('#fo').focus();
}
function closeMd(){$('#ov').classList.remove('on')}
$('#nr').onclick=()=>openMd();
$('#mc').onclick=$('#mx').onclick=closeMd;
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')closeMd()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMd()});
$('#ms').onclick=()=>{
 const v={o:$('#fo').value||null,f:$('#fu').checked?null:$('#ff').value||null,h:$('#fk').checked?null:$('#fh').value||null,z:$('#fz').value||null,t:$('#ftp').value||null,d:$('#fdsc').value.trim()||null};
 const missing=[];if(!v.f)missing.push('la fecha');if(!v.h)missing.push('la hora');if(!v.z)missing.push('la zona');if(!v.t)missing.push('el tipo de incidente');if(!v.o)missing.push('el canal de origen');
 if(missing.length&&!(ed&&ed.panic)){const q=missing.length===1?'¿Estás seguro de registrar el incidente sin '+missing[0]+'?':'¿Estás seguro de registrar el incidente sin estos datos: '+missing.join(', ')+'?';if(!confirm(q))return}
 if(ed){Object.assign(ed,v);if(ed.panic){const linked=INC.find(x=>x.c===ed.id);if(linked)Object.assign(linked,v);savePanicRecords();ri()}}else R.push({id:'R-'+String(R.length+1).padStart(3,'0'),...v});
 saveRegistryRecords();ch=[];$$('.cp[data-c]').forEach(x=>x.classList.toggle('on',!x.dataset.c));
 closeMd();rr();renderSummary();toast('Reporte guardado.');
};
rr();

function renderSummary(){
 const categories=['Verbal','Seguimiento','Físico'];
 const palette=['#b79ee3','#8a779f','#675f7d','#4e5068','#9d8ac1','#8171a2','#675f7d','#b9a7d8'];
 const hours=[0,0,0,0],hourLabels=['0–6','6–12','12–18','18–24'];
 R.forEach(r=>{if(!r.h)return;const h=+r.h.split(':')[0];hours[Math.min(3,Math.floor(h/6))]++});
 const zoneNames=[...new Set([...Z.map(z=>z[0]),...R.map(r=>r.z).filter(Boolean)])];
 const zoneLabels=zoneNames;
 const zoneCounts=zoneLabels.map(z=>z==='Sin información'?R.filter(r=>!r.z).length:R.filter(r=>r.z===z).length);
 const typeCounts=categories.map(t=>R.filter(r=>(r.t||'Sin clasificar')===t).length);
 const chart=(labels,values,colors)=>{
  const max=Math.max(1,...values),top=Math.ceil(max/5)*5||1;
  return '<div class="yl"><span>'+top+'</span><span>'+Math.ceil(top*.75)+'</span><span>'+Math.ceil(top*.5)+'</span><span>'+Math.ceil(top*.25)+'</span><span>0</span></div><div class="bars">'+labels.map((l,i)=>'<div class="bar" style="height:'+Math.max(values[i]?4:0,values[i]/top*100)+'%;background:'+colors[i%colors.length]+'"><em>'+values[i]+'</em><span>'+l+'</span></div>').join('')+'</div>'
 };
 $$('.chartMode').forEach(sel=>{
  const mode=sel.value,chartId=sel.dataset.chart,title=$('#'+sel.dataset.title),sub=$('#'+sel.dataset.sub);
  let labels,values,heading,description;
  if(mode==='hours'){labels=hourLabels;values=hours;heading='Distribución por franja horaria';description='Casos con hora registrada · intervalos de 6 horas'}
  else if(mode==='zones'){labels=zoneLabels;values=zoneCounts;heading='Distribución por zona';description='Casos registrados por zona'}
  else{labels=categories;values=typeCounts;heading='Tipos de incidente';description='Casos registrados · Clasificación principal'}
  title.textContent=heading;sub.textContent=description;
  $('#'+chartId).innerHTML=VISUALS.renderBarChart(labels,values,palette,DATA.privacy.minimumAggregateCount);
 });
 const peak=hours.indexOf(Math.max(...hours)),known=hours.reduce((a,b)=>a+b,0);
 $('#totalCount').textContent=R.length;
 $('#peakRange').textContent=known?['00:00 - 06:00','06:00 - 12:00','12:00 - 18:00','18:00 - 24:00'][peak]:'Sin datos';
 $('#peakSub').textContent=known?hours[peak]+' de '+known+' reportes con hora registrada':'No hay horas registradas';
 const latest=[...R].sort((a,b)=>(b.f||'').localeCompare(a.f||'')||(b.h||'').localeCompare(a.h||'')).slice(0,5);
 $('#latestRows').innerHTML=latest.map(r=>'<tr data-latest="'+r.id+'"><td>'+(r.f?fd(r.f):'Sin información')+'</td><td>'+(r.h||'Sin información')+'</td><td>'+(r.z||'Sin información')+'</td><td>'+(r.t||'Sin clasificar')+'</td></tr>').join('');
}
$$('.chartMode').forEach(sel=>sel.addEventListener('change',renderSummary));$('#latestRows').addEventListener('click',e=>{const row=e.target.closest('[data-latest]');if(row)openVw(row.dataset.latest)});
$$('.dateTrigger[data-picker]').forEach(b=>b.addEventListener('click',()=>{const input=$('#'+b.dataset.picker);if(input.showPicker)input.showPicker();else input.focus()}));
renderSummary();

// ===== Directorio =====
const D=DATA.directory;
const nz=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function rd(){
 const q=nz($('#dq').value.trim()),L=D.filter(x=>nz(x.n+' '+x.d).includes(q));
 $('#dg').innerHTML=L.map(x=>`<div class='card dc'><h3><svg class='i'><use href='#${x.i}'/></svg>${x.n}</h3><p>${x.d}</p><div class='tl'><svg class='i'><use href='#phone'/></svg>${x.p||'Sin número · ver detalles'}</div><div class='acts'><button class='btn ghost' data-d='${D.indexOf(x)}'>Ver detalles de contacto</button>${x.t?`<a class='btn call' href='${x.t}'><svg class='i'><use href='#phone'/></svg>Llamar</a>`:''}</div></div>`).join('');
 $('#dn').hidden=L.length>0;$('#dn').textContent='No hay servicios que coincidan con la búsqueda.';
}
$('#dq').oninput=rd;
$('#dg').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b)openDt(+b.dataset.d)});
function openDt(i){const x=D[i];$('#dt').textContent=x.n;$('#db').innerHTML=`<p style='margin:0;font-size:13px;color:var(--mu)'>${x.d}</p>`+x.c.map(c=>`<div class='bx'><small>${c[0]}</small><b>${c[1]}</b></div>`).join('')+`<p class='mn'>Información de referencia de demostración. Verifica los datos en el canal oficial antes de derivar a una persona.</p>`;$('#dcl').hidden=!x.t;if(x.t)$('#dcl').href=x.t;$('#ov2').classList.add('on');$('#dc2').focus()}
function closeDt(){$('#ov2').classList.remove('on')}
$('#dc2').onclick=$('#dx2').onclick=closeDt;
$('#ov2').addEventListener('click',e=>{if(e.target.id==='ov2')closeDt()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDt()});
rd();

// ===== Incidente compartido (Reportes) y detalle de registro =====
const INC=DATA.seedReports.map(report=>({...report}));
readPanicRecords().forEach(x=>{if(!INC.some(r=>r.c===x.id))INC.push({...x,c:x.id})});
let vw='';
const fl=s=>{const[a,b,c]=s.split('-');return +c+' de '+MS[b-1].toLowerCase()+' de '+a};
// La tarjeta y la fila de impresión del HTML sirven de plantilla: cada bitácora genera su propia copia, en orden de llegada (la nueva queda debajo)
const ic0=$('#aut .card'),fr0=$('#aut .fr'),il=document.createElement('div');
il.id='il';il.style.cssText='display:flex;flex-direction:column;gap:36px';ic0.before(il);ic0.remove();fr0.remove();
function ri(){
 il.innerHTML='';
 INC.forEach(x=>{
  const c=ic0.cloneNode(true),f=fr0.cloneNode(true),w=document.createElement('div'),q=s=>c.querySelector(s);
  c.classList.toggle('panicReport',!!x.panic);
  q('#ia').textContent=x.f?fl(x.f):'Sin información';q('#ih').textContent=x.h||'Sin información';
  q('#iz').previousElementSibling.textContent=x.panic?'Ubicación GPS:':'Zona referencial:';
  q('#iz').textContent=x.panic?gpsLabel(x):(x.z||'Sin información')+' · Área pública de referencia';q('#ic').textContent='Código: '+x.c;
  const titleNode=[...q('.at').childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
  if(titleNode)titleNode.textContent=x.panic?'ALERTA DE PÁNICO · Registro automático':'Atención: Datos compartidos con autorización explícita de la usuaria';
  if(x.panic)q('.at use').setAttribute('href','#warn');
  q('#id1').textContent=x.panic?(x.d||'Alerta de pánico activada. Descripción pendiente de completar.'):(x.d||'[Aquí se mostrará la descripción compartida por la usuaria.]');
  q('#id2').textContent=x.panic?'La fecha y la hora se guardaron al activar la alerta. Los demás datos quedan pendientes para completar en Gestión de registros.':(x.d?'Origen de la información: '+x.o+'. Registro de bitácora sin identificación personal.':'Texto de posición para esta demostración. No contiene un testimonio real ni información que permita identificar a una persona.');
  const retry=q('[data-retry-location]');retry.hidden=!(x.panic&&!hasGps(x));retry.dataset.retryLocation=x.c;retry.onclick=()=>{retry.disabled=true;requestPanicLocation(x.c,()=>{if(retry.isConnected)retry.disabled=false})};
  [c,f].forEach(n=>n.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id')));
  const pb=f.querySelector('button');pb.removeAttribute('data-go');pb.dataset.printIncident=x.c;
  w.className=x.panic?'inc panicReport':'inc';w.dataset.c=x.c;
  if(x.panic){const note=f.querySelector('.fr span');if(note)note.textContent='Alerta de pánico · Ubicación GPS precisa, guardada en este navegador.';pb.innerHTML=`<svg class='i'><use href='#prn'/></svg>Imprimir alerta para acta`}
  w.append(c,f);il.append(w);
 });
 const hasAlerts=INC.some(x=>x.panic);$('#reportMeta').textContent=hasAlerts?'Alertas de pánico guardadas en este navegador':'Datos de demostración · No corresponde a un caso real';$('#reportMode').textContent=hasAlerts?'Registro local · Sin envío':'Vista autorizada · Simulación';
}

ri();

function escPrint(v){return String(v||'No indicado').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function printDocument(title,body){
 const w=window.open('','_blank','width=820,height=950');
 if(!w)return toast('Permite ventanas emergentes para imprimir o guardar como PDF.');
 w.document.open();
 w.document.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><title>'+escPrint(title)+'</title><style>@page{size:A4;margin:16mm}body{font:14px/1.5 Arial,sans-serif;color:#20212a;margin:0}header{border-bottom:2px solid #8b68eb;padding-bottom:12px;margin-bottom:20px}header small{letter-spacing:.12em;color:#706f7b}h1{font-size:22px;margin:8px 0}p{margin:4px 0 14px;color:#555}table{width:100%;border-collapse:collapse;margin-top:14px}th,td{border:1px solid #d8d8df;padding:8px;text-align:left;vertical-align:top}th{background:#f0eef6;font-size:12px}.label{font-weight:bold;width:160px}.desc{white-space:pre-wrap;border:1px solid #d8d8df;padding:12px;min-height:50px}.note{margin-top:20px;border-top:1px solid #ddd;padding-top:9px;font-size:10px;color:#666}</style></head><body>'+body+'</body></html>');
 w.document.close();setTimeout(()=>{w.focus();w.print()},350)
}
function printIncident(code){
 const x=INC.find(r=>r.c===code);if(!x)return toast('No se encontró el reporte asociado.');
 const locationLabel=x.panic?'Ubicación GPS':'Zona referencial',locationValue=x.panic?gpsLabel(x):x.z;
 const heading=x.panic?'Alerta de pánico':'Reporte para acta',classification=x.panic?'Ubicación sensible · Guardada localmente':'Datos anónimos';
 const note=x.panic?'Alerta registrada automáticamente; precisión GPS estimada por el dispositivo.':'Documento anonimizado para uso institucional. No contiene nombres ni domicilios.';
 const body='<header><small>ACOMPAÑA · PORTAL INSTITUCIONAL</small><h1>'+heading+'</h1><p>Registro '+escPrint(x.c)+' · '+classification+'</p></header><table><tbody><tr><th class="label">Fecha</th><td>'+escPrint(x.f?fl(x.f):'')+'</td></tr><tr><th class="label">Hora</th><td>'+escPrint(x.h)+'</td></tr><tr><th class="label">'+locationLabel+'</th><td>'+escPrint(locationValue)+'</td></tr><tr><th class="label">Tipo de incidente</th><td>'+escPrint(x.t)+'</td></tr><tr><th class="label">Origen</th><td>'+escPrint(x.o)+'</td></tr></tbody></table><h2>Resumen asociado</h2><div class="desc">'+escPrint(x.d)+'</div><div class="note">'+note+'</div>';
 printDocument(heading+' '+x.c,body)
}
function printSummaryReports(){
 if(!INC.length)return toast('No hay reportes para imprimir.');
 const counts=['Verbal','Seguimiento','Físico'].map(t=>'<tr><td>'+t+'</td><td>'+INC.filter(r=>r.t===t).length+'</td></tr>').join('')+'<tr><td>No indicado</td><td>'+INC.filter(r=>!r.t).length+'</td></tr>';
 const rows=INC.map(x=>'<tr><td>'+escPrint(x.c)+'</td><td>'+escPrint(x.f?fl(x.f):'')+'</td><td>'+escPrint(x.h)+'</td><td>'+escPrint(x.panic?gpsLabel(x):x.z)+'</td><td>'+escPrint(x.t)+'</td><td>'+escPrint(x.o)+'</td><td>'+escPrint(x.d)+'</td></tr>').join('');
 const body='<header><small>ACOMPAÑA · PORTAL INSTITUCIONAL</small><h1>Resumen de reportes</h1><p>'+INC.length+' reportes asociados · '+escPrint(stamp().v)+'</p></header><h2>Casos por tipo</h2><table><thead><tr><th>Tipo de incidente</th><th>Cantidad</th></tr></thead><tbody>'+counts+'<tr><th>Total</th><th>'+INC.length+'</th></tr></tbody></table><h2>Detalle de reportes</h2><table><thead><tr><th>Código</th><th>Fecha</th><th>Hora</th><th>Zona / ubicación GPS</th><th>Tipo</th><th>Origen</th><th>Resumen</th></tr></thead><tbody>'+rows+'</tbody></table><div class="note">Este resumen utiliza únicamente los reportes asociados en la sección Reportes. Las alertas de pánico aparecen aquí y en Gestión; incluyen ubicaciones GPS sensibles.</div>';
 printDocument('Resumen de reportes',body)
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-print-incident]');if(b)printIncident(b.dataset.printIncident)});
$('#printSummary').onclick=$('#printAllActs').onclick=printSummaryReports;

function openVw(id){
 const r=R.find(x=>x.id===id);vw=id;
 const g=(l,v)=>`<div class='bx'><small>${l}</small><b>${v||`<span class=si>Sin información</span>`}</b></div>`;
 $('#vt').textContent=r.id+' · '+r.o;
 $('#vb').innerHTML=`<div class='mg'>${g('Origen',r.o)}${g('Fecha',r.f&&fd(r.f))}${g('Hora',r.h)}${g('Zona',r.z)}${r.panic?g('Ubicación GPS',gpsLabel(r)):''}</div>`+g('Tipo de incidente',r.t)+(r.d?`<div class='bx'><small>Descripción</small><b style='font-weight:400;font-size:13px;white-space:pre-wrap;overflow-wrap:anywhere'></b></div>`:'');
 if(r.d)$('#vb>.bx:last-child b').textContent=r.d;
 $('#ov3').classList.add('on');$('#vc').focus();
}
function closeVw(){$('#ov3').classList.remove('on')}
$('#vc').onclick=$('#vx').onclick=closeVw;
$('#ve').onclick=()=>{closeVw();openMd(vw)};
$('#ov3').addEventListener('click',e=>{if(e.target.id==='ov3')closeVw()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeVw()});

// Horizonte urbano nocturno generado (sin imágenes externas)
(function(){
  let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;
  let h='',x=-10;
  while(x<350){
    const w=26+r()*34,ht=170+r()*260,y=600-ht;
    h+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+ht+'" fill="hsl(215 22% '+(9+r()*7)+'%)"/>';
    for(let wx=x+5;wx<x+w-6;wx+=8)for(let wy=y+8;wy<600;wy+=11)
      if(r()<.2)h+='<rect x="'+wx+'" y="'+wy+'" width="3" height="4" fill="#f3c97a" opacity="'+(.25+r()*.55).toFixed(2)+'"/>';
    x+=w+2+r()*4;
  }
  $('#sky').innerHTML=h;
})();
