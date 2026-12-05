const test=require("node:test"), assert=require("node:assert/strict");
const c=require("../cubo-modelo"), solved=c.pronto();
const igual=(a,b)=>a.every((v,i)=>v===b[i]);
test("Cada face gira exatamente uma camada e volta ao ponto de partida",()=>{
  for(const f of "RLUDFB"){
    let s=c.girar(solved,f);
    assert.equal(s.filter((x,i)=>!igual(x.p,solved[i].p)).length,20);
    assert.deepEqual(c.girar(s,c.inverso(f)),solved);
    for(let i=0;i<3;i++)s=c.girar(s,f);
    assert.deepEqual(s,solved);
  }
  const marker=solved.findIndex(x=>igual(x.p,[1,1,1])&&x.cor==="U");
  assert.deepEqual(c.girar(solved,"R")[marker].p,[1,1,-1]);
  assert.deepEqual(c.girar(solved,"F")[marker].p,[1,-1,1]);
  assert.deepEqual(c.girar(solved,"U")[marker].p,[-1,1,1]);
});
test("As sete sequências atingem seus objetivos, preservam as peças e se conectam",()=>{
  let s=c.estado(0,0);
  for(const [j,missao] of c.missoes.entries()){
    for(const [k,t] of missao.passos.entries()){
      assert.deepEqual(s,c.estado(j,k));
      s=c.girar(s,t);
      assert.equal(new Set(s.map(x=>[...x.p,...x.n].join())).size,54);
    }
    const fixo=(x,i)=>igual(x.p,solved[i].p)&&igual(x.n,solved[i].n);
    s.forEach((x,i)=>{
      const [a,b,d]=solved[i].p;
      if(b===-1&&(j>=1||a*d===0)||j>=2&&b===0)assert(fixo(x,i));
      if(j>=3&&x.cor==="U"&&(j>=4||a*d===0))assert(igual(x.n,[0,1,0]));
      if(j>=5&&a*b*d!==0)assert(fixo(x,i));
    });
  }
  assert.deepEqual(s,solved);
});
