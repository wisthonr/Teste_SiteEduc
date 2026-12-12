"use strict";
const Camadas = (() => {
  const c = typeof require === "function" ? require("./cubo-modelo") : Cubo;
  const pronto = c.pronto();
  const aplicar = (s, seq) => seq.reduce(c.girar, s);
  const inversa = seq => seq.slice().reverse().map(c.inverso);
  const seq = s => s.split(" ");
  const exemplo = (titulo, dica, passos, fim=pronto) => ({
    titulo, dica, passos, fim, inicio: aplicar(fim, inversa(passos))
  });
  const casa = (a,b) => a.every((x,i)=>x===b[i]);
  const lugar = (s,p,n) => s.find(x=>casa(x.p,p)&&casa(x.n,n)).cor;
  const laterais = [[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]];
  const teto = [0,1,0];
  const topo = s => [
    ...[ -1,0,1 ].flatMap(z=>[-1,0,1].map(x=>lugar(s,[x,1,z],teto))),
    ...laterais.flatMap(([x,_,z])=>[-1,0,1].map(i=>lugar(s,[x+i*z,1,z-i*x],[x,0,z])))
  ];
  const cruz = s => [1,3,5,7].map(i=>topo(s)[i]==="U"?1:0).join("");
  const amarelo = s => topo(s).map(x=>x==="U"?1:0).join("");
  const cantos = s => topo(s).slice(9).filter((_,i)=>i%3!==1).join("");
  const meios = s => topo(s).slice(9).filter((_,i)=>i%3===1).join("");
  const giroVertical = (v,n) => c.rotate(v,1,n*Math.PI/2).map(x=>Math.round(x)||0);
  function canonico(s, chave){
    return [0,1,2,3].map(n=>chave(s.map(x=>({
      ...x,p:giroVertical(x.p,n),n:giroVertical(x.n,n)
    })))).sort()[0];
  }
  function cartas(chave, movimentos, dica, {girarCubo=true, mostrar=()=>true}={}){
    const resolvido = chave(pronto), visitados=new Set([resolvido]);
    const fila=[{inicio:pronto,passos:[]}], vistas=new Set(), casos=[];
    for(const atual of fila){
      const padrao=chave(atual.inicio);
      const grupo=girarCubo?canonico(atual.inicio,chave):padrao;
      if(padrao!==resolvido&&!vistas.has(grupo)&&mostrar(atual.inicio)){
        vistas.add(grupo);
        casos.push({...atual,titulo:"Figura "+(casos.length+1),dica,fim:aplicar(atual.inicio,atual.passos)});
      }
      for(const bloco of movimentos){
        const inicio=aplicar(atual.inicio,inversa(bloco));
        const k=chave(inicio);
        if(visitados.has(k))continue;
        visitados.add(k);
        fila.push({inicio,passos:[...bloco,...atual.passos]});
      }
    }
    return casos;
  }
  const porta=seq("R U R' U'");
  const cantinho = [1,3,5].map(n=>{
    const e=exemplo("", "Repita o mesmo grupo de quatro giros até o branco ficar embaixo.", Array(n).fill(porta).flat());
    const branco=e.inicio.find((x,i)=>x.cor==="D"&&casa(pronto[i].p,[1,-1,1]));
    e.titulo="Branco "+(branco.n[1]?"para cima":branco.n[0]?"na direita":"na frente");
    return e;
  });
  const soltarCanto = exemplo("O canto está preso embaixo","Coloque o canto preso no lado de baixo da direita. Faça o grupo uma vez para levá-lo ao teto. Depois escolha a figura do branco.",porta,aplicar(pronto,Array(3).fill(porta).flat()));
  const direita=seq("U R U' R' U' F' U F"), esquerda=seq("U' L' U L U F U' F'");
  const linha=seq("F R U R' U' F'");
  const sune=seq("R U R' U R U U R'");
  const troca=seq("R U R' U' R' F R R U' R' U' R U R' F'");
  const arestas=seq("R U' R U R U R U' R' U' R R");
  const rodarLados = (passos,n) => passos.map(t=>{
    const lados="FRBL", i=lados.indexOf(t[0]);
    return i<0?t:lados[(i+n)%4]+t.slice(1);
  });
  const u=[["U"],["U'"],["U","U"]];
  const cruzCartas=cartas(cruz,[linha,...u],"Com o amarelo em cima, vire o cubo inteiro até as beiradas amarelas ficarem no mesmo lugar da figura. Depois siga as setas.");
  cruzCartas.forEach(e=>{const k=cruz(e.inicio);e.titulo=k==="0000"?"Só o centro":k==="0110"||k==="1001"?"Uma linha":"Um L";});
  return [
    {titulo:"Confira a cruz branca", dica:"Deixe o amarelo olhando para cima. Espie embaixo e procure o centro branco com quatro brancos em volta. Na lateral, veja se cada braço tem a mesma cor do centro que está logo acima.", checagem:"Tenho a cruz e as quatro laterais combinam",casos:[exemplo("Falta um braço","Se você já tem a cruz certa, pode seguir. Para baixar um braço que está no teto com o branco para cima, alinhe a cor da frente com o centro e dê dois giros na frente.",seq("F F"))]},
    {titulo:"Encaixe os cantinhos brancos", dica:"Ache uma peça de três cores com branco. As outras duas cores dizem entre quais paredes ela mora. Vire o cubo inteiro para deixar essa vaga embaixo à direita. Gire só o teto para pôr a peça bem em cima da vaga.", meta:"Os nove quadradinhos de baixo estão brancos. Nos quatro lados, os três quadradinhos da fileira de baixo têm a mesma cor do centro.", checagem:"Meu chão ficou branco e os lados combinam",casos:[...cantinho,soltarCanto]},
    {titulo:"Monte as colunas", dica:"Procure no teto uma peça de duas cores sem amarelo. Gire o teto até a cor que olha para você combinar com o centro. A outra cor mostra se a peça vai morar à esquerda ou à direita. Repita até completar as duas fileiras de baixo.",checagem:"As duas fileiras de baixo combinaram",casos:[exemplo("A peça vai para a direita","A outra cor da peça combina com o centro da direita.",direita),exemplo("A peça vai para a esquerda","A outra cor da peça combina com o centro da esquerda.",esquerda),exemplo("A peça está presa no meio","Deixe a peça errada na vaga da direita e faça a sequência para soltá-la. Depois procure a peça no alto.",direita,aplicar(pronto,[...direita,...direita]))]},
    {titulo:"Faça a cruz amarela",dica:"Olhe só para as quatro beiradas do teto. Escolha o desenho que parece com o seu. Os cantinhos podem esperar.",checagem:"Tenho uma cruz amarela",casos:cruzCartas,tipo:"cruz"},
    {titulo:"Deixe o teto todo amarelo",dica:"Compare os amarelos do teto e da borda de cima. Vire o cubo inteiro, mantendo amarelo no teto, até encontrar a mesma figura. As outras cores podem aparecer em lugares diferentes nesta etapa.",checagem:"Meu teto ficou todo amarelo",casos:cartas(amarelo,[sune,inversa(sune),...u],"Compare os amarelos com o desenho, inclusive os da borda. Faça uma seta por vez."),tipo:"amarelo"},
    {titulo:"Acerte os cantos do teto",dica:"Deixe o centro verde de frente e o amarelo para cima. Gire só o teto até o canto amarelo, verde e laranja ficar na frente à esquerda. Compare as pontas das fileiras com os desenhos. Se todos os cantos já combinam com os centros, pode avançar.",checagem:"Todos os cantos combinam com os centros",casos:cartas(cantos,[troca,...u],"Escolha o desenho em que as cores dos cantos ficam nos mesmos lugares do seu cubo.",{girarCubo:false,mostrar:s=>topo(s)[9]==="F"&&topo(s)[20]==="L"}),tipo:"cantos"},
    {titulo:"Encaixe as últimas peças",dica:"Deixe o centro verde de frente e o amarelo para cima. Compare a pecinha do meio da fileira de cima de cada parede com os desenhos.",checagem:"Montei as seis cores!",casos:cartas(meios,[0,1,2,3].flatMap(n=>[rodarLados(arestas,n),inversa(rodarLados(arestas,n))]),"Confira as quatro cores da beirada e siga as setas até todas combinarem com seus centros.",{girarCubo:false}),tipo:"meios"}
  ].map(m=>({...m,casos:m.casos.map(e=>({...e,teto:topo(e.inicio)}))}));
})();
if(typeof module!=="undefined")module.exports=Camadas;
