function desenho(pecas, token, fracao=0, vista="normal", maos=false){
  const yaw=vista==="verso"?2.6:vista==="esquerda"?.58:-0.58, pitch=vista==="base"?-.66:.52;
  function camera(v){return Cubo.rotate(Cubo.rotate(v,1,yaw),0,pitch);}
  function ponto(v){const [x,y]=camera(v);return [160+x*39,120-y*39];}
  const polys=[];
  const move=token && Cubo.movimento(token);
  for(const {p,n,cor} of pecas){
    const axis=n.findIndex(Boolean),a=(axis+1)%3,b=(axis+2)%3;
    const rot=v=>move && p[move.axis]===move.side?Cubo.rotate(v,move.axis,move.angle*fracao):v;
    if(camera(rot(n))[2]<0.001)continue;
    const centro=p.map((x,i)=>x+n[i]*.5);
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
      const v=centro.slice();v[a]+=.5*i;v[b]+=.5*j;return ponto(rot(v)).join(",");
    }).join(" ");
    polys.push([camera(rot(centro))[2],'<polygon points="'+points+'" fill="'+Cubo.cores[cor]+'" stroke="#20374a" stroke-width="3.4" stroke-linejoin="round"/>']);
  }
  let seta="";
  if(move){
    const {axis,side,angle}=move,a=(axis+1)%3,b=(axis+2)%3;
    const pts=Array.from({length:20},(_,i)=>{
      const v=[0,0,0],t=.45+i/19*angle;
      v[axis]=1.54*side;v[a]=1.02*Math.cos(t);v[b]=1.02*Math.sin(t);return ponto(v);
    });
    const end=pts.at(-1),prev=pts.at(-2),ang=Math.atan2(end[1]-prev[1],end[0]-prev[0])*180/Math.PI;
    const path=pts.map((p,i)=>(i?"L":"M")+p.join(" ")).join(" ");
    seta='<g fill="none" stroke-linecap="round"><path d="'+path+'" stroke="white" stroke-width="10"/><path d="'+path+'" stroke="#81268b" stroke-width="6"/></g><path transform="translate('+end.join(" ")+') rotate('+ang+')" d="M8 0 -6 -8 -6 8Z" fill="#81268b" stroke="white" stroke-width="1.5"/>';
  }
  return '<svg viewBox="0 0 320 240" aria-hidden="true"><ellipse cx="160" cy="211" rx="72" ry="9" fill="#245d6a" opacity=".12"/>'+polys.sort((x,y)=>x[0]-y[0]).map(x=>x[1]).join("")+seta+(maos?'<text x="37" y="200" font-size="44">🫲</text><text x="222" y="200" font-size="44">🫱</text>':'')+'</svg>';
}
