/* Дрифт: кут заносу (beta) живе окремо від напрямку руху.
   «Дрифт» перед поворотом зриває задні колеса, і машина боком іде по дорозі сама.
   Кермо підправляє дугу й кут, у S-поворотах занос перекидається, на виїзді з повороту машина вирівнюється.
   Різкий контрруль ловить машину. */
(function(){
const clamp=(v,a,b)=>v<a?a:v>b?b:v,ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
window.DRIFT={
 /* дорога попереду: turn куди й наскільки вона повертає (рад), road швидкість повороту, щоб триматися її (рад/с) */
 road(P,D,i,ds,N,v,vh,sd,strip){if(strip)return{turn:0,road:0};
  const at=j=>{const d=D[((j%N)+N)%N];return Math.atan2(d.x,d.z)},k=clamp(Math.round(v*.45/ds),3,40),
   err=ang(at(i+k)-clamp(sd*.05,-.4,.4)-Math.sign(sd)*Math.max(0,Math.abs(sd)-6)*.09-vh);
  return{turn:ang(at(i+clamp(Math.round(50/ds),4,60))-at(i)),road:Math.abs(err)>1.4?0:err*2.6}},
 can:(st,hb,v,turn)=>hb&&v>13&&(Math.abs(st)>.12||Math.abs(turn)>.16),
 start(me,st,turn,beta){me.dr=(Math.abs(st)>.12?st:turn)>0?1:-1;me.beta=beta;me.bv=me.dr*2.3;me.om=me.yr||0;me.flick=me.calm=0;me.grace=.45},
 stop(me){me.dr=0;me.beta=me.bv=0},
 /* c: st кермо, gas, brk, hb, v швидкість, lim найбільша швидкість повороту, turn, road.
    Повертає, на скільки повернути напрямок руху (om, рад/с) і скільки швидкості з'їдає занос (drag). */
 step(me,dt,c){
  const turn=c.turn*me.dr,straight=Math.abs(c.turn)<.12;let s=c.st*me.dr;
  /* дорога пішла в інший бік: перекидаємо машину боком туди ж */
  me.flick=turn<(s<-.4?-.1:-.24)&&s<.35&&(c.gas||c.hb)&&c.v>14?me.flick+dt:0;
  if(me.flick>.18){me.dr=-me.dr;me.flick=me.calm=0;me.bv+=me.dr*1.1;s=c.st*me.dr}
  /* вирівнювання: виїхав на пряму з відпущеним кермом або вивернув його навпроти */
  const ease=straight&&!c.hb&&s<.25,grab=s<-.7&&turn>-.1;
  me.calm=ease||grab?me.calm+dt:0;
  me.grace=c.gas||c.hb?.45:me.grace-dt;
  const hold=(me.grace>0||s>.3)&&!c.brk&&me.calm<.35,sharp=clamp(.84+.4*Math.abs(c.road)/c.lim,.84,1.12),
   aim=hold?clamp((.9+.28*s+(c.gas||c.hb?.06:-.14))*sharp,.4,1.22):0,k=hold?17:15,damp=hold?6:7.6;
  me.bv+=((me.dr*aim-me.beta)*k-me.bv*damp)*dt;me.beta=clamp(me.beta+me.bv*dt,-1.32,1.32);
  const ab=Math.abs(me.beta),om=hold?clamp(c.road+c.st*c.lim*.46,-1.35*c.lim,1.35*c.lim):clamp(c.road*.5+c.st*c.lim*.6,-c.lim,c.lim);
  me.om+=(om-me.om)*Math.min(1,dt*8);
  if(!hold&&ab<.07&&Math.abs(me.bv)<.6)this.stop(me);
  /* зашвидко для повороту: занос сам пригальмовує */
  return{om:me.om,drag:(2+9*ab)*(c.gas||c.hb?.26:.9)+Math.max(0,Math.abs(c.road)/c.lim-.85)*14+Math.max(0,c.v-31)*.5}}
};
})();
