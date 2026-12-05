"use strict";
const el=id=>document.getElementById(id);
const {missoes,estado,instrucao}=Cubo;
const chave="beach-club.cubo.v1";
const treino=document.createElement("details");
treino.innerHTML='<summary>Quero tentar sozinha</summary><p>Escolha a parede e a seta do giro pedido. Imagine um relógio nessa parede.</p><div class="escolhas">'+["F","R","U"].flatMap((f,i)=>[f,f+"'"].map(t=>'<button data-giro="'+t+'" aria-label="'+instrucao(t)+'">'+["Frente","Direita","Teto"][i]+' '+(t.length===1?"↻":"↺")+'</button>')).join("")+'</div>';
el("aviso").before(treino);
let salvo={};
try{salvo=JSON.parse(localStorage.getItem(chave))||{};}catch{}
const valido=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
let m=valido(salvo.m,6), k=valido(salvo.k,missoes[m].passos.length);
let estrelas=new Set((Array.isArray(salvo.estrelas)?salvo.estrelas:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<7));
let vista="normal", ativo=false, tempo=0, quadro, repetindo=false;
if(["1.8","1",".55"].includes(salvo.vel))el("speed").value=salvo.vel;
function gravar(){
  try{localStorage.setItem(chave,JSON.stringify({m,k,estrelas:[...estrelas],vel:el("speed").value}));}
  catch{el("aviso").textContent="O navegador não conseguiu guardar seu progresso.";}
}
function parar(){cancelAnimationFrame(quadro);ativo=false;}
function desenhar(){
  const indice=repetindo?k-1:k, mov=missoes[m].passos[indice];
  el("cubo").innerHTML=desenho(baseAtual,vista==="normal"?mov:null,tempo,vista);
  el("cubo").setAttribute("aria-label","Cubo visto "+({normal:"de frente",base:"por baixo",verso:"por trás"}[vista])+(mov?". "+instrucao(mov):". Missão pronta."));
}
function mostrar(){
  const missao=missoes[m], total=missao.passos.length, pronto=k===total&&!repetindo;
  const i=repetindo?k-1:k;
  baseAtual=estado(m,i);
  treino.hidden=pronto||ativo||tempo>0||repetindo;
  el("numero").textContent="Missão "+(m+1)+" de 7";
  el("titulo").textContent=missao.titulo;
  el("contador").textContent=pronto?"★ Estrela conquistada":"Giro "+(i+1)+" de "+total;
  el("ordem").textContent=pronto?missao.premio+"!":instrucao(missao.passos[i]);
  el("dica").textContent=pronto?"Compare seu cubo com o desenho do resultado.":missao.dica;
  el("play").textContent=ativo?"Ⅱ Pausar":tempo>0?"▶ Continuar giro":pronto?(m===6?"↺ Jogar esta missão de novo":"Próxima missão →"):"▶ Fazer este giro";
  el("repetir").disabled=k===0&&!tempo;
  el("stars").textContent="★ "+estrelas.size+" de 7 estrelas";
  el("progress").value=estrelas.size;
  el("meta").textContent=metas[m];
  el("alvo").innerHTML=desenho(estado(m,total),null,0,m<2?"base":"normal");
  el("segurar").innerHTML=desenho(estado(m,0),null,0,"normal",true);
  document.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.view===vista));
  el("mapa").innerHTML=missoes.map((x,j)=>'<button data-m="'+j+'" aria-pressed="'+(m===j)+'"><b>'+(estrelas.has(j)?"★":j+1)+'</b><span>'+x.titulo+'</span></button>').join("");
  desenhar();
}
const metas=["Espie por baixo e encontre a cruz branca. A beiradinha verde combina com o centro verde.","Por baixo, os nove quadradinhos são brancos. As cores dos lados também se encontram.","As duas fileiras de baixo combinam com os centros.","Um sinal de mais amarelo brilha no teto.","Todo o teto ficou amarelo.","Cada cantinho tem a cor dos dois centros vizinhos.","Cada face ficou de uma cor. Você montou o cubo!"];
function iniciar(){
  vista="normal";ativo=true;mostrar();
  let ultimo=performance.now();
  function frame(agora){
    tempo=Math.min(1,tempo+(agora-ultimo)/(1550*Number(el("speed").value)));
    ultimo=agora;
    if(tempo<1){desenhar();quadro=requestAnimationFrame(frame);return;}
    if(!repetindo)k++;
    ativo=false;repetindo=false;tempo=0;
    if(k===missoes[m].passos.length)estrelas.add(m);
    mostrar();gravar();
  }
  quadro=requestAnimationFrame(frame);
}
function abrir(j){parar();m=j;k=0;tempo=0;repetindo=false;vista="normal";el("aviso").textContent="";mostrar();gravar();}
treino.onclick=e=>{
  const t=e.target.closest("[data-giro]")?.dataset.giro;
  if(!t)return;
  const certo=missoes[m].passos[k];
  if(t===certo){el("aviso").textContent="Isso! Acompanhe sua peça.";iniciar();}
  else el("aviso").textContent=t[0]===certo[0]?"Achou a parede! Tente a seta que vai para o outro lado.":"Olhe de novo a parede que tem a seta roxa.";
};
el("play").onclick=()=>{
  if(ativo){parar();mostrar();}
  else if(k===missoes[m].passos.length&&!repetindo)abrir(Math.min(m+1,6));
  else iniciar();
};
el("repetir").onclick=()=>{const emCurso=ativo||tempo>0;parar();if(!emCurso)repetindo=k>0;tempo=0;iniciar();};
el("speed").onchange=gravar;
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{
  parar();tempo=0;repetindo=false;vista=b.dataset.view;mostrar();
});
el("mapa").onclick=e=>{const b=e.target.closest("[data-m]");if(b&&Number(b.dataset.m)!==m)abrir(Number(b.dataset.m));};
el("print").onclick=()=>window.print();
const preparo=missoes.flatMap(x=>x.passos).reverse().map(Cubo.inverso);
el("preparo").innerHTML=preparo.map(t=>"<li>"+instrucao(t)+"</li>").join("");
el("folhas").innerHTML=missoes.map((x,j)=>'<section><p class="eyebrow">Beach Club · Férias da Júlia</p><h2>☆ Missão '+(j+1)+' · '+x.titulo+'</h2><div class="par"><figure>'+desenho(estado(j,0),null,0,"normal",true)+'<figcaption>Comece assim · verde de frente</figcaption></figure><figure>'+desenho(estado(j,x.passos.length),null,0,j<2?"base":"normal")+'<figcaption>'+metas[j]+'</figcaption></figure></div><p>'+x.dica+'</p><ol>'+x.passos.map(t=>'<li>'+instrucao(t)+'</li>').join("")+'</ol><p>Minha conquista · '+x.premio+'</p></section>').join("");
let baseAtual;
mostrar();
