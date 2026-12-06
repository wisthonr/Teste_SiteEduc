"use strict";
const el=id=>document.getElementById(id);
const f=FotoCubo;
const chave="beach-club.cubo.foto.v1";
const faces=[..."FRBLUD"];
const nomes={U:"amarelo",F:"verde",R:"vermelho",B:"azul",L:"laranja",D:"branco"};
const falas=[
  ["Faça a cruz branca","Ache os quatro braços da cruz. Cada braço branco também tem uma cor de lado que precisa combinar com seu centro."],
  ["Encaixe os cantinhos brancos","Cada cantinho tem três cores. Os giros levam os cantinhos brancos para baixo, entre os centros certos."],
  ["Complete as colunas","Vamos encaixar as peças de duas cores no andar do meio e completar as duas fileiras de baixo."],
  ["Faça a cruz amarela","Olhe para as beiradas do teto. Vamos formar um sinal de mais amarelo."],
  ["Deixe o teto amarelo","Agora vamos virar os cantinhos do teto para todos os amarelos olharem para cima."],
  ["Acerte os cantos do teto","As pontas da fileira de cima vão combinar com os centros dos lados."],
  ["Arrume as últimas peças","Faltam só as beiradas de cima. Vamos juntar cada cor ao seu centro."]
];
let salvo={};
try { salvo=JSON.parse(localStorage.getItem(chave))||{}; } catch {}
let grades=salvo.grades||{}, amostras=salvo.amostras||{}, face=faces.includes(salvo.face)?salvo.face:"F";
let escolha="U", duvidas=salvo.duvidas||{}, roteiro=salvo.roteiro||null, passo=salvo.passo||0;
let sugestao=null;
let trocado=Boolean(salvo.trocado);
const corReal=id=>trocado&&id==="R"?"L":trocado&&id==="L"?"R":id;
const nome=id=>nomes[corReal(id)];
const tinta=id=>Cubo.cores[corReal(id)];
el("direita-cor").value=trocado?"L":"R";
const grade=id=>grades[id]??=Array.from({length:9},(_,i)=>i===4?id:"");
function salvar(){
  try { localStorage.setItem(chave,JSON.stringify({grades,amostras,duvidas,face,trocado,roteiro,passo})); } catch {}
}
function aviso(t){el("aviso-foto").textContent=t;}
function limparSugestao(){sugestao=null;el("sugestao").hidden=true;}
const posicoes=["alto à esquerda","alto no meio","alto à direita","meio à esquerda","centro","meio à direita","base à esquerda","base no meio","base à direita"];
function mostrarFaces(){
  el("faces").innerHTML=faces.map(id=>'<button data-face="'+id+'" aria-pressed="'+(face===id)+'">'+(amostras[id]?"📷 ":grade(id).every(Boolean)?"✓ ":"")+nome(id)+'</button>').join("");
}
function mostrarGrade(){
  el("quadrados").innerHTML=grade(face).map((id,i)=>'<button data-casa="'+i+'" '+(i===4?"disabled ":"")+
    (duvidas[face]?.includes(i)?"data-duvida ":"")+'style="--cor:'+(tinta(id)||"#e6eef2")+'" aria-label="'+posicoes[i]+': '+(nome(id)||"sem cor")+'">'+(id?"":"?")+'</button>').join("");
  el("paleta").innerHTML=faces.map(id=>'<button data-cor="'+id+'" style="--cor:'+tinta(id)+'" aria-label="'+nome(id)+'" aria-pressed="'+(id===escolha)+'">'+nome(id).slice(0,2).toUpperCase()+'</button>').join("");
}
function mostrarFace(){
  mostrarFaces();
  el("face-numero").textContent="Foto "+(faces.indexOf(face)+1)+" de 6";
  el("face-nome").textContent="Centro "+nome(face);
  el("face-dica").textContent=face==="U"?"Olhe de frente para o centro amarelo. Incline o cubo até o lado com centro azul ficar para cima na foto.":
    face==="D"?"Olhe de frente para o centro branco. Incline o cubo até o lado com centro verde ficar para cima na foto.":
    "Olhe de frente para o centro "+nome(face)+", com o lado do centro amarelo para cima. Use os centros para se orientar.";
  mostrarGrade();
}
function abrirFace(id){face=id; leitura++; imagem=null; el("recorte").hidden=true; mostrarFace(); salvar();}
el("faces").onclick=e=>{const b=e.target.closest("[data-face]");if(b){abrirFace(b.dataset.face);el("faces").querySelector("[aria-pressed=true]").focus();}};
el("proxima").onclick=()=>abrirFace(faces[(faces.indexOf(face)+1)%6]);
el("direita-cor").onchange=()=>{
  const trocar=id=>id==="R"?"L":id==="L"?"R":id;
  const remapear=(obj,fn=x=>x)=>Object.fromEntries(Object.entries(obj).map(([id,val])=>[trocar(id),fn(val)]));
  grades=remapear(grades,g=>g.map(trocar));
  amostras=remapear(amostras);duvidas=remapear(duvidas);escolha=trocar(escolha);
  trocado=el("direita-cor").value==="L";
  limparSugestao();abrirFace(trocar(face));aviso("Lados atualizados. Confira os desenhos com seu cubo.");
};
el("paleta").onclick=e=>{
  const b=e.target.closest("[data-cor]");
  if(b){escolha=b.dataset.cor;mostrarGrade();el("paleta").querySelector("[aria-pressed=true]").focus();}
};
el("quadrados").onclick=e=>{
  const b=e.target.closest("[data-casa]");
  if(!b||b.disabled)return;
  const i=Number(b.dataset.casa);
  grade(face)[i]=escolha;
  duvidas[face]=duvidas[face]?.filter(j=>j!==i)||[];
  limparSugestao();aviso("");mostrarGrade();mostrarFaces();salvar();
  el("quadrados").querySelector('[data-casa="'+i+'"]').focus();
};
const tela=el("foto"), ctx=tela.getContext("2d",{willReadFrequently:true});
let imagem, deslocX=0, deslocY=0, rotacao=0, arraste, leitura=0;
const pontos=[70,210,350].flatMap(y=>[70,210,350].map(x=>[x,y]));
function pintarFoto(guia=true){
  ctx.fillStyle="#193852";ctx.fillRect(0,0,420,420);
  const escala=420/Math.min(imagem.naturalWidth,imagem.naturalHeight)*Number(el("zoom").value);
  const w=imagem.naturalWidth*escala,h=imagem.naturalHeight*escala;
  ctx.save();ctx.translate(210+deslocX,210+deslocY);ctx.rotate(rotacao*Math.PI/2);ctx.drawImage(imagem,-w/2,-h/2,w,h);ctx.restore();
  if(!guia)return;
  ctx.strokeStyle="#fff";ctx.lineWidth=3;
  for(const i of [140,280]){
    ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,420);ctx.moveTo(0,i);ctx.lineTo(420,i);ctx.stroke();
  }
  for(const [x,y] of pontos){ctx.beginPath();ctx.arc(x,y,6,0,2*Math.PI);ctx.stroke();}
}
for(const id of ["camera","arquivo"])el(id).onchange=async e=>{
  const arquivo=e.target.files[0];e.target.value="";
  if(!arquivo)return;
  const url=URL.createObjectURL(arquivo), img=new Image(), pedido=++leitura, destino=face;
  try{
    img.src=url;await img.decode();
    if(pedido!==leitura||face!==destino)return;
    imagem=img;deslocX=0;deslocY=0;rotacao=0;el("zoom").value=1;
    el("recorte").hidden=false;pintarFoto();aviso("");
  }catch{aviso("Não consegui abrir esta imagem. Tente tirar outra foto ou usar um arquivo JPG ou PNG.");}
  finally{URL.revokeObjectURL(url);}
};
el("zoom").oninput=()=>pintarFoto();
el("girar-foto").onclick=()=>{rotacao++;pintarFoto();};
tela.onpointerdown=e=>{tela.setPointerCapture(e.pointerId);arraste=[e.clientX,e.clientY,deslocX,deslocY];};
tela.onpointermove=e=>{
  if(!arraste||!imagem)return;
  const escala=420/tela.clientWidth;
  deslocX=arraste[2]+(e.clientX-arraste[0])*escala;deslocY=arraste[3]+(e.clientY-arraste[1])*escala;pintarFoto();
};
tela.onlostpointercapture=()=>{arraste=null;};
el("usar").onclick=()=>{
  limparSugestao();
  pintarFoto(false);
  amostras[face]=pontos.map(([x,y])=>{
    const dados=ctx.getImageData(x-6,y-6,13,13).data;
    return [0,1,2].map(i=>Array.from({length:169},(_,j)=>dados[j*4+i]).sort((a,b)=>a-b)[84]);
  });
  const proxima=faces.find(id=>!amostras[id]);
  abrirFace(proxima||face);
  if(!proxima)lerFotos();
  else aviso("Foto guardada! Agora mostre o centro "+nome(proxima)+".");
};
function lab(rgb){
  const [r,g,b]=rgb.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  const xyz=[(.4124*r+.3576*g+.1805*b)/.95047,.2126*r+.7152*g+.0722*b,(.0193*r+.1192*g+.9505*b)/1.08883];
  const [x,y,z]=xyz.map(v=>v>.008856?Math.cbrt(v):7.787*v+16/116);
  return [116*y-16,500*(x-y),200*(y-z)];
}
function lerFotos(){
  if(!faces.every(id=>amostras[id])){aviso("Mostre as seis faces antes de ler as cores.");return;}
  limparSugestao();
  const centros=faces.map(id=>[id,lab(amostras[id][4])]);
  for(const id of faces){
    duvidas[id]=[];
    grades[id]=amostras[id].map((rgb,i)=>{
      if(i===4)return id;
      const p=lab(rgb);
      const d=centros.map(([cor,ref])=>[cor,Math.hypot(...ref.map((x,k)=>(x-p[k])*(k===0?.65:1)))]).sort((a,b)=>a[1]-b[1]);
      if(d[0][1]>25||d[1][1]-d[0][1]<9)duvidas[id].push(i);
      return d[0][0];
    });
  }
  mostrarFace();salvar();
  aviso("Compare os quadradinhos com seu cubo, face por face. Depois toque em Verificar meu cubo.");
}
el("ler").onclick=lerFotos;
function girarDados(id){
  if(amostras[id])amostras[id]=f.girarGrade(amostras[id]);
  if(duvidas[id])duvidas[id]=f.girarGrade(Array.from({length:9},(_,i)=>duvidas[id].includes(i)))
    .flatMap((marcado,i)=>marcado?[i]:[]);
}
el("girar-grade").onclick=()=>{
  limparSugestao();
  grades[face]=f.girarGrade(grade(face));girarDados(face);
  mostrarGrade();salvar();
  aviso("Só o desenho foi girado. Confira se ficou igual à face do seu cubo.");
};
function mostrarSugestao(candidato, texto, ids){
  sugestao=candidato;
  el("texto-sugestao").textContent=texto;
  el("faces-sugestao").innerHTML=ids.map(id=>'<div><b>Centro '+nome(id)+'</b><div class="mini-face" role="img" aria-label="'+
    candidato.faces[id].map(nome).join(", ")+'">'+candidato.faces[id].map((c,i)=>'<span'+
      (candidato.f===id&&candidato.i===i?' class="ajuste"':'')+' style="background:'+tinta(c)+'"></span>').join("")+'</div></div>').join("");
  el("sugestao").hidden=false;
}
el("aceitar-sugestao").onclick=()=>{
  if(!sugestao)return;
  const {faces:revisadas,giros,f:ajustada,i}=sugestao;
  grades=revisadas;
  if(giros)for(const [id,n] of Object.entries(giros))for(let k=0;k<n;k++)girarDados(id);
  if(ajustada)duvidas[ajustada]=duvidas[ajustada]?.filter(j=>j!==i)||[];
  limparSugestao();mostrarFace();salvar();
  aviso("Tudo certo! Agora você pode descobrir os próximos giros.");
};
el("rejeitar-sugestao").onclick=()=>{limparSugestao();aviso("Compare os desenhos com o cubo. Você pode corrigir as cores ou girar só o desenho.");};
function conferir(){
  limparSugestao();
  const falta=faces.find(id=>!grade(id).every(Boolean));
  if(falta){abrirFace(falta);aviso("Ainda falta preencher a face de centro "+nome(falta)+".");return null;}
  try {return f.validar(grades);}
  catch {
    const cor=f.corPossivel(grades);
    if(cor){
      abrirFace(cor.f);
      duvidas[cor.f]=[...new Set([...(duvidas[cor.f]||[]),cor.i])];mostrarGrade();salvar();
      aviso("Confira o quadradinho marcado.");
      mostrarSugestao(cor,"Na face de centro "+nome(cor.f)+", o quadradinho "+posicoes[cor.i]+
        " foi lido como "+nome(cor.antes)+". Ele é "+nome(cor.depois)+" no seu cubo?",[cor.f]);
      return null;
    }
    const total=f.contagens(grades);
    const contagem=faces.filter(id=>total[id]!==9).map(id=>nome(id)+" "+total[id]+"/9");
    if(contagem.length){
      aviso("Confira estas cores nas fotos. Cada cor aparece 9 vezes: "+contagem.join(", ")+".");
      return null;
    }
    const rotacoes=f.rotaPossivel(grades);
    if(rotacoes.length===1){
      const [ajuste]=rotacoes, ids=faces.filter(id=>ajuste.giros[id]);
      aviso("Confira se estes desenhos estão na posição certa.");
      mostrarSugestao(ajuste,"Girar só o desenho destas faces dá uma combinação possível. Compare com o cubo na posição indicada para cada foto.",ids);
    }else{
      aviso(rotacoes.length>1?
        "As fotos encaixam em mais de uma posição. Confira qual centro vizinho fica no alto de cada desenho e use “Girar só o desenho” se precisar.":
        "As seis faces ainda não encaixam do jeito que foram lidas. Confira o lado do centro amarelo nas quatro fotos laterais e compare as cores dos cantinhos.");
    }
    return null;
  }
}
el("verificar").onclick=()=>{
  if(conferir())aviso("Tudo certo! Essa posição pode acontecer num cubo 3×3 montado corretamente.");
};
el("calcular").onclick=()=>{
  const p=conferir();
  if(!p)return;
  try { roteiro={inicio:p,giros:f.plano(p)}; passo=0; salvar(); abrirGuia(); }
  catch(e){aviso(e.message);}
};
let quadro, estado, animando=false;
function ilustrar(tempo=0){
  const t=roteiro.giros[passo]?.t, letra=t?.[0];
  const vista=letra==="R"?"normal":letra==="L"?"esquerda":letra==="B"?"verso":letra==="D"?"base":"normal";
  const cores=f.adesivos(estado).map(x=>({...x,cor:corReal(x.cor)}));
  el("cubo").innerHTML=desenho(cores,t,tempo,vista);
}
function mostrarGiro(){
  cancelAnimationFrame(quadro);animando=false;
  const {inicio,giros}=roteiro, atual=giros[passo];
  estado=giros.slice(0,passo).reduce((ac,g)=>f.aplicar(ac,g.t),inicio);
  el("passo-foto").textContent=passo+" de "+giros.length+" giros feitos";
  el("progresso-foto").max=giros.length||1;el("progresso-foto").value=giros.length?passo:1;
  el("fase-numero").textContent=atual?"Etapa "+(atual.etapa+1)+" de 7":"★ Conquista";
  el("fase-nome").textContent=atual?falas[atual.etapa][0]:"Cubo montado!";
  el("giro-foto").textContent=atual?Cubo.instrucao(atual.t):"Você conseguiu, Júlia!";
  el("dica-foto").textContent=atual?falas[atual.etapa][1]+" Segure com amarelo em cima e verde de frente. Imagine o relógio olhando direto para a face que vai girar.":"Confira se cada face ficou de uma cor só.";
  el("ver-giro").hidden=!atual;el("ver-giro").textContent="▶ Mostrar o giro";
  el("feito").hidden=!atual;el("anterior").disabled=!passo;
  ilustrar();
}
function abrirGuia(){
  el("entrada").hidden=true;el("guia-foto").hidden=false;
  mostrarGiro();el("fase-nome").focus();
}
el("ver-giro").onclick=()=>{
  if(animando){mostrarGiro();return;}
  const inicio=performance.now();animando=true;
  el("ver-giro").textContent="Parar demonstração";
  function frame(agora){
    const t=Math.min((agora-inicio)/1600,1);
    ilustrar(t);
    if(t<1)quadro=requestAnimationFrame(frame);
    else {animando=false;el("ver-giro").textContent="↺ Repetir demonstração";}
  }
  quadro=requestAnimationFrame(frame);
};
el("feito").onclick=()=>{passo++;mostrarGiro();salvar();};
el("anterior").onclick=()=>{passo--;mostrarGiro();salvar();};
el("refazer").onclick=()=>{
  cancelAnimationFrame(quadro);
  roteiro=null;passo=0;grades={};amostras={};duvidas={};
  limparSugestao();
  el("guia-foto").hidden=true;el("entrada").hidden=false;aviso("");
  abrirFace("F");el("titulo-fotos").focus();
};
mostrarFace();
if(roteiro)abrirGuia();
