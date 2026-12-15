const $=s=>document.querySelector(s),app=$('#app'),TEMPO=4*3600;
const DISC={1:'Língua Portuguesa',2:'Informática',3:'Conhecimentos Gerais',4:'Específicos'},PESO={1:1.5,2:1,3:1,4:2};
const AREA=c=>/Pedagogo|Assistente|Psic/.test(c)?'Equipe multiprofissional':/Anos Iniciais/.test(c)?'Anos iniciais':/Língua|Artes|Física/.test(c)?'Linguagens':/Matem|Ciênc|Inform/.test(c)?'Exatas e Natureza':'Ciências Humanas';
const ler=(k,d)=>{try{return JSON.parse(localStorage.getItem('es_'+k))??d}catch{return d}},gravar=(k,v)=>{try{localStorage.setItem('es_'+k,JSON.stringify(v))}catch{}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let S=ler('prova',null),tela='inicio',area='Todas',busca='',filtro='todas',pend=null,pref=ler('pref',{tema:matchMedia('(prefers-color-scheme:dark)').matches?'escuro':'claro',fonte:100,contraste:false});
const hora=s=>[s/3600,s/60%60,s%60].map(n=>String(n|0).padStart(2,'0')).join(':');
const Q=i=>DADOS[S.cargo].q[S.ordem[i].q];
const salvar=()=>gravar('prova',S);
function aparencia(){const h=document.documentElement;h.dataset.tema=pref.tema;h.toggleAttribute('data-contraste',pref.contraste);h.style.fontSize=pref.fonte+'%';gravar('pref',pref)}
const btn=(a,t,v='',x='')=>`<button data-a="${a}" data-v="${v}" ${x}>${t}</button>`;
function ir(t){tela=t;render();scrollTo(0,0)}
function cards(){
 const hist=ler('hist',{}),l=DADOS.map((d,i)=>[d,i]).filter(([d])=>(area=='Todas'||AREA(d.cargo)==area)&&d.cargo.toLowerCase().includes(busca.toLowerCase()));
 $('#cards').innerHTML=l.map(([d,i])=>`<article class="card"><small>${AREA(d.cargo)}</small><h3>📘 ${d.cargo}</h3><p><small>${d.q.length} questões + discursiva${hist[d.cargo]!=null?` · última nota: ${hist[d.cargo]}%`:''}</small></p>
 <label>Disciplina <select id="d${i}"><option value="0">Prova completa</option>${Object.entries(DISC).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><p>${btn('escolher','Fazer simulado',i,'class="p"')}</p></article>`).join('')||'<p>Nenhum cargo encontrado.</p>';
}
function novo(c,b){
 const q=DADOS[c].q,ordem=[1,2,3,4].filter(k=>!b||k==b).flatMap(k=>mix(q.map((x,i)=>i).filter(i=>q[i].b==k))).map(i=>({q:i,al:mix([0,1,2,3,4])}));
 S={cargo:c,ordem,r:{},marc:{},i:0,resta:TEMPO,fim:false,texto:''};filtro='todas';salvar();ir('prova');
}
const certas=ids=>ids.filter(i=>S.r[i]===Q(i).c).length;
function finalizar(){
 S.fim=true;S.i=0;filtro='todas';salvar();
 const h=ler('hist',{});h[DADOS[S.cargo].cargo]=Math.round(100*certas([...S.ordem.keys()])/S.ordem.length);gravar('hist',h);ir('resultado');
}
function render(){
 if(tela=='inicio'){
  app.innerHTML=`<section class="hero"><h1>Este é um espaço para fazer simulados de concurso</h1><p>Estude com calma: escolha um cargo, responda no seu ritmo e descubra o que precisa melhorar.</p></section>
  ${S?`<p class="card">Último visto: <b>${DADOS[S.cargo].cargo}</b>, questão ${S.i+1}. ${btn('continuar',S.fim?'Ver resultado':'Continuar de onde parei','','class="p"')}</p>`:''}
  <h2>Escolha o cargo</h2><div class="linha"><input id="busca" type="search" placeholder="Buscar cargo" aria-label="Buscar cargo" value="${esc(busca)}">${['Todas',...new Set(DADOS.map(d=>AREA(d.cargo)))].map(a=>btn('area',a,a,`aria-pressed="${a==area}"`)).join('')}</div><br><div class="grade" id="cards"></div>`;
  return cards();
 }
 const d=DADOS[S.cargo],todos=[...S.ordem.keys()],n=certas(todos),pc=Math.round(100*n/todos.length),libera=n/todos.length>.8;
 if(tela=='resultado'){
  const por=[1,2,3,4].map(k=>[k,todos.filter(i=>Q(i).b==k)]).filter(x=>x[1].length);
  const pontos=todos.reduce((s,i)=>s+(S.r[i]===Q(i).c?PESO[Q(i).b]:0),0),max=todos.reduce((s,i)=>s+PESO[Q(i).b],0);
  const dica={1:'releia o texto com atenção e revise crase, concordância, pontuação e conectivos.',2:'pratique fórmulas de planilha, atalhos, arquivos e segurança digital.',3:'revise a Constituição (arts. 37, 205 a 211) e a história e geografia local e do RN.',4:'estude a BNCC, a LDB (art. 24), inclusão e os conteúdos próprios do cargo.'};
  const fracos=por.filter(([k,l])=>certas(l)/l.length<=.8);
  app.innerHTML=`<section class="hero" role="status"><h1>${pc}% de acertos</h1><p>${n} de ${todos.length} questões · ${pontos} de ${max} pontos · tempo: ${hora(TEMPO-S.resta)}</p><p>${libera?'Ótimo desempenho! O gabarito e os comentários foram liberados.':'Para liberar o gabarito, acerte acima de 80%. Você consegue!'}</p></section>
  <h2>Seu desempenho</h2><div class="grade">${por.map(([k,l])=>`<div class="card"><b>${DISC[k]}</b><br>${certas(l)}/${l.length}<br><progress max="${l.length}" value="${certas(l)}"></progress></div>`).join('')}</div>
  ${fracos.length?`<h2>O que melhorar</h2><ul>${fracos.map(([k])=>`<li><b>${DISC[k]}:</b> ${dica[k]}</li>`).join('')}<li>Refaça o simulado: a ordem das questões e alternativas muda.</li></ul>`:''}
  <p class="linha">${libera?btn('gabarito','Ver gabarito e comentários','','class="p"'):''}${btn('refazer','Refazer')}${btn('inicio','Início')}</p>`;return;
 }
 if(tela=='gabarito'){
  const l=todos.filter(i=>filtro=='todas'||(filtro=='certas')==(S.r[i]===Q(i).c));
  app.innerHTML=`<h1>Gabarito — ${d.cargo}</h1><p class="linha">${['todas','certas','erradas'].map(f=>btn('filtro',f,f,`aria-pressed="${f==filtro}"`)).join('')}${btn('resultado','Voltar ao resultado')}</p>
  ${l.map(i=>{const q=Q(i),m=S.r[i];return`<article class="card ${m===q.c?'ok':'no'}">${q.t?`<details><summary>Texto de apoio</summary><p>${esc(q.t)}</p></details>`:''}<p class="enun">${i+1}. ${esc(q.e)}</p><p>Sua resposta: ${m==null?'em branco':esc(q.a[m])}<br><b>Correta: ${esc(q.a[q.c])}</b></p><details><summary>Abrir comentário</summary><p>${esc(q.x)}</p></details></article><br>`}).join('')}
  <details class="card"><summary>Padrão de resposta da discursiva</summary><p>${esc(d.modelo)}</p></details>`;return;
 }
 const i=S.i,q=Q(i),f=todos.filter(j=>filtro=='todas'||(filtro=='pendentes'?S.r[j]==null:S.marc[j]));
 app.innerHTML=`<div class="linha barra"><b>${d.cargo}</b><span role="timer">⏱ <b id="tempo">${hora(S.resta)}</b></span>${btn('finalizar','Finalizar prova','','class="p"')}</div>
 <article class="card"><small>Questão ${i+1} de ${todos.length} · ${DISC[q.b]}</small>${q.t?`<div class="apoio">${esc(q.t)}</div>`:''}<p class="enun">${esc(q.e)}</p>
 <div>${S.ordem[i].al.map((o,p)=>btn('resp',`<b>${'ABCDE'[p]})</b> ${esc(q.a[o])}`,o,`class="op" aria-pressed="${S.r[i]===o}"`)).join('')}</div>
 <p class="linha">${btn('nav','← Anterior',i-1,i?'':'disabled')}${btn('nav','Próxima →',i+1,i<todos.length-1?'':'disabled')}${btn('marcar',S.marc[i]?'★ Marcada':'☆ Revisar depois')}${btn('ouvir','🔊 Ouvir')}</p></article>
 <p class="linha">Filtrar: ${['todas','pendentes','marcadas'].map(x=>btn('filtro',x,x,`aria-pressed="${x==filtro}"`)).join('')}</p>
 <div class="linha nums">${f.map(j=>btn('nav',(j+1)+(S.marc[j]?'★':''),j,`class="${S.r[j]!=null?'r':''}" ${j==i?'aria-current="true"':''}`)).join('')}</div>
 <details class="card"><summary>Prova discursiva (15 a 25 linhas)</summary><p style="white-space:pre-line">${esc(d.disc)}</p><textarea id="texto" rows="18" aria-label="Sua redação">${esc(S.texto)}</textarea></details>`;
}
const acoes={
 inicio:()=>ir('inicio'),tema:()=>{pref.tema=pref.tema=='claro'?'escuro':'claro';pref.contraste=false;aparencia()},contraste:()=>{pref.contraste=!pref.contraste;aparencia()},
 maior:()=>{pref.fonte=Math.min(150,pref.fonte+10);aparencia()},menor:()=>{pref.fonte=Math.max(80,pref.fonte-10);aparencia()},
 area:v=>{area=v;render()},escolher:v=>{pend=[+v,+$('#d'+v).value];$('#dlg').showModal()},
 comecar:()=>{$('#dlg').close();novo(...pend)},cheia:()=>{document.documentElement.requestFullscreen?.().catch(()=>{});acoes.comecar()},
 continuar:()=>ir(S.fim?'resultado':'prova'),resp:v=>{S.r[S.i]=+v;salvar();render()},nav:v=>{S.i=+v;salvar();render()},
 marcar:()=>{S.marc[S.i]=!S.marc[S.i];salvar();render()},filtro:v=>{filtro=v;render()},
 ouvir:()=>{speechSynthesis.cancel();const q=Q(S.i),u=new SpeechSynthesisUtterance([q.t,q.e,...S.ordem[S.i].al.map((o,p)=>'ABCDE'[p]+'. '+q.a[o])].join('. '));u.lang='pt-BR';speechSynthesis.speak(u)},
 finalizar:()=>{const p=S.ordem.length-Object.keys(S.r).length;if(confirm(p?`Há ${p} questões em branco. Finalizar mesmo assim?`:'Finalizar a prova?'))finalizar()},
 gabarito:()=>{filtro='todas';ir('gabarito')},resultado:()=>ir('resultado'),refazer:()=>{const b=new Set(S.ordem.map((_,i)=>Q(i).b));pend=[S.cargo,b.size>1?0:[...b][0]];$('#dlg').showModal()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)acoes[b.dataset.a](b.dataset.v)});
document.addEventListener('input',e=>{if(e.target.id=='busca'){busca=e.target.value;cards()}if(e.target.id=='texto'){S.texto=e.target.value;salvar()}});
setInterval(()=>{if(tela!='prova')return;S.resta=Math.max(0,S.resta-1);$('#tempo').textContent=hora(S.resta);salvar();if(!S.resta){alert('Tempo esgotado!');finalizar()}},1000);
aparencia();render();
