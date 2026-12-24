const K='Organizador de Estudo.v1',$=s=>document.querySelector(s),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dia=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const base=()=>({mats:[],metas:[],sess:[],tema:'',alvo:120,cfg:{f:25,c:5,l:15,n:4,som:true},t:{modo:'pomo',mat:'',ini:0,acc:0,fase:'f',ciclo:0}});
let S=base(),pag='inicio',arq=false;
function ler(){try{const x=JSON.parse(localStorage.getItem(K));if(x)S=Object.assign(base(),x)}catch(e){aviso('Não foi possível ler os dados salvos.')}}
function salvar(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){aviso('Este navegador não está salvando os dados.')}}
function aviso(t){$('#aviso').textContent=t}
const dur=s=>{const m=Math.floor(s/60);return m<60?m+' min':Math.floor(m/60)+' h '+m%60+' min'};
const mat=id=>S.mats.find(m=>m.id===id);
const nomeMat=id=>{const m=mat(id);return m?m.icone+' '+esc(m.nome):'Sem matéria'};
const soma=a=>a.reduce((t,s)=>t+s.seg,0);
const opts=sel=>'<option value="">Sem matéria</option>'+S.mats.filter(m=>!m.arq).map(m=>`<option value="${m.id}" ${m.id===sel?'selected':''}>${m.icone} ${esc(m.nome)}</option>`).join('');
function sequencia(){const d=new Set(S.sess.map(s=>s.dia)),x=new Date();let n=0;if(!d.has(dia(x)))x.setDate(x.getDate()-1);while(d.has(dia(x))){n++;x.setDate(x.getDate()-1)}return n}
const barra=(a,b)=>`<div class="bar" role="progressbar" aria-valuenow="${a}" aria-valuemax="${b}"><i style="width:${b?Math.min(100,a/b*100):0}%"></i></div>`;
const ED={delBloco:['plano','mat ini:Início:time fim:Fim:time top:Tópico tipo:Atividade'],delEv:['ev','tit:Título dia:Data:date tipo:Tipo'],delErro:['erros','mat top:Tópico q:Enunciado minha:Minha_resposta certa:Resposta_correta motivo:Motivo exp:Explicação'],delQ:['qs','mat dia:Data:date top:Tópico fonte:Fonte total:Total_feito:number ok:Acertos:number']};
const btn=(a,t,id='',c='')=>(ED[a]?`<button data-a="editar" data-id="${id}" data-i="${a}">Editar</button> `:'')+`<button class="${c}" data-a="${a}" data-id="${id}">${t}</button>`;
const vazio=(t,a,r)=>`<div class="card"><p>${t}</p>${btn(a,r,'','p')}</div>`;
const P={inicio:['🏠','Início'],materias:['📚','Matérias'],metas:['🎯','Metas'],timer:['⏱️','Cronômetro']};
const metaItem=g=>`<div class="row"><input type="checkbox" data-a="feito" data-id="${g.id}" ${g.ok?'checked':''} aria-label="Concluir ${esc(g.txt)}"><span class="g ${g.ok?'done':''}">${esc(g.txt)}</span>${btn('delMeta','Excluir',g.id)}</div>`;
const V={
inicio(){const hj=S.sess.filter(s=>s.dia===dia()),g=S.metas.filter(m=>m.dia===dia()),ok=g.filter(m=>m.ok).length,seg=soma(hj),n=sequencia();
return `<h1>Seu dia</h1><p class="m">${new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}</p>
${S.mats.length?'':vazio('Comece cadastrando a primeira matéria. Depois defina metas e inicie o cronômetro.','novaMat','Criar matéria')}
<div class="grid"><div class="card"><p class="big">${dur(seg)}</p>estudados hoje${barra(Math.floor(seg/60),S.alvo)}<span class="m">meta de ${S.alvo} min</span> ${btn('alvo','Alterar')}</div>
<div class="card"><p class="big">${ok}/${g.length}</p>metas concluídas${barra(ok,g.length)}</div>
<div class="card"><p class="big">${n} ${n===1?'dia':'dias'}</p>em sequência</div></div>
<p>${btn('ir',S.t.ini?'Ver cronômetro em andamento':'Abrir cronômetro','timer','p')}</p>
<div class="card"><h2>Metas de hoje</h2>${g.map(metaItem).join('')||'<p class="m">Nenhuma meta para hoje.</p>'}<p>${btn('ir','Gerenciar metas','metas')}</p></div>`},
materias(){const l=S.mats.filter(m=>!!m.arq===arq);
return `<h1>Matérias</h1><div class="row">${btn('novaMat','Nova matéria','','p')}${btn('arqs',arq?'Ver ativas':'Ver arquivadas')}</div><p></p>`+(l.map(m=>`<div class="card" style="border-left:8px solid ${m.cor}"><h2>${m.icone} ${esc(m.nome)}</h2><p><b>${dur(soma(S.sess.filter(s=>s.mat===m.id)))}</b> estudados</p>${extra(m)}
${m.topicos.map((t,i)=>`<div class="row"><span class="g">${esc(t)}</span><button data-a="delTop" data-id="${m.id}" data-i="${i}" aria-label="Remover tópico">✕</button></div>`).join('')||'<p class="m">Sem tópicos ainda.</p>'}
<form class="row" data-f="topico" data-id="${m.id}"><input class="g" name="t" required placeholder="Novo tópico"><button>Adicionar</button></form><p></p>
<div class="row">${btn('editMat','Editar',m.id)}${btn('arquivar',m.arq?'Reativar':'Arquivar',m.id)}${btn('delMat','Excluir',m.id)}</div></div>`).join('')||`<p class="card">${arq?'Nenhuma matéria arquivada.':'Crie uma matéria para cada disciplina, idioma ou tema que você estuda.'}</p>`)},
metas(){const g=S.metas.filter(m=>m.dia===dia()),ant=S.metas.filter(m=>m.dia<dia()&&!m.ok);
return `<h1>Metas do dia</h1>${barra(g.filter(m=>m.ok).length,g.length)}<p class="m">${g.filter(m=>m.ok).length} de ${g.length} concluídas</p>
<form class="card row" data-f="meta"><input class="g" name="t" required placeholder="Ex.: resolver 20 questões"><select name="p" aria-label="Prioridade"><option value="1">Alta</option><option value="2" selected>Média</option><option value="3">Baixa</option></select><button class="p">Adicionar meta</button></form>
${ant.length?`<p>${btn('trazer',`Trazer ${ant.length} pendente(s) de dias anteriores`)}</p>`:''}
${['Alta','Média','Baixa'].map((n,i)=>`<div class="card"><h2>Prioridade ${n.toLowerCase()}</h2>${g.filter(m=>m.p==i+1).map(metaItem).join('')||'<p class="m">Nada aqui.</p>'}</div>`).join('')}`},
timer(){const t=S.t,c=S.cfg,pm=t.modo==='pomo',nm={f:'Foco',c:'Pausa curta',l:'Pausa longa'};
return `<h1>Cronômetro</h1><div class="row">${btn('modo','Pomodoro','pomo',pm?'p':'')}${btn('modo','Livre','livre',pm?'':'p')}</div><p></p>
<div class="card"><label>Matéria<select data-a="matT">${opts(t.mat)}</select></label>
<p style="text-align:center">${pm?`${nm[t.fase]}, ciclo ${t.ciclo%c.n+1} de ${c.n}`:'Tempo livre'}</p><div class="clock" id="rel"></div>
<div class="row" style="justify-content:center">${btn('play',t.ini?'Pausar':t.acc?'Continuar':'Iniciar','','p')}${btn('fim',pm&&t.fase!=='f'?'Pular pausa':'Encerrar e salvar')}${btn('zerar','Descartar')}</div></div>
${pm?`<form class="card" data-f="cfg"><h2>Ajustes do Pomodoro</h2><div class="grid">${[['f','Foco (min)'],['c','Pausa curta'],['l','Pausa longa'],['n','Ciclos']].map(([k,r])=>`<label>${r}<input type="number" name="${k}" min="1" max="180" value="${c[k]}" required></label>`).join('')}</div><label><span class="row"><input type="checkbox" name="som" ${c.som?'checked':''} style="width:auto;display:inline">Alerta sonoro</span></label><button>Salvar ajustes</button></form>`:''}
<div class="card"><h2>Sessões de hoje</h2>${S.sess.filter(s=>s.dia===dia()).map(s=>`<div class="row"><span class="g">${nomeMat(s.mat)}: ${dur(s.seg)}</span>${btn('delSess','Excluir',s.id)}</div>`).join('')||'<p class="m">Sessões com pelo menos 1 minuto aparecem aqui.</p>'}</div>`}};
function render(){document.documentElement.dataset.theme=S.tema;
$('#nav').innerHTML='<b>Marca-texto</b>'+Object.entries(P).map(([k,[i,n]])=>btn('ir',`<span>${i}</span>${n}`,k,k===pag?'on':'')).join('')+btn('tema','<span>🌓</span>Tema');
$('#v').innerHTML=V[pag]();tique()}
const decorrido=()=>S.t.acc+(S.t.ini?Date.now()-S.t.ini:0);
const total=()=>S.cfg[S.t.fase]*60000;
let ac;
function bip(){if(!S.cfg.som||!ac)return;const o=ac.createOscillator();o.connect(ac.destination);o.frequency.value=880;o.start();o.stop(ac.currentTime+.6)}
function registrar(ms,quando=new Date()){const seg=Math.floor(ms/1000);if(seg<60){aviso('Sessão com menos de 1 minuto não foi salva.');return}S.sess.push({id:uid(),mat:S.t.mat,seg,dia:dia(quando)});aviso('Sessão salva: '+dur(seg)+'.')}
function encerrar(completa){const t=S.t,pm=t.modo==='pomo',ms=pm?Math.min(decorrido(),total()):decorrido();
const quando=pm&&t.ini&&decorrido()>=total()?new Date(t.ini+total()-t.acc):new Date();
if(!pm||t.fase==='f')registrar(ms,quando);
if(pm){if(t.fase==='f'){if(completa||ms>=total()){t.ciclo++;t.fase=t.ciclo%S.cfg.n?'c':'l'}}else t.fase='f'}
t.ini=0;t.acc=0;salvar();render()}
function manterDigitado(fn){const campos=()=>[...document.querySelectorAll('#v form :is(input:not([type=file]):not([type=checkbox]),select,textarea)')],chave=e=>[e.form.dataset.f,e.form.dataset.id,e.name].join('|');
const antes=new Map(campos().map(e=>[chave(e),e.value])),foco=document.activeElement?.form?chave(document.activeElement):'';fn();
for(const e of campos()){const k=chave(e);if(antes.has(k))e.value=antes.get(k);if(k===foco)e.focus()}}
function tique(){const t=S.t,pm=t.modo==='pomo';
if(pm&&t.ini&&decorrido()>=total()){bip();manterDigitado(()=>encerrar(true));return}
const s=pm?Math.ceil(Math.max(0,total()-decorrido())/1000):Math.floor(decorrido()/1000);
const txt=(s>=3600?Math.floor(s/3600)+':':'')+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
if($('#rel'))$('#rel').textContent=txt;document.title=t.ini?txt+' — Marca-texto':'Marca-texto — organize seus estudos'}
function formMat(id){const m=mat(id)||{nome:'',cor:'#3b49df',icone:'📘'};const d=$('#dlg');
d.innerHTML=`<form data-f="mat" data-id="${id||''}"><h2>${id?'Editar':'Nova'} matéria</h2><label>Nome<input name="nome" required maxlength="60" value="${esc(m.nome)}"></label><label>Ícone<select name="icone">${['📘','📐','🧪','🧬','🌎','⚖️','💻','🗣️','📜','🎨','🎵','📊'].map(i=>`<option ${i===m.icone?'selected':''}>${i}</option>`).join('')}</select></label><label>Cor<input type="color" name="cor" value="${m.cor}" style="height:44px"></label><div class="row"><button class="p">Salvar matéria</button>${btn('fechar','Cancelar').replace('<button','<button type="button"')}</div></form>`;d.showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id,t=S.t;
if((a.startsWith('del')||a==='zerar')&&!b.dataset.ok){b.dataset.ok=1;const o=b.textContent;b.textContent='Confirmar?';setTimeout(()=>{delete b.dataset.ok;b.textContent=o},3000);return}
mais(a,id,b);if(a==='novaMat')return formMat();if(a==='editMat')return formMat(id);if(a==='fechar')return $('#dlg').close();
if(a==='ir'){pag=id;aviso('');scrollTo(0,0);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)requestAnimationFrame(()=>$('#v').animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'}))}
if(a==='tema'){$('#dlg').innerHTML='<h2>Escolha um tema</h2><div class="grid">'+[['','Automático'],['light','Claro'],['dark','Escuro'],['sepia','Sépia'],['oceano','Oceano'],['lavanda','Lavanda'],['floresta','Floresta'],['meianoite','Meia-noite']].map(([k,n])=>btn('usaTema',n,k,S.tema===k?'p':'')).join('')+'</div><p>'+btn('fechar','Fechar')+'</p>';return $('#dlg').showModal()}
if(a==='usaTema'){S.tema=id;$('#dlg').close()}
if(a==='arqs')arq=!arq;
if(a==='arquivar'){const m=mat(id);m.arq=!m.arq;if(t.mat===id&&!t.ini&&!t.acc)t.mat=''}
if(a==='delMat'){S.mats=S.mats.filter(m=>m.id!==id);if(t.mat===id)t.mat=''}
if(a==='delTop')mat(id).topicos.splice(+b.dataset.i,1);
if(a==='delMeta')S.metas=S.metas.filter(m=>m.id!==id);
if(a==='delSess')S.sess=S.sess.filter(s=>s.id!==id);
if(a==='trazer')S.metas.forEach(m=>{if(!m.ok&&m.dia<dia())m.dia=dia()});
if(a==='alvo'){$('#dlg').innerHTML=`<form data-f="alvo"><label>Meta diária de estudo (minutos)<input type="number" name="v" min="1" max="1440" value="${S.alvo}" required></label><button class="p">Salvar meta</button></form>`;return $('#dlg').showModal()}
if(a==='modo'&&id!==t.modo){if(t.ini||t.acc)return aviso('Encerre ou descarte a sessão antes de trocar de modo.');t.modo=id;t.fase='f'}
if(a==='play'){try{ac=ac||new AudioContext();ac.resume()}catch(e){}if(t.ini){t.acc=decorrido();t.ini=0}else t.ini=Date.now()}
if(a==='fim'){if(t.ini||t.acc||(t.modo==='pomo'&&t.fase!=='f'))return encerrar(false);return aviso('Inicie o cronômetro primeiro.')}
if(a==='zerar'){t.ini=0;t.acc=0}
salvar();render()});
document.addEventListener('change',e=>{const a=e.target.dataset.a;if(a==='feito')S.metas.find(m=>m.id===e.target.dataset.id).ok=e.target.checked;else if(a==='matT')S.t.mat=e.target.value;else if(!maisMuda(e.target))return;salvar();render()});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f)),id=f.dataset.id,k=f.dataset.f;
if(k==='mat'){const nome=d.nome.trim();if(!nome)return;if(id)Object.assign(mat(id),d,{nome});else S.mats.push({id:uid(),...d,nome,topicos:[],arq:false});$('#dlg').close()}
if(k==='topico'&&d.t.trim())mat(id).topicos.push(d.t.trim());
if(k==='meta'&&d.t.trim())S.metas.push({id:uid(),txt:d.t.trim(),p:+d.p,dia:dia(),ok:false});
if(k==='alvo'){S.alvo=+d.v;$('#dlg').close()}
if(k==='cfg'){for(const x of ['f','c','l','n'])S.cfg[x]=Math.max(1,Math.round(+d[x]));S.cfg.som=!!d.som;aviso('Ajustes salvos.')}
maisForm(k,d,id,f);
salvar();render()});
addEventListener('storage',e=>{if(e.key===K){ler();render()}});
const soml=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return dia(d)};
const br=s=>s.split('-').reverse().slice(0,2).join('/');
let ref=dia(),vis='mes',refazer=false,fil={m:'',mo:'',q:''},per=7,foto='',arr='';
function fix(){for(const k of ['revs','feitas','erros','qs','plano','ev'])S[k]=S[k]||[];S.int=S.int||[1,7,15,30];S.desc=S.desc||[];S.perf=S.perf||{nome:'',obj:'',foto:'',q:20}}
Object.assign(P,{plano:['🗓️','Planejar'],calendario:['📅','Calendário'],revisoes:['🔁','Revisões'],erros:['📕','Erros'],questoes:['✍️','Questões'],perfil:['👤','Perfil']});
const campo=(n,r,t='text',v='',x='required')=>`<label>${r}<input type="${t}" name="${n}" value="${esc(v)}" ${x}></label>`;
const sel=(n,r,o,v='')=>`<label>${r}<select name="${n}" data-n="${n}">${o.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('')}</select></label>`;
const selM=()=>`<label>Matéria<select name="mat">${opts('')}</select></label>`;
const card=(t,c)=>`<div class="card"><h2>${t}</h2>${c}</div>`;
const form=(f,t,c,b)=>`<form class="card" data-f="${f}"><h2>${t}</h2><div class="grid">${c}</div><button class="p">${b}</button></form>`;
const nada=t=>`<p class="m">${t}</p>`;
const taxa=a=>{const t=a.reduce((x,q)=>x+q.total,0);return t?Math.round(a.reduce((x,q)=>x+q.ok,0)/t*100)+'%':'sem dados'};
const nq=a=>a.reduce((x,q)=>x+q.total,0);
function extra(m){const q=S.qs.filter(x=>x.mat===m.id),r=S.revs.filter(x=>x.mat===m.id).map(x=>x.data).sort();return `<p class="m">${nq(q)} questões, acerto: ${taxa(q)}, ${S.erros.filter(x=>x.mat===m.id).length} erros. Próxima revisão: ${r[0]?br(r[0]):'nenhuma'}</p>`}
const xp=()=>Math.floor(soma(S.sess)/60)+nq(S.qs)+S.metas.filter(m=>m.ok).length*10+S.feitas.length*15+S.plano.filter(p=>p.ok).length*5;
const nivel=()=>Math.floor(Math.sqrt(xp()/50))+1;
sequencia=()=>{const a=new Set([...S.sess,...S.qs].map(x=>x.dia).concat(S.feitas,S.metas.filter(m=>m.ok).map(m=>m.dia)));let d=dia(),n=0;if(!a.has(d))d=soml(d,-1);for(let i=0;i<3650;i++,d=soml(d,-1)){if(a.has(d))n++;else if(!S.desc.includes(new Date(d+'T12:00').getDay()))break}return n};
const ini0=V.inicio;V.inicio=()=>ini0()+(S.sess.length&&!(S.bk>soml(dia(),-7))?vazio('Seus dados ficam só neste navegador. Faça um backup para não perdê-los.','exportar','Fazer backup'):'')+`<div class="grid"><div class="card"><p class="big">${S.revs.filter(r=>r.data<=dia()).length}</p>revisões pendentes<p>${btn('ir','Revisar','revisoes')}</p></div><div class="card"><p class="big">${nq(S.qs.filter(q=>q.dia===dia()))}</p>questões hoje (meta ${S.perf.q})<p>${btn('ir','Registrar','questoes')}</p></div><div class="card"><p class="big">Nível ${nivel()}</p>${xp()} XP<p>${btn('ir','Ver conquistas','perfil')}</p></div></div>`;
V.plano=()=>{const l=S.plano.filter(p=>p.dia===ref).sort((a,b)=>a.ini.localeCompare(b.ini)),ant=S.plano.filter(p=>p.dia<dia()&&!p.ok).length;return `<h1>Planejamento</h1><label>Dia<input type="date" data-a="ref" value="${ref}"></label>${ant?`<p>${btn('remanejar',`Remanejar ${ant} pendente(s) para hoje`)}</p>`:''}`+form('bloco','Novo bloco',campo('ini','Início','time')+campo('fim','Fim','time')+selM()+campo('top','Tópico')+sel('tipo','Atividade',['Teoria','Questões','Revisão']),'Adicionar bloco')+(l.map(p=>`<div class="card row" draggable="true" data-b="${p.id}"><input type="checkbox" data-a="bloco" data-id="${p.id}" ${p.ok?'checked':''} aria-label="Concluído"><span class="g ${p.ok?'done':''}">${p.ini} às ${p.fim}, ${p.tipo}<br>${nomeMat(p.mat)}: ${esc(p.top)}</span>${btn('sobe','▲',p.id)}${btn('desce','▼',p.id)}${btn('delBloco','Excluir',p.id)}</div>`).join('')||nada('Monte seu dia: adicione um bloco acima. Arraste (ou use ▲▼) para trocar horários.'))};
const doDia=d=>[...S.ev.filter(e=>e.dia===d).map(e=>`📌 ${e.tipo}: ${esc(e.tit)} ${btn('delEv','Excluir',e.id)}`),...S.plano.filter(p=>p.dia===d).map(p=>`🗓️ ${p.ini} ${esc(p.top)}`),...S.revs.filter(r=>r.data===d).map(r=>`🔁 ${esc(r.txt)}`)];
V.calendario=()=>{let dias=[ref];if(vis!=='dia'){let i=vis==='mes'?ref.slice(0,8)+'01':ref;i=soml(i,-new Date(i+'T12:00').getDay());const [a,m]=ref.split('-');const n=vis==='mes'?Math.ceil((new Date(a,m-1,1).getDay()+new Date(a,m,0).getDate())/7)*7:7;dias=Array.from({length:n},(_,k)=>soml(i,k))}
const prox=S.ev.filter(e=>e.dia>=dia()).sort((a,b)=>a.dia.localeCompare(b.dia));
return `<h1>Calendário</h1><div class="row">${[['mes','Mês'],['semana','Semana'],['dia','Dia']].map(([k,n])=>btn('vis',n,k,vis===k?'p':'')).join('')}${btn('nav','‹','-1')}${btn('nav','›','1')}</div><h2>${new Date(ref+'T12:00').toLocaleDateString('pt-BR',{month:'long',year:'numeric',...(vis==='mes'?{}:{day:'numeric'})})}</h2>`+
(vis==='mes'?`<div class="card" style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;padding:6px;text-align:center">${[...'DSTQQSS'].map(x=>`<b>${x}</b>`).join('')}${dias.map(d=>{const n=doDia(d).length;return `<button data-a="abrir" data-id="${d}" style="padding:6px 0;min-width:0;opacity:${d.slice(0,7)===ref.slice(0,7)?1:.4};${d===dia()?'background:var(--hi)':''}">${+d.slice(8)}<br><small>${n||'&nbsp;'}</small></button>`}).join('')}</div>`:dias.map(d=>card(br(d),doDia(d).map(x=>`<p>${x}</p>`).join('')||nada('Livre.'))).join(''))+
card('Contagem regressiva',prox.map(e=>`<p>${esc(e.tit)}: <b>${Math.round((new Date(e.dia)-new Date(dia()))/864e5)} dia(s)</b></p>`).join('')||nada('Cadastre uma prova ou prazo.'))+form('ev','Nova data',campo('tit','Título')+campo('dia','Data','date',ref)+sel('tipo','Tipo',['Prova','Prazo','Data importante']),'Salvar data')};
V.revisoes=()=>{const g=(t,f)=>card(t,S.revs.filter(f).sort((a,b)=>a.data.localeCompare(b.data)).map(r=>`<p><b>${esc(r.txt)}</b><br><span class="m">${nomeMat(r.mat)}, ${br(r.data)}</span></p><div class="row">${r.data<=dia()?['Fácil','Médio','Difícil'].map((n,i)=>`<button data-a="nota" data-id="${r.id}" data-i="${i}">${n}</button>`).join(''):''}${btn('delRev','Excluir',r.id)}</div>`).join('')||nada('Nada aqui.'));
return `<h1>Revisões</h1>`+form('rev','Agendar revisão',selM()+campo('txt','Tópico'),'Agendar')+g('Atrasadas',r=>r.data<dia())+g('Hoje',r=>r.data===dia())+g('Futuras',r=>r.data>dia())+form('int','Intervalos (dias)',`<label>Aplicar em<select name="mat">${opts('').replace('Sem matéria','Todas (geral)')}</select></label>`+campo('v','Separados por vírgula','text',S.int.join(', ')),'Salvar intervalos')};
const MO=['Conteúdo','Atenção','Interpretação','Tempo'];
V.erros=()=>{const l=S.erros.filter(e=>(!fil.m||e.mat===fil.m)&&(!fil.mo||e.motivo===fil.mo)&&(e.q+e.top+e.exp).toLowerCase().includes(fil.q.toLowerCase()));return `<h1>Caderno de erros</h1>`+form('erro','Registrar erro',selM()+campo('top','Tópico')+campo('q','Enunciado','text','','')+campo('img','Imagem (opcional)','file','','accept="image/*"')+campo('minha','Minha resposta')+campo('certa','Resposta correta')+sel('motivo','Motivo',MO)+campo('exp','Explicação','text','',''),'Salvar erro')+
`<div class="row"><select data-a="fm" aria-label="Matéria">${opts(fil.m).replace('Sem matéria','Todas as matérias')}</select><select data-a="fmo" aria-label="Motivo"><option value="">Todos os motivos</option>${MO.map(x=>`<option ${x===fil.mo?'selected':''}>${x}</option>`).join('')}</select><input data-a="fq" placeholder="Buscar e Enter" value="${esc(fil.q)}">${btn('refazer',refazer?'Sair do modo refazer':'Modo refazer')}</div><p></p>`+(l.map(e=>`<div class="card"><b>${nomeMat(e.mat)}: ${esc(e.top)}</b><p>${esc(e.q)}</p>${e.img?`<img src="${e.img}" alt="Enunciado" style="max-width:100%">`:''}<details ${refazer?'':'open'}><summary>Resposta</summary><p>Minha: ${esc(e.minha)}<br>Correta: ${esc(e.certa)}<br>Motivo: ${e.motivo}<br>${esc(e.exp)}</p></details><div class="row">${btn('paraRev','Enviar para revisão',e.id)}${btn('delErro','Excluir',e.id)}</div></div>`).join('')||nada('Nenhum erro encontrado. Registre o primeiro acima.'))};
const graf=(r,v,max,t)=>`<div>${r}: ${t}${barra(v,max)}</div>`;
V.questoes=()=>{const l=S.qs.filter(q=>!per||q.dia>soml(dia(),-per)),ds=[...new Set(l.map(q=>q.dia))].sort(),mx=Math.max(1,...ds.map(d=>nq(l.filter(q=>q.dia===d))));return `<h1>Questões</h1>`+form('q','Registrar',campo('dia','Data','date',dia())+selM()+campo('top','Tópico')+campo('fonte','Fonte','text','','')+campo('total','Total feito','number','','required min="1"')+campo('ok','Acertos','number','','required min="0"'),'Salvar questões')+`<div class="row">${[[7,'7 dias'],[30,'30 dias'],[0,'Tudo']].map(([k,n])=>btn('per',n,k,per===k?'p':'')).join('')}</div><p></p>`+(l.length?card(`Acerto no período: ${taxa(l)}`,[...new Set(l.map(q=>q.mat))].map(m=>{const x=l.filter(q=>q.mat===m);return graf(nomeMat(m),parseInt(taxa(x)),100,taxa(x))}).join(''))+card('Questões por dia',ds.map(d=>{const n=nq(l.filter(q=>q.dia===d));return graf(br(d),n,mx,n)}).join(''))+card('Registros',l.map(q=>`<p>${br(q.dia)}, ${esc(q.top)} ${esc(q.fonte)}: ${q.ok}/${q.total} ${btn('delQ','Excluir',q.id)}</p>`).join('')):nada('Registre suas questões para ver os gráficos.'))};
V.perfil=()=>{const p=S.perf,w=soml(dia(),-new Date().getDay()),h=soma(S.sess)/3600;
const des=[['Estudar 5 horas',soma(S.sess.filter(s=>s.dia>=w))/3600,5],['Fazer 50 questões',nq(S.qs.filter(q=>q.dia>=w)),50],['Fazer 5 revisões',S.feitas.filter(d=>d>=w).length,5]];
const con=[['Primeira sessão',S.sess.length],['10 horas estudadas',h>=10],['100 questões',nq(S.qs)>=100],['7 dias seguidos',sequencia()>=7],['10 revisões',S.feitas.length>=10],['Nível 5',nivel()>=5]];
return `<h1>Perfil</h1>`+card(esc(p.nome||'Seu nome'),`${p.foto?`<img src="${p.foto}" alt="Foto de perfil" width="96" height="96" style="border-radius:50%;object-fit:cover">`:''}<p>${esc(p.obj)}</p><p>Nível ${nivel()}, ${xp()} XP, ${sequencia()} dia(s) em sequência<br>${h.toFixed(1)} h estudadas, ${nq(S.qs)} questões, acerto: ${taxa(S.qs)}</p>`)+form('perfil','Preferências',campo('nome','Nome','text',p.nome,'')+campo('obj','Objetivo de estudo','text',p.obj,'')+campo('foto','Foto','file','','accept="image/*"')+campo('alvo','Minutos por dia','number',S.alvo,'min="1"')+campo('qm','Questões por dia','number',p.q,'min="1"')+`<div>Dias de descanso<br>${[...'DSTQQSS'].map((x,i)=>`<span>${x}<input type="checkbox" name="d${i}" ${S.desc.includes(i)?'checked':''}></span> `).join('')}</div>`,'Salvar perfil')+card('Desafios da semana',des.map(([n,v,m])=>graf(n,v,m,v>=m?'concluído ✅':`${Math.floor(v)}/${m}`)).join(''))+card('Conquistas',con.map(([n,ok])=>`<p>${ok?'🏆':'🔒'} ${n}</p>`).join(''))+card('Backup',`<div class="row">${btn('exportar','Exportar dados')}</div><form data-f="imp"><label>Para importar, cole o backup aqui (substitui os dados atuais)<textarea name="j" required rows="3"></textarea></label><button>Importar</button></form>`)};
function mais(a,id,b){
if(a==='abrirNota'){$('#dlg').innerHTML=formNota(S.notas.find(n=>n.id===id))+btn('fechar','Cancelar');return $('#dlg').showModal()}
if(a==='delNota'){S.notas=S.notas.filter(n=>n.id!==id);return}
if(a==='editar'){const [col,campos]=ED[b.dataset.i],x=S[col].find(o=>o.id===id),L={tipo:col==='ev'?['Prova','Prazo','Data importante']:['Teoria','Questões','Revisão'],motivo:MO};
$('#dlg').innerHTML=`<form data-f="ed" data-id="${id}" data-col="${col}"><h2>Editar</h2>`+campos.split(' ').map(c=>{const [n,r,t='text']=c.split(':');if(n==='mat')return `<label>Matéria<select name="mat"><option value="">Sem matéria</option>${S.mats.map(m=>`<option value="${m.id}" ${m.id===x.mat?'selected':''}>${esc(m.nome)}</option>`).join('')}</select></label>`;if(L[n])return sel(n,r,L[n],x[n]);return campo(n,r.replace('_',' '),t,x[n]??'',['q','exp','fonte'].includes(n)?'':t==='number'?`required min="${n==='total'?1:0}"`:'required')}).join('')+`<p id="erroEd" role="alert"></p><button class="p">Salvar alterações</button> <button type="button" data-a="fechar">Cancelar</button></form>`;$('#dlg').showModal()}
if(a==='ir'&&id==='plano')ref=dia();
if(a==='vis')vis=id;if(a==='abrir'){ref=id;vis='dia'}
if(a==='nav'){if(vis==='mes'){const d=new Date(ref.slice(0,8)+'01T12:00');d.setMonth(d.getMonth()+ +id);ref=dia(d)}else ref=soml(ref,id*(vis==='dia'?1:7))}
if(a==='remanejar')S.plano.forEach(p=>{if(!p.ok&&p.dia<dia())p.dia=dia()});
if(a==='sobe'||a==='desce'){const l=S.plano.filter(p=>p.dia===ref).sort((x,y)=>x.ini.localeCompare(y.ini)),i=l.findIndex(p=>p.id===id),o=l[i+(a==='sobe'?-1:1)];if(o)troca(l[i],o)}
for(const [n,k] of [['delBloco','plano'],['delEv','ev'],['delRev','revs'],['delErro','erros'],['delQ','qs']])if(a===n)S[k]=S[k].filter(x=>x.id!==id);
if(a==='nota'){const r=S.revs.find(x=>x.id===id),l=mat(r.mat)?.int||S.int,n=+b.dataset.i;let d;if(n===2)d=Math.max(1,Math.floor(r.d/2));else{r.i=Math.min(r.i+1,l.length-1);d=Math.round(l[r.i]*(n?1:1.5))}r.d=d;r.data=soml(dia(),d);S.feitas.push(dia());aviso('Próxima revisão em '+d+' dia(s).')}
if(a==='paraRev'){const e=S.erros.find(x=>x.id===id);if(S.revs.some(r=>r.erro===id))aviso('Esse erro já está nas revisões.');else{agendar(e.mat,'Erro: '+e.top,id);aviso('Enviado para revisão.')}}
if(a==='refazer')refazer=!refazer;if(a==='per')per=+id;
if(a==='exportar'){S.bk=dia();$('#dlg').innerHTML=`<label>Copie e guarde este texto<textarea id="bk" rows="8" readonly></textarea></label><button class="p" data-a="copiar">Copiar</button> <button data-a="fechar">Fechar</button>`;$('#bk').value=JSON.stringify(S);$('#dlg').showModal()}
if(a==='copiar'){$('#bk').select();navigator.clipboard?.writeText($('#bk').value).then(()=>b.textContent='Copiado',()=>b.textContent='Copie manualmente')}}
function agendar(m,txt,erro){const d=(mat(m)?.int||S.int)[0];S.revs.push({id:uid(),mat:m,txt,erro,i:0,d,data:soml(dia(),d)})}
function troca(a,b){[a.ini,b.ini]=[b.ini,a.ini];[a.fim,b.fim]=[b.fim,a.fim]}
function maisForm(k,d,id,f){const novo=o=>({id:uid(),...o});
if(k==='nota'){S.notas=S.notas||[];if(id){Object.assign(S.notas.find(n=>n.id===id),d);$('#dlg').close()}else S.notas.push(novo({...d,dia:dia()}));aviso('Anotação salva.')}
if(k==='ed'){const col=f.dataset.col;if(col==='qs'){d.total=+d.total;d.ok=+d.ok;if(d.ok>d.total){$('#erroEd').textContent='Os acertos não podem passar do total.';return}}Object.assign(S[col].find(o=>o.id===id),d);if(col==='erros')S.revs.filter(r=>r.erro===id).forEach(r=>{r.txt='Erro: '+d.top;r.mat=d.mat});$('#dlg').close()}
if(k==='bloco')S.plano.push(novo({...d,dia:ref,ok:false}));
if(k==='ev')S.ev.push(novo(d));
if(k==='rev')agendar(d.mat,d.txt);
if(k==='int'){const l=d.v.split(',').map(Number).filter(n=>n>0&&Number.isInteger(n));if(!l.length)return aviso('Use números, como 1, 7, 15, 30.');if(d.mat)mat(d.mat).int=l;else S.int=l;aviso('Intervalos salvos.')}
if(k==='erro'){delete d.img;S.erros.push(novo({...d,img:foto,dia:dia()}));foto=''}
if(k==='q'){if(+d.ok>+d.total)return aviso('Os acertos não podem passar do total.');S.qs.push(novo({...d,total:+d.total,ok:+d.ok}))}
if(k==='perfil'){Object.assign(S.perf,{nome:d.nome,obj:d.obj,q:+d.qm||20});if(foto)S.perf.foto=foto;foto='';S.alvo=+d.alvo||120;S.desc=[0,1,2,3,4,5,6].filter(i=>d['d'+i]);aviso('Perfil salvo.')}
if(k==='imp'){try{const x=JSON.parse(d.j,(c,v)=>['id','cor','icone','img','foto','mat','motivo','tipo','ini','fim','dia','data'].includes(c)&&typeof v==='string'?v.replace(/[<>"]/g,''):v);if(!Array.isArray(x.mats)||!Array.isArray(x.sess))throw 0;S=Object.assign(base(),x);fix();const num=(v,p=0)=>Number(v)||p;S.qs.forEach(q=>{q.total=num(q.total);q.ok=num(q.ok)});S.sess.forEach(s=>s.seg=num(s.seg));S.alvo=num(S.alvo,120);S.perf.q=num(S.perf.q,20);for(const [c,p] of [['f',25],['c',5],['l',15],['n',4]])S.cfg[c]=num(S.cfg[c],p);S.t.ciclo=num(S.t.ciclo);aviso('Dados importados.')}catch(e){aviso('Backup inválido. Cole o texto completo.')}}}
function maisMuda(el){const a=el.dataset.a;if(el.type==='file'){const file=el.files[0];foto='';if(file){const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),r=Math.min(1,700/Math.max(im.width,im.height));c.width=im.width*r;c.height=im.height*r;c.getContext('2d').drawImage(im,0,0,c.width,c.height);foto=c.toDataURL('image/jpeg',.7)};im.src=URL.createObjectURL(file)}return false}
if(a==='ref')ref=el.value||dia();else if(a==='bloco')S.plano.find(p=>p.id===el.dataset.id).ok=el.checked;else if(a==='fm')fil.m=el.value;else if(a==='fmo')fil.mo=el.value;else if(a==='fq')fil.q=el.value;else return false;return true}
document.addEventListener('dragstart',e=>{const c=e.target.closest?.('[data-b]');if(c){arr=c.dataset.b;e.dataTransfer.setData('text',arr)}});
document.addEventListener('dragover',e=>{if(e.target.closest?.('[data-b]'))e.preventDefault()});
document.addEventListener('drop',e=>{const c=e.target.closest?.('[data-b]');if(!c)return;e.preventDefault();const a=S.plano.find(p=>p.id===arr),b=S.plano.find(p=>p.id===c.dataset.b);if(a&&b&&a!==b){troca(a,b);salvar();render()}});
P.caderno=['📓','Caderno'];
const formNota=n=>`<form class="card" data-f="nota" data-id="${n.id||''}"><h2>${n.id?'Editar anotação':'Nova anotação'}</h2><label>Título<input name="tit" required maxlength="80" value="${esc(n.tit||'')}"></label><label>Matéria<select name="mat"><option value="">Sem matéria</option>${S.mats.map(m=>`<option value="${m.id}" ${m.id===n.mat?'selected':''}>${esc(m.nome)}</option>`).join('')}</select></label><label>Anotação<textarea class="pauta" name="txt" rows="8" required>\n${esc(n.txt||'')}</textarea></label><button class="p">Salvar anotação</button></form>`;
V.caderno=()=>`<h1>Caderno</h1>`+formNota({})+(S.notas||[]).slice().reverse().map(n=>{const m=S.mats.find(x=>x.id===n.mat);return `<div class="card"><h2>${esc(n.tit)}</h2><p>${m?esc(m.nome)+' · ':''}${esc(n.dia.split('-').reverse().join('/'))}</p><p class="nota">${esc(n.txt)}</p>${btn('abrirNota','Editar',n.id)} ${btn('delNota','Excluir',n.id)}</div>`}).join('');
const r0=render;render=()=>{fix();r0()};
ler();render();setInterval(tique,500);
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js'));
