"use strict";
const Cubo = (() => {
  const faces = {R:[0,1], L:[0,-1], U:[1,1], D:[1,-1], F:[2,1], B:[2,-1]};
  const cores = {U:"#ffd34e", D:"#fffaf0", F:"#31ad83", B:"#408bdd", R:"#ed6264", L:"#ff994e"};
  const missoes = [
    ["Pescadora de pérolas","Feche a cruz branca","Ache a pecinha branca e verde lá no alto. Gire a frente duas vezes para levar o branco até o fundo.","F F"],
    ["Guardiã dos cantinhos","Encaixe o canto branco","Procure o cantinho com branco, verde e vermelho no andar de cima. Abra a porta da direita, aproxime o canto e feche a porta.","R U R'"],
    ["Mestre da ponte","Complete o andar do meio","Veja a peça verde e vermelha no alto. Ela vai entrar entre os centros dessas duas cores. Acompanhe uma seta por vez.","U R U' R' U' F' U F"],
    ["Estrela do sol","Desenhe a cruz amarela","Olhe o teto. Vamos virar as beiradinhas amarelas até aparecer um sinal de mais. Os cantos podem esperar.","F R U R' U' F'"],
    ["Raio de verão","Pinte o teto de amarelo","Encontre o único cantinho amarelo que olha para cima. Segure como no desenho e acompanhe os outros três até virarem.","R U R' U R U U R'"],
    ["Exploradora de conchas","Junte os cantos vizinhos","Compare as cores dos cantinhos com os centros das paredes. Nesta dança, dois cantos trocam de lugar.","R U R' U' R' F R R U' R' U' R U R' F'"],
    ["Capitã das cores","Complete as seis cores","Os cantinhos chegaram! Faltam três pecinhas do alto. Siga os últimos giros e procure uma cor só em cada parede.","R U' R U R U R U' R' U' R R"]
  ].map(([premio,titulo,dica,seq])=>({premio,titulo,dica,passos:seq.split(" ")}));
  function pronto(){
    const pecas=[];
    for(const [cor,[axis,sign]] of Object.entries(faces)){
      for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){
        const p=[0,0,0], n=[0,0,0];
        p[axis]=n[axis]=sign; p[(axis+1)%3]=i; p[(axis+2)%3]=j;
        pecas.push({p,n,cor});
      }
    }
    return pecas;
  }
  function rotate(v,axis,angle){
    const a=(axis+1)%3,b=(axis+2)%3, res=v.slice();
    res[a]=v[a]*Math.cos(angle)-v[b]*Math.sin(angle);
    res[b]=v[a]*Math.sin(angle)+v[b]*Math.cos(angle);
    return res;
  }
  function movimento(token){
    const [axis,side]=faces[token[0]];
    return {axis,side,angle:(token.endsWith("'")?1:-1)*side*Math.PI/2};
  }
  function girar(pecas,token){
    const {axis,side,angle}=movimento(token);
    const turn=v=>rotate(v,axis,angle).map(x=>Math.round(x)||0);
    return pecas.map(s=>s.p[axis]===side?{...s,p:turn(s.p),n:turn(s.n)}:s);
  }
  const inverso=t=>t.length===1?t+"'":t[0];
  function estado(m,k){
    const volta=missoes.slice(m).flatMap(x=>x.passos).reverse().map(inverso);
    return volta.concat(missoes[m].passos.slice(0,k)).reduce(girar,pronto());
  }
  const nomes={F:"a frente",R:"a direita",U:"o teto",L:"a esquerda",B:"a face de trás",D:"a base"};
  const instrucao=t=>"Gire "+nomes[t[0]]+" "+(t.length===1?"como o relógio":"ao contrário do relógio");
  return {pronto,girar,rotate,estado,movimento,inverso,cores,missoes,instrucao};
})();
if(typeof module!=="undefined") module.exports=Cubo;
