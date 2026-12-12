"use strict";
const el = id => document.getElementById(id);
const chave = "beach-club.cubo.camadas.v1";
let salvo = {};
try { salvo = JSON.parse(localStorage.getItem(chave)) || {}; } catch {}
const limite = (n,total) => Number.isInteger(n) && n>=0 && n<total ? n : 0;
let etapa = limite(salvo.etapa, Camadas.length);
let caso = limite(salvo.caso, Camadas[etapa].casos.length);
const atual = () => Camadas[etapa].casos[caso];
let giro = limite(salvo.giro, atual().passos.length+1);
const estrelas = new Set((Array.isArray(salvo.estrelas) ? salvo.estrelas : []).filter(i=>Number.isInteger(i)&&i>=0&&i<Camadas.length));
if (["1900","1150","650"].includes(salvo.velocidade)) el("speed").value=salvo.velocidade;
let tempo=0, tocando=false, quadro, repetindo=false, porBaixo=false, base;
const indice = () => repetindo ? giro-1 : giro;
const passo = () => atual().passos[indice()];
function salvar(){
  try { localStorage.setItem(chave,JSON.stringify({etapa,caso,giro,estrelas:[...estrelas],velocidade:el("speed").value})); } catch {}
}
const nomes = {U:"amarelo", D:"branco", F:"verde", R:"vermelho", B:"azul", L:"laranja"};
function miniatura(m,e){
  if(!m.tipo) return desenho(e.inicio,null,0,m===Camadas[0]?"base":"normal");
  const cor = i=>{
    const x=e.teto[i], meio=i%3===1;
    const omitir=m.tipo==="cruz" ? ![1,3,4,5,7].includes(i) :
      m.tipo==="amarelo" ? x!=="U" : i<9 || (m.tipo==="cantos" ? meio : !meio);
    return omitir ? "" : x;
  };
  const tira=(classe,indices,face)=>'<span class="tira '+classe+'"'+(face?' style="--centro:'+Cubo.cores[face]+'"':'')+'>'+
    indices.map(i=>{const c=cor(i);return '<i title="'+(nomes[c]||"Sem importância neste passo")+'" style="background:'+(Cubo.cores[c]||"#e4ebee")+'"></i>';}).join("")+'</span>';
  const texto=[["Teto",[0,1,2,3,4,5,6,7,8]],["Frente",[9,10,11]],["Direita",[14,13,12]],["Atrás",[17,16,15]],["Esquerda",[18,19,20]]]
    .map(([nome,indices])=>nome+": "+indices.map(i=>nomes[cor(i)]||"livre").join(", ")).join(". ");
  return '<span class="rede" role="img" aria-label="'+texto+'">'+tira("norte",[17,16,15],"B")+tira("oeste",[18,19,20],"L")+
    tira("teto",[0,1,2,3,4,5,6,7,8])+tira("leste",[14,13,12],"R")+tira("sul",[9,10,11],"F")+'</span><small>Seu lado ↓</small>';
}
function pintar(){
  const t=passo();
  const vista=porBaixo?"base":t?.[0]==="L"?"esquerda":t?.[0]==="B"?"verso":"normal";
  el("cubo").innerHTML=desenho(base,porBaixo?null:t,tempo,vista);
  el("cubo").setAttribute("aria-label",t?Cubo.instrucao(t):"Resultado da demonstração");
}
function controles(){
  const t=passo();
  el("contador").textContent=t?"Giro "+(indice()+1)+" de "+atual().passos.length:"Demonstração completa";
  el("ordem").textContent=t?Cubo.instrucao(t):"Agora confira seu cubo!";
  el("play").textContent=tocando?"Ⅱ Pausar":tempo?"▶ Continuar giro":t?"▶ Ver este giro":"↺ Rever demonstração";
  el("repetir").disabled=!giro&&!tempo;
  el("vista").textContent=porBaixo?"Voltar à vista do giro":"Espiar por baixo";
  el("vista").disabled=tocando||tempo>0;
  base=atual().passos.slice(0,indice()).reduce(Cubo.girar,atual().inicio);
  pintar();
}
function mostrar(){
  const m=Camadas[etapa], e=atual();
  el("etiqueta").textContent="Etapa "+(etapa+1)+" de "+Camadas.length;
  el("etapa").textContent=m.titulo;
  el("meta-etapa").textContent=m.meta||m.checagem;
  el("objetivo").textContent=m.dica;
  el("conquistar").textContent=m.checagem+(estrelas.has(etapa)?" ★":"");
  el("stars").textContent="★ "+estrelas.size+" de "+Camadas.length+" estrelas";
  el("progress").value=estrelas.size;
  el("etapas").innerHTML=Camadas.map((x,i)=>'<button data-etapa="'+i+'" aria-current="'+(i===etapa?"step":"false")+'">'+(estrelas.has(i)?"★":i+1)+' '+x.titulo+'</button>').join("");
  el("escolher").textContent=m.casos.length===1?"Quer ver um exemplo?":"Qual figura parece com seu cubo?";
  el("casos").innerHTML=m.casos.map((x,i)=>'<button data-caso="'+i+'" aria-pressed="'+(i===caso)+'">'+miniatura(m,x)+'<b>'+x.titulo+'</b></button>').join("");
  el("caso").textContent=e.titulo;
  el("dica").textContent=e.dica;
  el("segurar").innerHTML=desenho(e.inicio,null,0,"normal",true);
  el("alvo").innerHTML=desenho(e.fim,null,0,etapa<2?"base":"normal");
  controles();
}
function cancelar(){
  cancelAnimationFrame(quadro);
  tocando=false;
}
function abrir(n,c=0){
  cancelar();
  etapa=n; caso=c; giro=0; tempo=0;
  repetindo=false; porBaixo=false;
  el("conquista").textContent="";
  mostrar(); salvar();
}
function animar(){
  porBaixo=false;
  tocando=true;
  controles();
  let anterior=performance.now();
  function frame(agora){
    tempo=Math.min(1,tempo+(agora-anterior)/Number(el("speed").value));
    anterior=agora;
    if(tempo<1){ pintar(); quadro=requestAnimationFrame(frame); return; }
    if(!repetindo) giro++;
    tempo=0; repetindo=false; tocando=false;
    controles(); salvar();
  }
  quadro=requestAnimationFrame(frame);
}
el("play").onclick=()=>{
  if(tocando){cancelar(); controles(); return;}
  if(!passo())giro=0;
  animar();
};
el("repetir").onclick=()=>{
  if(!tocando&&!tempo)repetindo=true;
  cancelar(); tempo=0; animar();
};
el("vista").onclick=()=>{porBaixo=!porBaixo; controles();};
el("speed").onchange=salvar;
el("etapas").onclick=e=>{
  const botao=e.target.closest("[data-etapa]");
  if(botao&&Number(botao.dataset.etapa)!==etapa){
    abrir(Number(botao.dataset.etapa));
    el("etapas").querySelector("[aria-current=step]").focus();
  }
};
el("casos").onclick=e=>{
  const botao=e.target.closest("[data-caso]");
  if(botao&&Number(botao.dataset.caso)!==caso){
    abrir(etapa,Number(botao.dataset.caso));
    el("casos").querySelector("[aria-pressed=true]").focus();
  }
};
el("conquistar").onclick=()=>{
  estrelas.add(etapa);
  if(etapa+1<Camadas.length){
    abrir(etapa+1);
    el("etapa").tabIndex=-1;
    el("etapa").focus();
    el("conquista").textContent="★ Estrela conquistada! Vamos para a próxima etapa.";
  }else{
    mostrar(); salvar();
    el("conquista").textContent="★ Você montou o cubo! Veja suas estrelas lá em cima.";
  }
};
el("print").onclick=()=>window.print();
el("folhas").innerHTML=Camadas.map((m,i)=>'<section><h2>☆ '+(i+1)+'. '+m.titulo+'</h2><p class="meta-etapa"><strong>Como vou saber que consegui?</strong> '+(m.meta||m.checagem)+'</p><p>'+m.dica+'</p>'+
  m.casos.map(e=>'<article><div>'+miniatura(m,e)+'</div><div><h3>'+e.titulo+'</h3><p>'+e.dica+'</p><p>'+
    e.passos.map((t,k)=>(k+1)+'. '+Cubo.instrucao(t)).join(' · ')+'</p></div></article>').join("")+
  '<p class="feito-impressao">□ Consegui!</p></section>').join("");
mostrar();
