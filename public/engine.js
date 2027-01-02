/* Двигуни: у кожної машини свій звук. Записів немає: роботу циліндрів будує код
   (порядок запалювання, довжина випускних труб), а вихлоп, турбіну, компресор і хлопки додає WebAudio. */
(function(){
const even=(n,b)=>[...Array(n)].map((_,i)=>[i*720/n,b?b(i):0]),alt=i=>i&1;
/* кути спалахів за 720° і ряд циліндрів */
const LAY={i3:even(3),i4:even(4),i5:even(5),i6:even(6),i8:even(8),v4:[[0,0],[180,1],[270,0],[450,1]],v6:even(6,alt),
v8x:even(8,i=>[0,1,0,1,1,0,1,0][i]),v8f:even(8,alt),v10:even(10,alt),v12:even(12,alt),w12:even(12,i=>i%4),w16:even(16,i=>i%4),v16:even(16,alt),
b4:even(4,i=>[0,0,1,1][i]),b6:even(6,alt),b12:even(12,alt),r2:even(4,alt),r4:even(8,alt),one:even(2),rad:even(9,i=>i%3)};
/* f1: тон удару, dec: його довжина (мс), dl: запізнення другого ряду, bg: його гучність, jit: нерівність, nz: шипіння */
const BASE={i3:{f1:150,dec:8,jit:.16},i4:{f1:195,dec:6,jit:.08},i5:{f1:165,dec:7,jit:.13,dl:0},i6:{f1:150,dec:6,jit:.04,nz:.18},i8:{f1:140,dec:7,jit:.18},
v4:{f1:160,dec:7,jit:.22,dl:.02},v6:{f1:170,dec:6.5,jit:.09,dl:.012,bg:.85},v8x:{f1:100,dec:11,jit:.15,dl:.028,bg:.55},v8f:{f1:240,dec:4.5,jit:.06,bg:.9},
v10:{f1:235,dec:5,jit:.11,dl:.008,bg:.82},v12:{f1:265,dec:4.2,jit:.05},w12:{f1:180,dec:6,jit:.07,dl:.01},w16:{f1:130,dec:8,jit:.08,dl:.012},v16:{f1:200,dec:5,jit:.06},
b4:{f1:125,dec:9,jit:.15,dl:.06,bg:.68},b6:{f1:195,dec:6,jit:.1,dl:.012,bg:.86},b12:{f1:230,dec:4.5,jit:.07},r2:{f1:260,dec:5,jit:.12,chop:.3,nz:.5},r4:{f1:340,dec:3.4,jit:.08,chop:.2,nz:.4},
one:{f1:430,dec:3,jit:.18,nz:.6,chop:.18},rad:{f1:110,dec:9,jit:.22,dl:.03}};
const NAME={i3:'3 циліндри',i4:'рядний 4',i5:'рядний 5',i6:'рядний 6',i8:'рядний 8',v4:'V4',v6:'V6',v8x:'V8',v8f:'V8 з плоским валом',v10:'V10',v12:'V12',w12:'W12',w16:'W16',v16:'V16',
b4:'опозитний 4',b6:'опозитний 6',b12:'опозитний 12',r2:'роторний',r4:'роторний, 4 ротори',one:'двотактний',rad:'зірковий',ev:'електро',turbine:'газова турбіна'};
/* за номером машини: [мотор, холості, відсічка, наддув t/s/h, особливості]
   body/rasp: резонанси вихлопу (Гц), lp: глушник, drive: хрип, pop: хлопки, flut: «стутуту» турбіни */
const CAR=[
['v6',3200,12000,'th',{rasp:2100,lp:5200,pop:.3}],          /* Вихор */
['v12',2500,10500,'',{body:300,rasp:2500,lp:5600,drive:2.4,jit:.09}],  /* Ретро-67 */
['v8f',3000,13000,'',{rasp:2700,lp:6200}],                  /* Аеро */
['v10',3200,13500,'h',{body:260,rasp:1900,lp:5400}],        /* Прототип */
['i4',2500,11500,'t',{flut:1,tq:1.8,pop:1.2,drive:2.4}],    /* Турбо-80 */
['v10',4000,16000,'',{body:360,rasp:3000,lp:7000}],         /* Блискавка */
['i8',1500,7500,'',{body:170,rasp:1100,lp:3000,drive:2.6}], /* Класик-50 */
['v12',1200,9000,'',{body:180,rasp:1500,lp:4200}],          /* Перун GT */
['v8x',750,6500,'s',{body:120,pop:.7,drive:2.6,lope:.3}],   /* Маскл */
['b4',1100,6500,'',{body:260,rasp:1300,drive:3,nz:.5,pop:.4}], /* Багі */
['ev'],                                                     /* Неон-Е */
['one',2800,15000,'',{body:520,rasp:3200,lp:6500,vol:.8}],  /* Карт */
['v6',4000,13000,'th',{rasp:1700,lp:4600}],                 /* Формула-25 */
['v6',3600,12500,'t',{body:280,rasp:2400,lp:5800,drive:2.2}], /* Інді */
['r4',2800,9200,'',{body:330,rasp:2900,lp:6800,drive:2.4,pop:.8}], /* Ле-Ман */
['b6',1800,9200,'',{body:240,rasp:2300,lp:5600,pop:.5,nz:.35}], /* GT3 */
['i4',1600,8000,'t',{pop:2.4,flut:1,drive:2.8,tq:1.2}],     /* Ралі */
['v8x',1700,9500,'',{body:160,rasp:1500,lp:5000,drive:3,vol:1.1,pop:.6}], /* Сток-кар */
['i6',800,7200,'t',{rasp:1900,pop:1.4}],                    /* BMW M2 */
['v6',700,6000,'t',{body:120,lp:2600,tq:.6}],               /* Ford Bronco */
['i6',850,7200,'',{body:230,rasp:2100,lp:4600}],            /* BMW E34 */
['v10',1000,8500,'',{body:210,rasp:1800,lp:4800,drive:2.2,pop:.9}], /* Gallardo */
['v10',900,8700,'',{body:290,rasp:2500,lp:5600,pop:.5,jit:.07}],    /* Audi R8 */
['i4',800,6800,'ts',{body:180,rasp:1400,tq:.6,sq:.5,pop:.4}], /* Volvo V60 Polestar */
['v6',900,6500,'t',{body:150,rasp:1100,drive:2.6,flut:1,jit:.18}], /* Ford Capri Turbo */
['v8x',700,6500,'t',{body:95,rasp:900,lp:3000,drive:2.8,pop:1.3,tq:.5,vol:1.12}], /* G-Class */
['v8f',1100,9000,'',{body:320,rasp:2900,lp:6800,drive:2.3,pop:.9}], /* Ferrari 458 */
['b4',800,7400,'',{body:200,rasp:1700,dl:.035}],            /* GT86 */
['i4',750,4500,'t',{dz:1,body:130,rasp:2200,lp:2200,tq:.7}],/* Ford Ranger, дизель */
['i4',950,7800,'',{body:260,rasp:2600,lp:5400,drive:2.5,pop:.6}], /* AE86 */
['i4',900,7200,'t',{body:230,rasp:2000,pop:1.6,tq:.8}],     /* Civic Type R */
['v6',900,8300,'',{body:250,rasp:2300,lp:5400,intake:2.4}], /* NSX */
['i6',900,8000,'t',{body:170,rasp:1700,flut:1,tq:1.3,pop:1}], /* GT-R R34 */
['i4',850,7200,'t',{body:210,rasp:1500,flut:1,tq:1.1}],     /* MR2 */
['i4',1200,9500,'',{body:380,rasp:3100,lp:6000,vol:.85}],   /* S800 */
['r2',1000,8500,'t',{pop:1.7,flut:1,lp:5600}],              /* RX-7 */
['b4',800,7200,'t',{body:115,rasp:1200,dl:.085,bg:.6,pop:1}], /* Impreza WRX */
['r2',950,7800,'',{body:200,rasp:1800,pop:.9,chop:.42,lp:4600}], /* RX-7 FC */
['v8x',750,7400,'s',{body:130,rasp:1600,lp:4600,pop:.9,drive:2.5}], /* Mustang Roush */
['v8x',700,6800,'t',{body:105,rasp:1000,lp:3200,jit:.08,pop:1,tq:.5}], /* Audi RS7 */
['v8x',700,6600,'',{body:140,rasp:1900,lp:4800,pop:.8}],    /* Corvette C8 */
['v8x',750,6000,'',{body:90,rasp:800,lp:2900,drive:3,lope:.55,jit:.24,vol:1.12,pop:.7}], /* Chevrolet маслкар */
['v8x',800,6200,'',{body:115,rasp:1150,lp:3300,drive:3.2,lope:.4,jit:.2,pop:.8}],        /* Dodge маслкар */
['b6',800,7500,'t',{body:200,rasp:1900,nz:.35,tq:.7,pop:.8}], /* 911 Carrera */
['b6',900,8000,'t',{body:170,rasp:1400,nz:.45,tq:1.5,flut:1}], /* 959 */
['b4',800,4800,'',{body:240,rasp:900,lp:2400,nz:.55,jit:.2,vol:.85,dl:.02}], /* Beetle */
['i4',800,6500,'t',{lp:2600,drive:1.2,tq:.5,vol:.85}],      /* Škoda ліфтбек */
['i4',1600,7500,'t',{pop:2,body:200,rasp:2300,flut:1,drive:2.7}], /* Škoda ралі */
['i4',850,6800,'t',{body:170,rasp:2200,pop:1.8,drive:2.2}], /* Hyundai */
['v6',750,6800,'t',{body:140,rasp:1300,lp:3400,tq:.6,pop:.5}], /* Kia */
['i4',900,7000,'t',{body:250,rasp:1600,pop:1.5,flut:1}],    /* Renault */
['i3',1600,8000,'t',{pop:1.6,rasp:2100,drive:2.6}],         /* Peugeot ралі */
['v8x',750,7300,'',{body:170,rasp:2400,lp:5800,intake:2,dl:.018,bg:.7}], /* Lexus LC 500 */
['i5',800,6500,'t',{body:160,rasp:1200,lp:3000,tq:.7}],     /* Volvo універсал */
['v4',900,4800,'',{body:270,rasp:1000,lp:2500,nz:.6,vol:.85}], /* ЗАЗ */
['v10',4500,18500,'',{body:420,rasp:3300,lp:7500}],         /* BMW Формула */
['v6',4000,13500,'th',{body:220,rasp:1500,lp:4200,hq:2}],   /* Mercedes Формула */
['v12',3500,14500,'',{body:380,rasp:2900,lp:7000}],         /* Honda Формула */
['v6',2800,9000,'th',{body:170,rasp:1300,lp:3600,hq:2.4}],  /* Toyota Ле-Ман */
['v10',1800,5200,'t',{body:140,rasp:900,lp:2100,drive:1.2,dz:.3,tq:1.4}], /* Audi Ле-Ман, дизель */
['v8f',4500,19000,'h',{body:450,rasp:3500,lp:8000}],        /* McLaren Формула */
['w16',900,7000,'t',{body:110,rasp:1400,lp:3800,tq:1.7,pop:1,vol:1.12}], /* Перун Гроза */
['i4',950,7500,'',{body:290,rasp:2800,lp:5600,drive:2.6,intake:2,jit:.12}], /* M3 E30 */
['v8x',800,7000,'t',{body:120,rasp:1700,lp:4400,pop:2,drive:2.8,tq:.6}],    /* AMG GT */
['v6',800,6800,'t',{body:190,rasp:1600,pop:1,tq:.7}],       /* Audi RS5 */
['v6',900,7100,'t',{body:150,rasp:1900,pop:1.1,tq:1.4,dl:.022}], /* GT-R R35 */
['i6',800,7400,'t',{body:140,rasp:1500,flut:1,tq:2,pop:1.2}], /* Supra MK4 */
['b6',950,7200,'t',{body:160,rasp:2100,lp:4800,tq:1.4,pop:1.2,drive:2.6,nz:.3}], /* 911 GT2 RS */
['v8x',750,7500,'s',{body:160,rasp:2300,lp:5400,pop:1.1,sq:1.2,bg:.75,dl:.018}], /* Mustang GT500 */
['v8x',750,6300,'s',{body:100,rasp:1100,lp:3600,sq:2.2,pop:1,lope:.25}], /* Challenger SRT */
['v12',1000,8600,'',{body:230,rasp:2700,lp:6400,drive:2.5,pop:1.3,vol:1.08}], /* Aventador */
['v8x',700,6000,'',{body:105,rasp:1300,lp:3700,drive:2.7,lope:.45,jit:.2,pop:.6}]]; /* Camaro 1970 */
/* змінений у гаражі двигун (номер у ENG) */
const SWAP=[null,['i4',900,7500,'t'],['i6',850,7800,''],['v8x',800,7200,''],['v8x',750,6800,'s'],['v10',1000,9000,''],['v12',1000,9200,''],['w12',900,7200,''],['w16',900,6800,'t',{tq:1.4}],
['b4',850,7200,''],['b6',900,8500,''],['b12',1100,9000,''],['v4',1100,8000,'t'],['v16',900,8000,''],['r2',1100,9000,''],['i8',800,6000,''],['v12',750,4600,'t',{dz:1}],['turbine'],['ev'],['v8x',850,7500,'',{nz:.6,drive:1.1}],['rad',700,3600,''],['one',2500,14000,'']];
/* турбіни. f: свист від–до (Гц), wh: його гучність, hiss/hf: шум повітря та його тон, up: як швидко розкручується, thr: з яких обертів, bov/bv: скидання тиску */
const TURBO={small:{f:[3400,6800],wh:.3,hiss:.8,hf:1900,up:3.6,thr:.12,bov:'sigh',bv:.8},big:{f:[900,5200],wh:1,hiss:1.4,hf:1300,up:1.25,thr:.32,bov:'psh',bv:1.5},
twin:{f:[2200,5200],wh:.14,hiss:1.2,hf:750,up:2.3,thr:.18,bov:'sigh2',bv:1},jdm:{f:[1900,7600],wh:.7,hiss:.8,hf:2400,up:1.9,thr:.28,bov:'flut',bv:1.25},
rally:{f:[2800,8200],wh:.75,hiss:.9,hf:3000,up:4.5,thr:.04,bov:'chirp',bv:1.5},porsche:{f:[1600,6200],wh:.55,hiss:1.5,hf:2700,up:2,thr:.22,bov:'psh',bv:1.1},
diesel:{f:[3200,9200],wh:.65,hiss:.45,hf:3400,up:1.5,thr:.1,bov:'',bv:0},f1:{f:[4200,9800],wh:.45,hiss:.25,hf:5200,up:5,thr:0,bov:'',bv:0},retro:{f:[700,4300],wh:1.15,hiss:1.6,hf:1000,up:1,thr:.42,bov:'flut',bv:1.7}};
const TT={0:['f1'],4:['retro'],12:['f1',{f:[4800,11000]}],13:['f1',{f:[2800,6800],hiss:.8,bov:'sigh',bv:.8}],16:['rally'],18:['small',{bov:'psh',bv:.7,f:[2900,6200]}],19:['twin',{hf:600,wh:.08}],
23:['small',{f:[2400,5600],wh:.5,hiss:.6}],24:['retro',{f:[850,3800]}],25:['twin',{hf:520,hiss:1.6,wh:.06}],28:['diesel',{f:[2600,7400]}],30:['small',{bov:'psh',bv:1.2,hf:2600,wh:.45}],32:['jdm'],
33:['jdm',{f:[2600,8800],bv:1.5}],35:['jdm',{f:[1700,6600],two:1.5,up:2.6}],36:['jdm',{f:[1500,5200],hiss:1.1,bov:'psh',bv:.9}],39:['twin',{f:[2500,6000],hiss:1,wh:.18}],43:['porsche',{wh:.32,bv:.8}],
44:['porsche',{two:.66,f:[1900,7000],wh:.75}],46:['small',{wh:.14,hiss:.45,bv:.4}],47:['rally',{f:[2400,7200]}],48:['small',{bov:'sigh2',bv:1.1,hf:2300}],49:['twin',{f:[2800,6400],hf:950,bv:.7}],
50:['small',{bov:'flut',bv:.8,f:[3000,7600]}],51:['rally',{f:[3400,9000],bv:1.2}],53:['big',{f:[1100,4200],wh:.55,hiss:.8,bov:'sigh',bv:.6}],56:['f1',{f:[3600,8600],wh:.7}],58:['f1',{f:[3000,7400],hiss:.5}],
59:['diesel',{f:[2200,6000],wh:.4,hiss:.9}],61:['big',{two:1.26,hiss:2,hf:800,wh:.6}],63:['twin',{bov:'psh',bv:.8,hf:1100}],64:['twin',{f:[2900,6800],hf:1400,wh:.26}],65:['porsche',{hf:1700,f:[1400,5600],hiss:1.7,bv:1.3}],
66:['big'],67:['porsche',{wh:.85,hiss:1.9,bv:1.6,hf:3100}]};
/* довжина вихлопної труби (с) за типом мотора */
const PIPE={v8x:.0128,w16:.0115,w12:.0105,b4:.011,i8:.012,rad:.012,v4:.01,i6:.0092,i5:.0096,i4:.0084,i3:.0088,v6:.008,b6:.0072,v10:.0062,v12:.0056,v16:.007,v8f:.0054,r2:.0066,r4:.0048,b12:.006,one:.0042};
const THUMP={v8x:8,w16:7,w12:6,b4:7,i8:5,rad:6,v4:4,i6:3,i5:4,i4:3,i3:3,v6:4,b6:4,b12:3,v10:2,v12:2,v16:4,r2:2};
/* вирівнювання гучності по машинах */
const TRIM=[1.39,1.25,1.67,1.48,1.27,1.53,1.0,1.52,0.56,0.72,1.7,1.58,1.26,1.12,0.99,1.21,0.71,0.6,0.97,1.11,0.92,0.92,1.12,0.86,0.73,0.59,1.14,0.84,1.0,0.7,0.97,1.1,1.3,0.93,1.16,0.93,0.62,0.99,0.64,0.8,0.79,0.5,0.61,1.08,0.97,1.09,1.23,0.63,0.77,1.11,1.12,0.76,0.73,0.97,1.14,1.42,1.53,1.38,0.78,1.69,1.55,1.1,0.76,0.61,0.88,1.09,1.16,0.97,0.85,0.74,1.06,0.5];
function rng(s){s=(s%2147483646)+1;return()=>(s=s*16807%2147483647)/2147483647}
/* повний опис звуку: машина + двигун + запчастини */
function spec(br,eng,mask){const own=CAR[br]||['i4',900,7000,'',{}],m=eng>0&&SWAP[eng]||own,lay=m[0],R=rng(br*7919+13),v=k=>1+(R()-.5)*k,o=own[4]||{};
 const P=Object.assign({lay,idle:m[1],red:m[2],asp:m[3]||'',seed:br*31+eng+1,body:220,rasp:1700,lp:4200,drive:1.9,nz:.25,dl:0,bg:1,jit:.08,f1:180,dec:6,pop:0,vol:1,tq:1,sq:1,intake:1},BASE[lay]);
 for(const k of['body','rasp','lp','drive','pop','vol','intake','tq'])if(o[k]!=null)P[k]=o[k];
 if(m===own)Object.assign(P,o);else Object.assign(P,m[4]);
 if(m===own)P.vol*=TRIM[br]||1;P.body*=v(.22);P.rasp*=v(.28);P.lp*=v(.14);P.f1*=v(.16);P.det=1+(R()-.5)*.14;
 mask|=0;if(mask&1&&!P.asp.includes('t'))P.asp+='t';if(mask&2&&!P.asp.includes('s'))P.asp+='s';if(mask&8)P.intake*=2;if(mask&16){P.lp*=1.35;P.drive*=1.3;P.vol*=1.18;P.pop+=.6}
 const race=P.red>11000;P.pipe=(race?.0036:PIPE[lay]||.008)*v(.3);P.wet=race?.4:.72;P.thump=race?0:THUMP[lay]||0;P.sr=.4*v(.45);
 if(P.asp.includes('t')){const d=m===own&&TT[br]||[own[3].includes('t')&&TT[br]?TT[br][0]:mask&1?'big':P.dz?'diesel':{w16:'twin',v4:'retro'}[lay]||'jdm'],T=Object.assign({},TURBO[d[0]],d[1]);
  const k=v(.16);T.f=[T.f[0]*k,T.f[1]*k];T.up*=v(.3);T.hf*=v(.22);T.k=v(.2);if(mask&1&&own[3].includes('t')){T.wh*=1.3;T.bv*=1.25}P.turbo=T}
 return P}
/* петля з кількох циклів мотора на заданих обертах */
function loop(x,P,rpm,low){const sr=22050,cyc=120/rpm,nc=Math.max(low?12:6,Math.round((low?1.5:.7)/cyc)),len=Math.round(nc*cyc*sr),cs=len/nc,d=new Float32Array(len),F=LAY[P.lay],C=rng(P.seed),R=rng(P.seed*101+Math.round(rpm));
 const pulse=f1=>{const dec=P.dec/1000,n=Math.ceil(dec*4.5*sr),p=new Float32Array(n);for(let j=0;j<n;j++){const t=j/sr;p[j]=(1-Math.exp(-t/.0003))*Math.exp(-t/dec)*(.75+.7*Math.sin(6.283*f1*t)+.22*Math.sin(6.283*f1*2.43*t+1))}return p},
 pl=[pulse(P.f1),pulse(P.f1*P.det)],cg=F.map(()=>1+(C()-.5)*2*P.jit),nN=Math.ceil(P.dec*.0022*sr),env=new Float32Array(nN).map((_,j)=>Math.exp(-3.5*j/nN));
 for(let c=0;c<nc;c++){const lope=low&&P.lope?1+P.lope*Math.sin(6.283*c*3/nc)*(R()*.6+.7):1;F.forEach((f,i)=>{const b=f[1]&1,t=(c+f[0]/720+(b?P.dl:0)+(R()-.5)*P.jit*(low?.05:.015))*cs|0;let a=cg[i]*(b?P.bg:1)*(1+(R()-.5)*P.jit*(low?2.4:.8))*lope;if(low&&P.chop&&R()<P.chop)a*=.22;const p=pl[b];
   for(let j=0;j<p.length;j++)d[(t+j+len)%len]+=p[j]*a;
   let q=0;for(let j=0;j<nN;j++){q+=((R()*2-1)-q)*.55;d[(t+j+len)%len]+=q*P.nz*a*1.7*env[j]}
   if(P.dz){let z=0;for(let j=0;j<40;j++){const w=R()*2-1;d[(t+j+len)%len]+=(w-z)*P.dz*a*(1-j/40);z=w}}})}
 let mean=0,rms=0;for(let i=0;i<len;i++)mean+=d[i];mean/=len;for(let i=0;i<len;i++){d[i]-=mean;rms+=d[i]*d[i]}const k=.26/Math.sqrt(rms/len||1);for(let i=0;i<len;i++)d[i]*=k;
 const b=x.createBuffer(1,len,sr);b.getChannelData(0).set(d);return b}
/* відгук вихлопної труби: відлуння від її кінців дають той самий гул «з труби» */
function pipe(x,P){const sr=x.sampleRate,n=Math.round(.075*sr),d=new Float32Array(n),R=rng(P.seed*53+7),
 tap=(at,a,w)=>{const i=Math.round(at*sr);for(let j=-w;j<=w;j++)if(i+j>=0&&i+j<n)d[i+j]+=a*(1-Math.abs(j)/(w+1))/(w+1)};
 d[0]=1;for(let k=1;k<=7;k++){tap(k*P.pipe*(1+(R()-.5)*.05),(k&1?-1:1)*P.wet*1.5*Math.pow(.66,k),k+1);tap(k*P.pipe*.62,(k&1?-1:1)*P.wet*.6*Math.pow(.6,k),k)}
 let q=0;for(let i=1;i<n;i++){q+=((R()*2-1)-q)*.2;d[i]+=q*P.wet*.09*Math.exp(-i/(sr*.018))}
 let e=0;for(let i=0;i<n;i++)e+=d[i]*d[i];const k=1/Math.sqrt(e);for(let i=0;i<n;i++)d[i]*=k;const b=x.createBuffer(1,n,sr);b.getChannelData(0).set(d);return b}
const clip=(v,a,b)=>v<a?a:v>b?b:v;
function Engine(x,noise,dest){
 let P=null,live=[],nodes=[],N={},n=0,load=0,boost=0,cut=0,popT=0,lastGas=false,lastGear=1,seedP=rng(5);
 const G=(v,to)=>{const g=x.createGain();g.gain.value=v;g.connect(to);nodes.push(g);return g},
 B=(type,f,q,to,gain)=>{const b=x.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;if(gain!=null)b.gain.value=gain;b.connect(to);nodes.push(b);return b},
 O=(type,f,to,t)=>{const o=x.createOscillator();o.type=type;o.frequency.value=f;o.connect(to);o.start(t);live.push(o);nodes.push(o);return o},
 S=(buf,to,t,off=0)=>{const s=x.createBufferSource();s.buffer=buf;s.loop=true;s.connect(to);s.start(t,off);live.push(s);nodes.push(s);return s},
 go=(p,v,t,tc=.03)=>p.setTargetAtTime(v,t,tc);
 function clear(){for(const s of live)try{s.stop()}catch(e){}for(const q of nodes)q.disconnect();live=[];nodes=[];N={}}
 function set(p,t){clear();P=p;n=load=boost=cut=popT=0;lastGas=false;
  N.out=G(1,dest);N.amp=G(0,N.out);
  if(p.lay=='ev'){N.lp=B('lowpass',5200,.4,N.amp);N.e=[[1,'sine',.5],[2.01,'triangle',.16],[6.07,'sine',.1],[.5,'sine',.25]].map(([k,ty,v])=>({k,o:O(ty,100*k,G(v,N.lp),t)}));return}
  if(p.lay=='turbine'){N.bp=B('bandpass',700,1.2,N.amp);S(noise,N.bp,t);N.w=G(0,N.out);N.o1=O('sine',900,N.w,t);N.o2=O('sine',1360,G(.4,N.w),t);return}
  const lp2=B('lowpass',Math.min(15000,p.lp*1.9),.5,N.amp);N.lp=B('lowpass',p.lp,.75,lp2);
  const pk2=B('peaking',p.rasp,1.6,N.lp,4.5),pk1=B('peaking',p.body,1.2,pk2,5),shelf=B('lowshelf',150,0,pk1,p.thump),hp=B('highpass',34,.7,shelf);
  const ir=pipe(x,p),conv=()=>{const c=x.createConvolver();c.normalize=false;c.buffer=ir;nodes.push(c);return c},cv=conv();cv.connect(hp);
  N.pc=conv();N.pc.connect(B('lowpass',Math.max(2600,p.lp*.8),.6,N.out));
  const sh=x.createWaveShaper(),c=new Float32Array(1024),k=p.drive*.75;for(let i=0;i<1024;i++){const u=i/511.5-1;c[i]=Math.tanh(k*u*1.4)/Math.tanh(k*1.4)}sh.curve=c;sh.connect(cv);nodes.push(sh);
  const lo=p.idle*1.25,hi=p.red*.76;N.rp=[lo,Math.sqrt(lo*hi),hi];N.loops=N.rp.map((r,i)=>{const g=G(i?0:1,sh);return{g,s:S(loop(x,p,r,i==0),g,t)}});
  N.in=G(0,N.out);N.ib=B('bandpass',600,1.1,N.in);S(noise,N.ib,t,.13);
  const T=p.turbo;if(T){N.tw=G(0,N.out);N.tq=B('bandpass',T.f[0],26,N.tw);S(noise,N.tq,t,.31);N.to=O('sine',T.f[0],G(.03,N.tw),t);
   if(T.two){N.tq2=B('bandpass',T.f[0]*T.two,22,N.tw);S(noise,N.tq2,t,.57)}N.hg=G(0,N.out);N.hb=B('bandpass',T.hf,.9,N.hg);S(noise,N.hb,t,.71)}
  if(p.asp.includes('s')){N.sw=G(0,N.out);N.so=O('triangle',400,G(.55,N.sw),t);N.so2=O('sine',800,G(.4,N.sw),t);N.sq=B('bandpass',800,18,N.sw);S(noise,N.sq,t,.43)}
  if(p.asp.includes('h')){N.hw=G(0,N.out);N.ho=O('sine',900,N.hw,t)}}
 /* короткий удар шуму: хлопок у трубу, скидання тиску турбіни */
 function burst(t,dur,type,f0,f1,q,vol,to,hold){const s=x.createBufferSource(),f=x.createBiquadFilter(),g=x.createGain();s.buffer=noise;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.004);if(hold)g.gain.setValueAtTime(vol*.8,t+dur*hold);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(to||N.out);s.start(t,seedP()*.8);s.stop(t+dur+.02);s.onended=()=>g.disconnect()}
 function pop(t,onPop,k=1){const v=(.35+seedP()*.4)*k*Math.min(1.4,.6+P.pop*.35);burst(t,.018+seedP()*.03,'lowpass',2200+seedP()*3000,500,.8,v,N.pc);burst(t,.07,'bandpass',P.body,P.body*.65,2,v*1.6,N.pc);if(onPop)onPop(Math.max(0,(t-x.currentTime)*1000))}
 function blow(t){const T=P.turbo;if(!T||!T.bov)return;const v=.1*T.bv*(.35+boost),k=T.k;
  if(T.bov=='psh'){burst(t,.55,'bandpass',5400*k,1500*k,.8,v*1.5,0,.3);burst(t,.3,'highpass',4200*k,3000*k,.7,v*.6,0,.4)}
  else if(T.bov=='sigh')burst(t,.26,'bandpass',2100*k,620*k,1.1,v*1.3)
  else if(T.bov=='sigh2'){burst(t,.22,'bandpass',1500*k,520*k,1.2,v*1.3);burst(t+.14,.26,'bandpass',1150*k,380*k,1.2,v)}
  else{const ch=T.bov=='chirp';let at=t,gap=ch?.03:.045;for(let i=0,m=ch?12:9;i<m;i++){const f=(ch?3300:2000)*k*(1-i*.045);burst(at,gap*.72,'bandpass',f,f*.55,ch?5:3.2,v*(ch?2.6:2.4)*(1-i/(m+1)));at+=gap;gap*=ch?1.05:1.12}}}
 function tick(t,dt,s){if(!P)return;if(!s.on){go(N.out.gain,0,t,.05);lastGas=s.gas;lastGear=s.gear;return}go(N.out.gain,1,t,.02);
  const gas=!!s.gas;let want=clip((s.rpm-.2)/.8,0,1);if(s.free)want=gas?.74+.05*Math.sin(t*19):0;
  n+=(want-n)*Math.min(1,dt*(want>n?(s.free?5:10):(s.free?3:8)));load+=((gas?1:0)-load)*Math.min(1,dt*11);const rpm=P.idle+(P.red-P.idle)*n,turbo=P.asp.includes('t');
  const T=P.turbo;
  if(s.gear>lastGear&&!s.free&&N.loops){cut=.1;if(P.pop>.4)pop(t+.07,s.pop,.9);if(T&&boost>.35)blow(t+.02)}
  if(lastGas&&!gas&&N.loops){if(T&&boost>.3&&n>.35)blow(t);if(P.pop&&n>.45){const k=Math.round(P.pop*(2+seedP()*3));for(let i=0,at=t+.09;i<k;i++){pop(at,s.pop,1-i/(k+2));at+=.05+seedP()*.17}}}
  lastGas=gas;lastGear=s.gear;
  if(T){const w=gas?clip((n-T.thr)/(1-T.thr)*1.1+.12,0,1)*load:0;boost+=(w-boost)*Math.min(1,dt*(w>boost?T.up:5.5))}cut-=dt;const dip=cut>0?.3:s.limit&&Math.sin(t*78)>.25?.5:1;
  if(P.lay=='ev'){const f=70+900*n;for(const e of N.e)go(e.o.frequency,f*e.k,t,.05);go(N.amp.gain,(.08+.14*n)*(.55+.45*load),t);return}
  if(P.lay=='turbine'){popT+=((.25+.75*n*(.4+.6*load))-popT)*Math.min(1,dt*1.4);go(N.bp.frequency,380+2600*popT,t,.08);go(N.amp.gain,.08+.22*popT,t);go(N.o1.frequency,700+4200*popT,t,.08);go(N.o2.frequency,1070+6100*popT,t,.08);go(N.w.gain,.006+.02*popT,t);return}
  const L=Math.log(rpm),[a,b,c]=N.rp.map(Math.log),w=[0,0,0];if(L<=a)w[0]=1;else if(L>=c)w[2]=1;else{const i=L<b?0:1,q=(L-(i?b:a))/((i?c-b:b-a));w[i]=Math.cos(q*1.5708);w[i+1]=Math.sin(q*1.5708)}
  N.loops.forEach((l,i)=>{go(l.g.gain,w[i],t);go(l.s.playbackRate,clip(rpm/N.rp[i],.4,2.6),t)});
  go(N.lp.frequency,P.lp*(.3+.42*load+.28*n),t,.04);go(N.amp.gain,.18*P.vol*(.5+.5*load)*(.72+.28*n)*dip,t,.02);
  go(N.ib.frequency,350+2200*n,t);go(N.in.gain,.022*P.intake*load*(.3+n),t);
  if(N.tw){const f=(T.f[0]+(T.f[1]-T.f[0])*boost)*(1+.012*Math.sin(t*37)+.008*Math.sin(t*91));go(N.tq.frequency,f,t,.05);go(N.to.frequency,f,t,.05);if(N.tq2)go(N.tq2.frequency,f*T.two,t,.05);
   go(N.tw.gain,.62*T.wh*Math.pow(boost,1.6),t,.05);go(N.hb.frequency,T.hf*(.6+.8*boost),t,.06);go(N.hg.gain,.13*T.hiss*Math.pow(boost,1.3),t,.06)}
  if(N.so){const f=rpm*P.sr,g=.012*P.sq*(.25+n)*(.35+.65*load)*dip;go(N.so.frequency,f,t);go(N.so2.frequency,f*2.02,t);go(N.sq.frequency,f*1.5,t);go(N.sw.gain,g,t)}
  if(N.ho){go(N.ho.frequency,500+rpm*.28,t,.05);go(N.hw.gain,.006*(P.hq||1)*(gas?n:.5+n),t,.05)}}
 return{set,tick,clear}}
let E=null,ctx=null,key='',seen='',wait=0,pv=-1,pvKey='';
const label=br=>{const m=CAR[br];if(!m)return'';const a=m[3]||'';return((m[4]||{}).dz>.5?'дизель, ':'')+NAME[m[0]]+(a.includes('s')?' з компресором':a.includes('t')?' турбо':'')};
window.ESND={spec,Engine,label,loop,
 sync(){key=''},
 preview(){pv=0;key=''},
 /* щокадру з гри */
 frame(dt,s){if(!au)return;if(ctx!==au.x){ctx=au.x;E=Engine(ctx,au.b,ctx.destination);key=''}
  let br=cfg.br,en=cfg.eng;if(s.gar&&typeof cur=='function'){br=cur('br');en=cur('eng')}
  const mask=(typeof sv=='object'&&sv.parts&&sv.parts[en])|0,id=br+':'+en+':'+mask,menu=!s.run;
  /* в меню й гаражі нова машина одразу проґазовує */
  if(menu){if(id!==seen){if(seen){wait=.28;pv=-1}seen=id}if(wait>0&&(wait-=dt)<=0)pv=0}else{seen=id;wait=0;pv=-1}
  const on=s.snd&&ctx.state=='running'&&(!menu&&!s.paused||pv>=0);
  if(!on){if(key)E.tick(ctx.currentTime,dt,{on:false,gas:false,gear:1,rpm:.2});return}
  if(key!==id){key=id;E.set(spec(br,en,mask),ctx.currentTime)}
  if(pv>=0){pv+=dt;const q=pv,gas=q>.1&&q<1.05;E.tick(ctx.currentTime,dt,{on:true,gas,gear:1,rpm:gas?.2+.8*Math.pow((q-.1)/.95,.7):q<=.1?.2:.2+.8*Math.exp(-(q-1.05)*2.8)});if(q>2.4)pv=-1;return}
  E.tick(ctx.currentTime,dt,{on:true,rpm:s.rpm,gas:s.gas,gear:s.gear,free:s.free,pop:s.pop,limit:s.limit})}};
})();
