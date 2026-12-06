const test=require("node:test");
const assert=require("node:assert/strict");
const c=require("../cubo-modelo");
const fases=require("../cubo-camadas");
const resolvido=c.pronto();
const mesmo=(a,b)=>a.every((x,i)=>x===b[i]);
const fixo=(x,i)=>mesmo(x.p,resolvido[i].p)&&mesmo(x.n,resolvido[i].n);
const cruzBranca=(x,i)=>resolvido[i].p[1]===-1&&resolvido[i].p[0]*resolvido[i].p[2]===0;
const fixar=(s,criterio)=>s.forEach((x,i)=>{if(criterio(x,i))assert(fixo(x,i));});
test("Os casos cobrem cruz, orientações do teto e permutações finais",()=>{
  assert.deepEqual(fases.map(x=>x.casos.length),[1,4,3,3,7,5,11]);
  fases.forEach((fase,j)=>fase.casos.forEach((e,k)=>{
    assert.notDeepEqual(e.inicio,e.fim);
    assert.deepEqual(e.passos.reduce(c.girar,e.inicio),e.fim);
    if(j>=1)fixar(e.inicio,cruzBranca);
    if(j<=1)fixar(e.fim,cruzBranca);
    if(j>=2)fixar(e.inicio,(_,i)=>resolvido[i].p[1]===-1);
    if(j>=3){
      for(const s of [e.inicio,e.fim])fixar(s,(_,i)=>resolvido[i].p[1]<1);
      e.fim.forEach(x=>{
        if(x.cor==="U"&&(j>=4||x.p[0]*x.p[2]===0))assert(mesmo(x.n,[0,1,0]));
      });
    }
    if(j>=5)fixar(e.fim,(_,i)=>resolvido[i].p.every(Boolean));
    if(j===6)assert.deepEqual(e.fim,resolvido);
    if(j===1&&k<3){
      const branco=e.inicio.find((x,i)=>x.cor==="D"&&mesmo(resolvido[i].p,[1,-1,1]));
      assert.deepEqual(branco.p,[1,1,1]);
      assert.deepEqual(e.fim,resolvido);
    }
  }));
});
