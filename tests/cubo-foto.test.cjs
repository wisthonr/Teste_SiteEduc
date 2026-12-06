const assert=require("node:assert/strict");
const test=require("node:test");
const f=require("../cubo-foto-modelo");
test("Recusa uma aresta virada, um canto torcido, um canto espelhado e duas peças trocadas",()=>{
  const trocar=(g,a,b)=>{const [fa,ia]=a,[fb,ib]=b;[g[fa][ia],g[fb][ib]]=[g[fb][ib],g[fa][ia]];};
  const grade=()=>f.grades(f.resolvido);
  let g=grade();
  trocar(g,["U",7],["F",1]);
  assert.throws(()=>f.validar(g),/virada/);
  g=grade();
  trocar(g,["U",8],["F",2]);trocar(g,["F",2],["R",0]);
  assert.throws(()=>f.validar(g),/virada/);
  g=grade();
  trocar(g,["U",8],["F",2]);
  assert.throws(()=>f.validar(g),/espelhada/);
  g=grade();
  trocar(g,["F",1],["R",1]);
  assert.throws(()=>f.validar(g),/trocadas/);
});
test("Reconstrói e resolve 100 estados legais por camadas",()=>{
  let seed=145883;
  const random=n=>((seed=Math.imul(1664525,seed)+1013904223>>>0)>>>12)%n;
  const turns=[...f.paleta].flatMap(t=>[t,t+"'"]);
  for(let j=0;j<100;j++){
    const p=Array.from({length:30},()=>turns[random(12)]).reduce(f.aplicar,f.resolvido);
    assert.deepEqual(f.validar(f.grades(p)),p);
    const plano=f.plano(p);
    assert(plano.every((x,i)=>!i||x.etapa>=plano[i-1].etapa));
    assert.deepEqual(plano.reduce((s,x)=>f.aplicar(s,x.t),p),f.resolvido);
  }
});
test("Preserva uma cruz branca pronta e avança direto à etapa necessária",()=>{
  const p=["R","U","R'","U'"].reduce(f.aplicar,f.resolvido);
  assert.equal(f.plano(p)[0].etapa,1);
  assert.deepEqual(f.plano(f.resolvido),[]);
});
test("Recupera um cubo legal quando duas fotos vieram giradas",()=>{
  const p="R U B L D F U R B' L U".split(" ").reduce(f.aplicar,f.resolvido);
  const g=f.grades(p);
  const fotos={...g,U:f.girarGrade(g.U),F:f.girarGrade(f.girarGrade(g.F))};
  assert.throws(()=>f.validar(fotos));
  const opcoes=f.rotaPossivel(fotos);
  assert.equal(opcoes.length,1);
  assert.deepEqual(opcoes[0].faces,g);
  assert.deepEqual(f.validar(opcoes[0].faces),p);
});
test("Localiza um quadradinho de cor errada sem alterar a leitura original",()=>{
  const g=f.grades(["R","U","R'","U'"].reduce(f.aplicar,f.resolvido));
  const fotos={...g,F:g.F.slice()};
  fotos.F[7]="U";
  const ajuste=f.corPossivel(fotos);
  assert.equal(ajuste.f,"F");
  assert.equal(ajuste.i,7);
  assert.equal(fotos.F[7],"U");
  assert.deepEqual(ajuste.faces,g);
});
