"use strict";
const FotoCubo = (() => {
  const c = typeof module==="object" ? require("./cubo-modelo") : Cubo;
  const paleta="UFRBLD";
  const pronto=c.pronto();
  const chave=x=>x.p.join(",")+"/"+x.n.join(",");
  const indice=new Map(pronto.map((x,i)=>[chave(x),i]));
  // Ordens vistas de frente. As laterais têm o amarelo acima.
  const eixos={
    F:[[1,0,0],[0,1,0]], R:[[0,0,-1],[0,1,0]], B:[[-1,0,0],[0,1,0]], L:[[0,0,1],[0,1,0]],
    U:[[1,0,0],[0,0,-1]], D:[[1,0,0],[0,0,1]]
  };
  const faces=Object.fromEntries([...paleta].map(f=>{
    const n=pronto.find(x=>x.cor===f).n, [dir,cima]=eixos[f];
    return [f,[1,0,-1].flatMap(y=>[-1,0,1].map(x=>indice.get(chave({n,p:n.map((v,i)=>v+x*dir[i]+y*cima[i])}))))];
  }));
  const grupos=new Map();
  pronto.forEach((x,i)=>{
    const k=x.p.join(",");
    if(!grupos.has(k))grupos.set(k,[]);
    grupos.get(k).push(i);
  });
  const centros=pronto.map(x=>x.cor);
  const resolvido=pronto.map((_,i)=>i);
  const gruposDe=n=>[...grupos.values()].filter(g=>g.length===n);
  const corPeca=g=>g.map(i=>centros[i]).sort().join("");
  const presentes=(s,g)=>g.map(i=>s[i]).sort().join("");
  function orientar(g){
    const i=g.find(i=>pronto[i].n[1])??g.find(i=>pronto[i].n[2]);
    const resto=g.filter(j=>j!==i);
    if(g.length===3){
      const [u,v,w]=[i,...resto].map(j=>pronto[j].n);
      const det=u[0]*(v[1]*w[2]-v[2]*w[1])+u[1]*(v[2]*w[0]-v[0]*w[2])+u[2]*(v[0]*w[1]-v[1]*w[0]);
      if(det<0)resto.reverse();
    }
    return [i,...resto];
  }
  function validar(grades){
    const s=Array(54);
    for(const f of paleta){
      if(grades[f]?.length!==9||grades[f].some(x=>!paleta.includes(x)||!x))
        throw new Error("Complete os nove quadradinhos de cada face.");
      if(grades[f][4]!==f)throw new Error("Confira os centros e a posição das fotos.");
      faces[f].forEach((i,j)=>{s[i]=grades[f][j];});
    }
    const p=resolvido.slice(), paridades=[];
    for(const n of [2,3]){
      const gs=gruposDe(n).map(orientar), chaves=gs.map(corPeca), vistos=new Set();
      let soma=0;
      for(const slot of gs){
        const id=chaves.indexOf(presentes(s,slot));
        if(id<0||vistos.has(id))throw new Error("Confira as cores e o lado de cima de cada foto. Há uma peça impossível ou repetida.");
        vistos.add(id);
        const g=gs[id], torcao=slot.findIndex(i=>s[i]===centros[g[0]]);
        if(!g.every((i,j)=>centros[i]===s[slot[(torcao+j)%n]]))throw new Error("Uma peça apareceu espelhada. Confira se alguma foto ficou invertida.");
        g.forEach((i,j)=>{p[i]=slot[(torcao+j)%n];});
        soma+=torcao;
      }
      if(soma%n)throw new Error("Alguma peça parece virada sozinha. Confira as seis faces e a posição indicada nas fotos.");
      const ordem=[...vistos];
      paridades.push(ordem.reduce((acc,x,i)=>acc+ordem.slice(i+1).filter(y=>y<x).length,0)%2);
    }
    if(paridades[0]!==paridades[1])throw new Error("Duas peças parecem trocadas. Confira as cores das fotos antes de continuar.");
    return p;
  }
  const ordemRotacao=[6,3,0,7,4,1,8,5,2];
  const girarGrade=g=>ordemRotacao.map(i=>g[i]);
  function contagens(g){
    const total=Object.fromEntries([...paleta].map(f=>[f,0]));
    for(const f of paleta)for(const cor of g[f]||[])if(cor in total)total[cor]++;
    return total;
  }
  function rotaPossivel(g){
    if(Object.values(contagens(g)).some(n=>n!==9))return [];
    const variantes=[...paleta].map(f=>{
      const op=[], vistos=new Set();
      for(let n=0, face=g[f];n<4;n++,face=girarGrade(face)){
        const k=face.join("");
        if(!vistos.has(k)){op.push({face,n});vistos.add(k);}
      }
      return op;
    });
    const candidatos=[];
    function procurar(i,faces,giros){
      if(candidatos.length>1)return;
      if(i===paleta.length){
        try { validar(faces); candidatos.push({faces:{...faces},giros:{...giros}}); } catch {}
        return;
      }
      const f=paleta[i];
      for(const {face,n} of variantes[i]){
        faces[f]=face;giros[f]=n;procurar(i+1,faces,giros);
      }
    }
    procurar(0,{},{});
    return candidatos;
  }
  function corPossivel(g){
    const total=contagens(g);
    const sobra=[...paleta].find(c=>total[c]===10), falta=[...paleta].find(c=>total[c]===8);
    if(!sobra||!falta||[...paleta].some(c=>c!==sobra&&c!==falta&&total[c]!==9))return null;
    let candidato=null;
    for(const f of paleta){
      for(const [i,cor] of g[f].entries()){
        if(cor!==sobra||i===4)continue;
        const face=g[f].slice();face[i]=falta;
        const revisado={...g,[f]:face};
        try { validar(revisado); } catch { continue; }
        if(candidato)return null;
        candidato={f,i,antes:sobra,depois:falta,faces:revisado};
      }
    }
    return candidato;
  }
  const turn=Object.fromEntries([...paleta].flatMap(f=>[f,f+"'"]).map(t=>[t,c.girar(pronto,t).map(x=>indice.get(chave(x)))]));
  const aplicar=(p,t)=>p.map(i=>turn[t][i]);
  const adesivos=p=>p.map((j,i)=>({...pronto[j],cor:centros[i]}));
  const grades=p=>{
    const s=[];p.forEach((j,i)=>{s[j]=centros[i];});
    return Object.fromEntries([...paleta].map(f=>[f,faces[f].map(i=>s[i])]));
  };
  const inv=a=>a.slice().reverse().map(c.inverso);
  const rodar=(a,n)=>a.map(t=>{
    const lados="FRBL",i=lados.indexOf(t[0]);
    return i<0?t:lados[(i+n)%4]+t.slice(1);
  });
  const laterais=a=>[0,1,2,3].map(n=>rodar(a.split(" "),n));
  const u=[["U"],["U'"]];
  const porta=laterais("R U R' U'");
  const meio=laterais("U R U' R' U' F' U F");
  const cruzAmarela=laterais("F R U R' U' F'");
  const sune=laterais("R U R' U R U U R'");
  const t=laterais("R U R' U' R' F R R U' R' U' R U R' F'");
  const ultimas=laterais("R U' R U R U R U' R' U' R R");
  const deBaixo=g=>pronto[g[0]].p[1]===-1;
  const deCima=g=>pronto[g[0]].p[1]===1;
  const arestas=gruposDe(2), cantos=gruposDe(3);
  const fases=[
    {alvos:arestas.filter(deBaixo).flat(),blocos:Object.keys(turn).map(t=>[t])},
    {alvos:cantos.filter(deBaixo).flat(),blocos:[...porta,...u]},
    {alvos:arestas.filter(g=>!deBaixo(g)&&!deCima(g)).flat(),blocos:[...meio,...u]},
    {alvos:arestas.filter(deCima).flat().filter(i=>centros[i]==="U"),blocos:[...cruzAmarela,...u],orientar:true},
    {alvos:cantos.filter(deCima).flat().filter(i=>centros[i]==="U"),blocos:[...sune,...u],orientar:true},
    {alvos:cantos.filter(deCima).flat(),blocos:[...t,...u]},
    {alvos:arestas.filter(deCima).flat(),blocos:ultimas}
  ];
  function caminho(fase,p){
    const op=[...new Map(fase.blocos.flatMap(b=>[b,inv(b)]).map(b=>[b.join(" "),b])).values()];
    const mapas=op.map(b=>b.reduce(aplicar,resolvido));
    const codigo=v=>String.fromCharCode(...(fase.orientar?v.slice().sort((a,b)=>a-b):v));
    const origem=fase.alvos.map(i=>p[i]);
    const certo=v=>fase.orientar?v.every(i=>centros[i]==="U"):v.every((i,k)=>i===fase.alvos[k]);
    if(certo(origem))return [];
    const trilha=(no,paraTras)=>{
      const partes=[];
      for(;no.pai;no=no.pai)partes.push(paraTras?inv(op[no.move]):op[no.move]);
      return (paraTras?partes:partes.reverse()).flat();
    };
    const busca=inicio=>{
      const raiz={v:inicio};
      return {fila:[raiz], vistos:new Map([[codigo(inicio),raiz]])};
    };
    const ida=busca(origem), volta=busca(fase.alvos);
    while(ida.fila.length && volta.fila.length){
      const normal=fase.orientar||ida.fila.length<=volta.fila.length;
      const lado=normal?ida:volta, outro=normal?volta:ida, nova=[];
      for(const pai of lado.fila){
        for(const [move,mapa] of mapas.entries()){
          const v=pai.v.map(i=>mapa[i]), k=codigo(v);
          if(lado.vistos.has(k))continue;
          const no={v,pai,move};
          if(fase.orientar&&certo(v))return trilha(no,false);
          const meio=!fase.orientar&&outro.vistos.get(k);
          if(meio)return normal?[...trilha(no,false),...trilha(meio,true)]:[...trilha(meio,false),...trilha(no,true)];
          lado.vistos.set(k,no);
          nova.push(no);
        }
      }
      lado.fila=nova;
    }
    throw new Error("Não encontrei uma sequência nesta etapa. Confira as cores do cubo e tente de novo.");
  }
  function plano(inicio){
    let estado=inicio;
    return fases.flatMap((fase,etapa)=>{
      const giros=caminho(fase,estado);
      estado=giros.reduce(aplicar,estado);
      return giros.map(t=>({etapa,t}));
    });
  }
  return {validar,plano,grades,aplicar,adesivos,resolvido,paleta,girarGrade,contagens,rotaPossivel,corPossivel};
})();
if(typeof module==="object")module.exports=FotoCubo;
