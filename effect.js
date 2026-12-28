// Verlet integration with structural, shear and bending constraints.
const cols=22,rows=28,step=13,points=[],links=[];
for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const x=47+i*step,y=44+j*step;
  const p={x,y,px:x,py:y,pin:!j&&i%11===0};
  for(const [di,dj,k] of [[1,0,1],[0,1,1],[1,1,.28],[-1,1,.28],[2,0,.15],[0,2,.15]]){
    if(i>=di&&i-di<=cols&&j>=dj)
      links.push([p,points[(j-dj)*(cols+1)+i-di],step*hypot(di,dj),k]);
  }
  points.push(p);
}
let held,bank=0;
function drag(type,x,y){
  if(type==='end')held=null;
  if(type==='start'){
    let best=Infinity;
    for(const p of points){
      const d=hypot(x-p.x,y-p.y);
      if(!p.pin&&d<best){held=p;best=d}
    }
  }
}
function solve(){
  for(const p of points){
    if(p.pin)continue;
    const vx=(p.x-p.px)*.988,vy=(p.y-p.py)*.988;
    p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+.13;
  }
  for(let pass=0;pass<6;pass++){
    if(held){held.x=held.px=pointer.x;held.y=held.py=pointer.y}
    for(const [a,b,length,k] of links){
      const x=b.x-a.x,y=b.y-a.y;
      const f=(1-length/(sqrt(x*x+y*y)||1))*k*.5;
      if(!a.pin){a.x+=x*f;a.y+=y*f}
      if(!b.pin){b.x-=x*f;b.y-=y*f}
    }
  }
}
run(380,490,(dt)=>{
  bank+=dt;
  while(bank>=1/90){solve();bank-=1/90}
  c.lineJoin='round';c.lineWidth=.85;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const n=j*(cols+1)+i,a=points[n],b=points[n+1],d=points[n+cols+1],e=points[n+cols+2];
    const shade=clamp(((b.x-a.x)*(d.y-a.y)-(d.x-a.x)*(b.y-a.y))/169,-1,1);
    const band=(floor(i/3)+floor(j/3))%2;
    c.fillStyle=c.strokeStyle='hsl(226 74% '+(35+shade*18+band*10+(b.y-a.y)*.35)+'%)';
    c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(e.x,e.y);c.lineTo(d.x,d.y);c.closePath();c.fill();c.stroke();
  }
  for(const p of points)if(p.pin){dot(p.x,p.y,6,'#232323');dot(p.x-1,p.y-1,2,'white')}
},drag);
