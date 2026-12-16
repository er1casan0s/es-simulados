const $=s=>document.querySelector(s),app=$('#app'),TEMPO=4*3600;
const DISC={1:'Língua Portuguesa',2:'Informática',3:'Conhecimentos Gerais',4:'Específicos'},PESO={1:1.5,2:1,3:1,4:2};
const AREA=c=>/Infantil/.test(c)?'Educação Infantil':/Assistente Administrativo/.test(c)?'Administrativo':/Pedagogo|Assistente|Psic/.test(c)?'Equipe multiprofissional':/Anos Iniciais/.test(c)?'Anos iniciais':/Língua|Libras|Artes|Física/.test(c)?'Linguagens':/Matem|Ciênc|Inform/.test(c)?'Exatas e Natureza':'Ciências Humanas';
const ler=(k,d)=>{try{return JSON.parse(localStorage.getItem('es_'+k))??d}catch{return d}},gravar=(k,v)=>{try{localStorage.setItem('es_'+k,JSON.stringify(v))}catch{}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let S=ler('prova',null),tela='inicio',area='Todas',busca='',filtro='todas',pend=null,pref=ler('pref',{tema:matchMedia('(prefers-color-scheme:dark)').matches?'escuro':'claro',fonte:100,contraste:false});
if(S?.cheia&&!S.fim){S=null;gravar('prova',null)}
const hora=s=>[s/3600,s/60%60,s%60].map(n=>String(n|0).padStart(2,'0')).join(':');
const Q=i=>DADOS[S.cargo].q[S.ordem[i].q];
const salvar=()=>gravar('prova',S);
function aparencia(){const h=document.documentElement;h.dataset.tema=pref.tema;h.toggleAttribute('data-contraste',pref.contraste);h.style.fontSize=pref.fonte+'%';gravar('pref',pref)}
const btn=(a,t,v='',x='')=>`<button data-a="${a}" data-v="${v}" ${x}>${t}</button>`;
function ir(t){tela=t;render();scrollTo(0,0)}
function cards(){
 const hist=ler('hist',{}),l=DADOS.map((d,i)=>[d,i]).filter(([d])=>(area=='Todas'||AREA(d.cargo)==area)&&d.cargo.toLowerCase().includes(busca.toLowerCase())).sort(([a],[b])=>a.cargo.localeCompare(b.cargo,'pt-BR'));
 $('#cards').innerHTML=l.map(([d,i])=>`<article class="card"><small>${AREA(d.cargo)}</small><h3>📘 ${d.cargo}</h3><p><small>${d.q.length} questões + discursiva${hist[d.cargo]!=null?` · última nota: ${hist[d.cargo]}%`:''}</small></p>
 <label>Disciplina <select id="d${i}"><option value="0">Prova completa</option>${Object.entries(DISC).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><p>${btn('escolher','Fazer simulado',i,'class="p"')} ${btn('treinar','Modo treino',i)}</p></article>`).join('')||'<p>Nenhum cargo encontrado.</p>';
}
function novo(c,b,treino,ids){
 const q=DADOS[c].q,ordem=[1,2,3,4].filter(k=>!b||k==b).flatMap(k=>mix(q.map((x,i)=>i).filter(i=>q[i].b==k&&(!ids||ids.includes(i))))).map(i=>({q:i,al:mix([0,1,2,3,4])}));
 S={cargo:c,ordem,r:{},marc:{},i:0,resta:TEMPO,fim:false,texto:'',treino,aval:[]};filtro='todas';salvar();ir('prova');
}
const certas=ids=>ids.filter(i=>S.r[i]===Q(i).c).length;
function finalizar(){
 S.fim=true;S.i=0;filtro='todas';salvar();
 const h=ler('hist',{});if(!S.treino)h[DADOS[S.cargo].cargo]=Math.round(100*certas([...S.ordem.keys()])/S.ordem.length);gravar('hist',h);if(!S.treino)registrar();ir('resultado');
}
function registrar(){
 const por={};[1,2,3,4].forEach(k=>{const l=[...S.ordem.keys()].filter(i=>Q(i).b==k);if(l.length)por[k]=Math.round(100*certas(l)/l.length)});
 gravar('tent',[...ler('tent',[]),{c:DADOS[S.cargo].cargo,d:new Date().toLocaleDateString('pt-BR'),por}].slice(-100));
}
let cargoH='';
function grafico(k,t){
 const v=t.filter(x=>x.por[k]!=null);if(!v.length)return'';
 const p=v.map((x,i)=>[v.length>1?20+i*260/(v.length-1):150,110-x.por[k]]);
 return`<div class="card"><b>${DISC[k]}</b><svg viewBox="0 0 300 125" role="img" aria-label="Acertos: ${v.map(x=>x.por[k]+'%').join(', ')}"><path d="M20 30H280" stroke="var(--ok)" stroke-dasharray="4"/><path d="M20 110H280" stroke="var(--l)"/><polyline fill="none" stroke="var(--p)" stroke-width="3" points="${p.join(' ')}"/>${p.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="var(--p)"/>`).join('')}</svg><small>Última: ${v.at(-1).por[k]}% (${v.at(-1).d}) · linha tracejada: 80%</small></div>`;
}
const linhas=t=>t.trim()?t.trim().split('\n').reduce((s,p)=>s+Math.max(1,Math.ceil(p.length/70)),0):0;
const contagem=()=>{const n=linhas(S.texto);return`≈ ${n} linhas ${n<15?'(abaixo do mínimo de 15)':n>25?'(acima do máximo de 25)':'(dentro do limite)'}`};
const CRIT=[['Domínio do conteúdo',7],['Atendimento ao tema e ao comando',4],['Fundamentação e desenvolvimento',4],['Organização e coesão',3],['Norma culta',2]];
const nota=()=>CRIT.reduce((s,c,i)=>s+(S.aval?.[i]?c[1]:0),0);
const reportar=i=>`<a href="https://github.com/er1casan0s/es-simulados/issues/new?title=${encodeURIComponent('Erro: '+DADOS[S.cargo].cargo+', questão '+Q(i).n)}&body=${encodeURIComponent(Q(i).e.slice(0,200)+'\n\nDescreva o erro: ')}" target="_blank" rel="noopener">⚑ Reportar erro</a>`;
function render(){
 if(tela=='historico'){
  const t=ler('tent',[]),nomes=[...new Set(t.map(x=>x.c))];if(!nomes.includes(cargoH))cargoH=nomes.at(-1);
  app.innerHTML=`<h1>Meu desempenho</h1><p class="linha">${nomes.map(c=>btn('cargoH',c,c,`aria-pressed="${c==cargoH}"`)).join('')||'Finalize um simulado para ver sua evolução.'}</p><div class="grade">${[1,2,3,4].map(k=>grafico(k,t.filter(x=>x.c==cargoH))).join('')}</div><p>${btn('inicio','Início')}</p>`;return;
 }
 if(tela=='inicio'){
  app.innerHTML=`<section class="hero"><h1>Este é um espaço para fazer simulados de concurso</h1><p>Estude com calma: escolha um cargo, responda no seu ritmo e descubra o que precisa melhorar.</p></section>
  ${S?`<p class="card">Último visto: <b>${DADOS[S.cargo].cargo}</b>, questão ${S.i+1}. ${btn('continuar',S.fim?'Ver resultado':'Continuar de onde parei','','class="p"')}</p>`:''}
  <p>${btn('historico','📈 Meu desempenho')}</p><h2>Escolha o cargo</h2><div class="linha"><input id="busca" type="search" placeholder="Buscar cargo" aria-label="Buscar cargo" value="${esc(busca)}">${['Todas',...new Set(DADOS.map(d=>AREA(d.cargo)))].map(a=>btn('area',a,a,`aria-pressed="${a==area}"`)).join('')}</div><br><div class="grade" id="cards"></div>`;
  return cards();
 }
 const d=DADOS[S.cargo],todos=[...S.ordem.keys()],n=certas(todos),pc=Math.round(100*n/todos.length),libera=S.treino||n/todos.length>.8;
 if(tela=='resultado'){
  const por=[1,2,3,4].map(k=>[k,todos.filter(i=>Q(i).b==k)]).filter(x=>x[1].length);
  const pontos=todos.reduce((s,i)=>s+(S.r[i]===Q(i).c?PESO[Q(i).b]:0),0),max=todos.reduce((s,i)=>s+PESO[Q(i).b],0);
  const dica={1:'releia o texto com atenção e revise crase, concordância, pontuação e conectivos.',2:'pratique fórmulas de planilha, atalhos, arquivos e segurança digital.',3:'revise a Constituição (arts. 37, 205 a 211) e a história e geografia local e do RN.',4:'estude a BNCC, a LDB (art. 24), inclusão e os conteúdos próprios do cargo.'};
  const fracos=por.filter(([k,l])=>certas(l)/l.length<=.8);
  app.innerHTML=`<section class="hero" role="status"><h1>${pc}% de acertos</h1><p>${n} de ${todos.length} questões · ${pontos} de ${max} pontos · tempo: ${hora(TEMPO-S.resta)}</p><p>${libera?'Ótimo desempenho! O gabarito e os comentários foram liberados.':'Para liberar o gabarito, acerte acima de 80%. Você consegue!'}</p></section>
  <h2>Seu desempenho</h2><div class="grade">${por.map(([k,l])=>`<div class="card"><b>${DISC[k]}</b><br>${certas(l)}/${l.length}<br><progress max="${l.length}" value="${certas(l)}"></progress></div>`).join('')}</div>
  ${fracos.length?`<h2>O que melhorar</h2><ul>${fracos.map(([k])=>`<li><b>${DISC[k]}:</b> ${k==4&&AREA(d.cargo)=='Administrativo'?'revise atos administrativos, redação oficial, arquivologia, licitações (Lei 14.133), materiais e ética.':dica[k]}</li>`).join('')}<li>Refaça o simulado: a ordem das questões e alternativas muda.</li></ul>`:''}
  <p class="linha">${btn('gabarito',libera?'Ver gabarito e comentários':'Ver quais errei','','class="p"')}${n<todos.length?btn('erradas','Refazer só as erradas'):''}${S.treino?'':btn('refazer','Refazer')}${btn('historico','Meu desempenho')}${btn('inicio','Início')}</p>`;return;
 }
 if(tela=='gabarito'){
  const l=todos.filter(i=>filtro=='todas'||(filtro=='certas')==(S.r[i]===Q(i).c));
  app.innerHTML=`<h1>Gabarito — ${d.cargo}</h1><p class="linha">${['todas','certas','erradas'].map(f=>btn('filtro',f,f,`aria-pressed="${f==filtro}"`)).join('')}${btn('resultado','Voltar ao resultado')}</p>
  ${l.map(i=>{const q=Q(i),m=S.r[i];return`<article class="card ${m===q.c?'ok':'no'}">${q.t?`<details><summary>Texto de apoio</summary><p>${esc(q.t)}</p></details>`:''}<p class="enun">${i+1}. ${esc(q.e)}</p><p>Sua resposta: ${m==null?'em branco':esc(q.a[m])}<br>${libera?`<b>Correta: ${esc(q.a[q.c])}</b></p><details><summary>Abrir comentário</summary><p>${esc(q.x)}</p></details>`:(m===q.c?'✔ Você acertou':'✘ Revise esta questão')+'</p>'}<p>${reportar(i)}</p></article><br>`}).join('')}
  ${libera?`<details class="card"><summary>Padrão de resposta da discursiva</summary><p>${esc(d.modelo)}</p></details>`:''}`;return;
 }
 const i=S.i,q=Q(i),f=todos.filter(j=>filtro=='todas'||(filtro=='pendentes'?S.r[j]==null:S.marc[j]));
 app.innerHTML=`<div class="linha barra"><b>${d.cargo}</b>${S.treino?'<span>📖 Modo treino</span>':`<span role="timer">⏱ <b id="tempo">${hora(S.resta)}</b></span>`}${btn('finalizar','Finalizar prova','','class="p"')}</div>
 <article class="card"><small>Questão ${i+1} de ${todos.length} · ${DISC[q.b]}</small>${q.t?`<div class="apoio">${esc(q.t)}</div>`:''}<p class="enun">${esc(q.e)}</p>
 <div>${S.ordem[i].al.map((o,p)=>btn('resp',`<b>${'ABCDE'[p]})</b> ${esc(q.a[o])}`,o,`class="op ${S.treino&&S.r[i]!=null?(o===q.c?'ok':S.r[i]===o?'no':''):''}" aria-pressed="${S.r[i]===o}" ${S.treino&&S.r[i]!=null?'disabled':''}`)).join('')}</div>
 <p class="linha">${btn('nav','← Anterior',i-1,i?'':'disabled')}${btn('nav','Próxima →',i+1,i<todos.length-1?'':'disabled')}${btn('marcar',S.marc[i]?'★ Marcada':'☆ Revisar depois')}${btn('ouvir','🔊 Ouvir')}${reportar(i)}</p>${S.treino&&S.r[i]!=null?`<div class="apoio" role="status"><b>${S.r[i]===q.c?'✔ Você acertou!':'✘ Resposta correta: '+esc(q.a[q.c])}</b><p>${esc(q.x)}</p></div>`:''}</article>
 <p class="linha">Filtrar: ${['todas','pendentes','marcadas'].map(x=>btn('filtro',x,x,`aria-pressed="${x==filtro}"`)).join('')}</p>
 <div class="linha nums">${f.map(j=>btn('nav',(j+1)+(S.marc[j]?'★':''),j,`class="${S.r[j]!=null?'r':''}" ${j==i?'aria-current="true"':''}`)).join('')}</div>
 <details class="card"><summary>Prova discursiva (15 a 25 linhas)</summary><p style="white-space:pre-line">${esc(d.disc)}</p><textarea id="texto" rows="18" aria-label="Sua redação">${esc(S.texto)}</textarea><p id="linhas" aria-live="polite">${contagem()}</p><p><b>Autoavaliação:</b> marque o que seu texto atende. <b id="nota">${nota()}</b>/20</p>${CRIT.map(([t,v],j)=>`<label style="display:block"><input type="checkbox" data-c="${j}" ${S.aval?.[j]?'checked':''}> ${t} (${v})</label>`).join('')}</details>`;
}
const acoes={
 inicio:()=>{if(tela=='prova'&&S.cheia)$('#sair').showModal();else ir('inicio')},tema:()=>{pref.tema=pref.tema=='claro'?'escuro':'claro';pref.contraste=false;aparencia()},contraste:()=>{pref.contraste=!pref.contraste;aparencia()},
 maior:()=>{pref.fonte=Math.min(150,pref.fonte+10);aparencia()},menor:()=>{pref.fonte=Math.max(80,pref.fonte-10);aparencia()},
 historico:()=>ir('historico'),cargoH:v=>{cargoH=v;render()},treinar:v=>novo(+v,+$('#d'+v).value,true),
 erradas:()=>novo(S.cargo,0,true,S.ordem.filter((o,i)=>S.r[i]!==Q(i).c).map(o=>o.q)),
 area:v=>{area=v;render()},escolher:v=>{pend=[+v,+$('#d'+v).value];$('#dlg').showModal()},
 comecar:()=>{if(document.fullscreenElement)document.exitFullscreen();$('#dlg').close();novo(...pend)},
 cheia:()=>{$('#dlg').close();novo(...pend);if(document.fullscreenElement)marcarCheia();else document.documentElement.requestFullscreen?.().catch(()=>{})},
 retornar:()=>{const volta=()=>$('#sair').close();document.documentElement.requestFullscreen().then(volta).catch(()=>{})},
 abandonar:()=>{S=null;salvar();$('#sair').close();if(document.fullscreenElement)document.exitFullscreen();ir('inicio')},
 confirmar:()=>{$('#fim').close();finalizar()},cancelar:()=>$('#fim').close(),
 continuar:()=>ir(S.fim?'resultado':'prova'),resp:v=>{S.r[S.i]=+v;salvar();render()},nav:v=>{S.i=+v;salvar();render()},
 marcar:()=>{S.marc[S.i]=!S.marc[S.i];salvar();render()},filtro:v=>{filtro=v;render()},
 ouvir:()=>{speechSynthesis.cancel();const q=Q(S.i),u=new SpeechSynthesisUtterance([q.t,q.e,...S.ordem[S.i].al.map((o,p)=>'ABCDE'[p]+'. '+q.a[o])].join('. '));u.lang='pt-BR';speechSynthesis.speak(u)},
 finalizar:()=>{const p=S.ordem.length-Object.keys(S.r).length;$('#fm').textContent=p?`Há ${p} questões em branco.`:'Todas as questões foram respondidas.';$('#fim').showModal()},
 gabarito:()=>{filtro='todas';ir('gabarito')},resultado:()=>ir('resultado'),refazer:()=>{const b=new Set(S.ordem.map((_,i)=>Q(i).b));pend=[S.cargo,b.size>1?0:[...b][0]];$('#dlg').showModal()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)acoes[b.dataset.a](b.dataset.v)});
document.addEventListener('input',e=>{if(e.target.id=='busca'){busca=e.target.value;cards()}if(e.target.id=='texto'){S.texto=e.target.value;salvar();$('#linhas').textContent=contagem()}if(e.target.dataset.c){(S.aval??=[])[e.target.dataset.c]=e.target.checked;salvar();$('#nota').textContent=nota()}});
setInterval(()=>{if(tela!='prova'||S.treino)return;S.resta=Math.max(0,S.resta-1);$('#tempo').textContent=hora(S.resta);salvar();if(!S.resta){$('#fim').close();$('#sair').close();finalizar();alert('Tempo esgotado!')}},1000);
function marcarCheia(){S.cheia=true;salvar()}
const fora=()=>tela=='prova'&&S?.cheia&&!S.fim&&!document.fullscreenElement;
document.addEventListener('fullscreenchange',()=>{
 if(document.fullscreenElement){if(tela=='prova')marcarCheia();$('#sair').close()}
 else if(fora()){$('#fim').close();$('#sair').showModal()}
});
$('#sair').addEventListener('cancel',e=>e.preventDefault());
$('#sair').addEventListener('close',()=>setTimeout(()=>{if(fora()&&!$('#sair').open)$('#sair').showModal()},200));
addEventListener('beforeunload',e=>{if(tela=='prova'&&S?.cheia){e.preventDefault();e.returnValue=''}});
aparencia();render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});