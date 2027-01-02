/* Дрифт: кут заносу (beta) живе окремо від напрямку руху.
   «Дрифт» + кермо зривають задні колеса, газ тримає кут, кермо веде дугу (всередину — крутіше, назовні — ширше),
   повний контрруль перекладає машину в інший бік, а відпущений газ плавно її вирівнює. */
(function(){
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
window.DRIFT={
 can:(st,hb,v)=>hb&&Math.abs(st)>.12&&v>13,
 start(me,st,beta){me.dr=st>0?1:-1;me.beta=beta;me.bv=me.dr*2.3;me.om=me.yr||0;me.flick=me.calm=0;me.grace=.45},
 stop(me){me.dr=0;me.beta=me.bv=0},
 /* c: st кермо, gas, brk, hb, v швидкість, lim найбільша швидкість повороту, curve вигин траси попереду.
    Повертає, на скільки повернути напрямок руху (om, рад/с) і скільки швидкості з'їдає занос (drag). */
 step(me,dt,c){
  me.flick=c.st*me.dr<-.85&&(c.gas||c.hb)&&c.v>14?me.flick+dt:0;
  if(me.flick>.28){me.dr=-me.dr;me.flick=0;me.bv+=me.dr*1.1}
  const s=c.st*me.dr;
  me.calm=s<-.2&&c.curve<.08?me.calm+dt:0;
  me.grace=c.gas||c.hb?.45:me.grace-dt;
  const hold=(me.grace>0||s>.3)&&!c.brk&&me.calm<.5,
   aim=hold?clamp(.74+.28*s+(c.gas?.08:-.1)+(c.hb?.14:0),.34,1.15):0,k=hold?17:15,damp=hold?6:7.6;
  me.bv+=((me.dr*aim-me.beta)*k-me.bv*damp)*dt;me.beta=clamp(me.beta+me.bv*dt,-1.25,1.25);
  const ab=Math.abs(me.beta),om=hold?me.dr*c.lim*clamp(.66+.5*s+(c.hb?.08:0),.08,1.2)*Math.min(1,.45+ab*1.1):c.st*c.lim*.6;
  me.om+=(om-me.om)*Math.min(1,dt*6);
  if(!hold&&ab<.07&&Math.abs(me.bv)<.6)this.stop(me);
  return{om:me.om,drag:(2+10*ab)*(c.gas||c.hb?.26:.9)}}
};
})();
