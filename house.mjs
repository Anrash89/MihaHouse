export let parts=[],misc=[],coll=[],S=1
let rng=()=> (S=S*16807%2147483647)/2147483647
const W='ivory',P='paint',Y='gold',D='deck',H='pine',M='metal',L='leather',G='gray',C='carton',A='ash',T='tile',K='black'
function block(x,y,z,w,h,d,m,c=0){
 if(w<.001||d<.001||h<.001)return
 parts.push([x,y,z,w,h,d,m]);if(c)coll.push([x,y,z,w,h,d])
}
function B(...a){block(...a,1)}
function item(m,x,y,z,w,h,d,shape='soft',a=0,b=0,c=0){misc.push([m,x,y,z,w,h,d,shape,a,b,c])}
function slab(x,z,X,Z,f,m){B((X+x)/2,f-.074,(Z+z)/2,X-x,.148,Z-z,m)}
function wall(axis,k,l,r,f,m,holes=[],height=2.85){
 let box=(a,b,y,h,c=m,t=.14,col=1,off=0)=>{if(b-a<.0001)return;let v=(a+b)/2;block(axis?k+off:v,f+y+h/2,axis?v:k+off,axis?t:b-a,h,axis?b-a:t,c,col)}
 let last=l
 for(let [a,b,type] of [...holes,[r,r,'end']]){
 box(last,a,0,height);last=b
 
 if(type==='end')break
 let win=type==='window'||type==='wide',h=win?2.16:2.13,h0=win?.8:0
 box(a,b,h,height-h);if(win)box(a,b,0,h0)
 let trim=m==H?H:W
 for(let p of [a,b])box(p-.045,p+.045,h0,h-h0+.075,trim,.208,0)
 box(a,b,h,.075,trim,.208,0)
 if(win){
 box(a-.06,b+.06,h0-.04,.065,W,.29,0)
 let u=(a+b)*.5
 for(let p of (type==='wide'?[a+(b-a)*.31,a+(b-a)*.69]:[u]))box(p-.026,p+.026,h0,h-h0,W,.15,0)
 for(let s of [-1,1])for(let t of [h0+.023,h-.023])box(a,b,t,.042,W,.038,0,s*.055)
 item('glass',axis?k:u,f+1.48,axis?u:k,axis?.01:b-a,1.34,axis?b-a:.01,'box')
 }
 }
 let start=l;for(let [a,b,type] of [...holes,[r,r,'door']])if(type==='door'){box(start,a,0,.078,m===H?D:W,.176,0);start=b}
}
function X(...a){wall(0,...a)}function Z(...a){wall(1,...a)}
function ext(a,k,l,r,f,holes,m=P,h=2.85){
 wall(a,k,l,r,f,m,holes,h)
 let n=parts.length
 let at=coll.length
 wall(a,k+Math.sign(k)*.106,l,r,f,'siding',holes,h)
 coll.length=at
 for(let i=parts.length-1;i>=n;i--)if(parts[i][6]!=='siding')parts.splice(i,1)
 else parts[i][a?3:5]=.068
}
function rad(x,f,z,w=1){
 block(x,f+.38,z,w,.44,.105,W);for(let i=0;i<4;i++)block(x,f+.5+i*.021,z+.058,w-.08,.009,.009,M)
}
function drape(x,f,z,w){
 for(let s of [-1,1])for(let i=0;i<9;i++)item('veil',x+s*(w/2-.23+i*.047),f+1.51,z+.036*Math.sin(i*2),.069,1.56,.055,'soft')
 block(x,f+2.32,z,w+.59,.026,.043,M)
}
function crate(x,f,z,w=.56,h=.43,d=.46){
 B(x,f+h/2,z,w,h,d,C);block(x,f+h+.001,z,.068,.004,d,'tape')
 for(let s of [-1,1]){block(x,f+h*.5,z+s*(d/2+.002),.066,h,.005,'tape');block(x,f+.74*h,z+s*(d/2+.007),.112,.024,.009,'ink');block(x-.14,f+h*.35,z+s*(d/2+.007),.14,.074,.009,W)}
}
function shelf(x,f,z,w,h,d,n=4,c=D){
 for(let a of [-1,1])B(x+a*(w/2-.025),f+h/2,z,.05,h,d,c)
 for(let i=0;i<=n;i++)B(x,f+.028+(h-.056)*i/n,z,w,.047,d,c)
}
function jars(x,f,z,n){
 for(let i=0;i<n;i++){let h=.11+rng()*.16,t=x+i*.142;item(['olive','wine','honey','ceramic'][i%4],t,f+h*.5,z,.11,h,.11,'round');item(M,t,f+h,z,.105,.023,.105,'round');item(W,t,f+h*.44,z,.112,h*.31,.112,'round')}
}
function cabinet(x,f,z,w,h,c=W,d=.55,n=3){
 B(x,f+h/2,z,w,h,d,c)
 for(let j=0;j<n;j++)for(let s of [-1,1]){
 let y=f+h*(j+.5)/n;block(x,y,z+s*(d/2+.012),w-.025,h/n-.011,.023,c)
 for(let t of [-1,1])block(x+t*w*.29,y+.038,z+s*(d/2+.045),.122,.019,.027,M)}
 block(x,f+h,z,w+.022,.036,d+.055,c)
}
function chair(x,f,z,s=1){
 for(let a of [-1,1])for(let b of [-1,1])block(x+a*.2,f+.215,z+b*.18,.032,.43,.032,D)
 B(x,f+.445,z,.466,.057,.43,D)
 for(let i=-2;i<=2;i++)block(x+.096*i,f+.67,z+s*.196,.027,.43,.028,D)
 block(x,f+.918,z+s*.196,.47,.064,.043,D)
}
// The back of the house meets the dropping ground at the garage.
slab(-17,-16,17,-8,-1.05,'grass')
slab(-17,4,17,16,-1.05,'grass')
slab(-17,-8,-6,4,-1.05,'grass')
slab(6,-8,17,4,-1.05,'grass')
slab(-6,-8,-5.43,-4,-1.05,"grass");slab(-2.27,-8,6,-4,-1.05,"grass")

slab(-6,-4,6,4,-2.61,'cement')
X(4,-6,6,-2.61,'cement',[],2.46)
X(-4,-6,6,-2.61,'cement',[[-5.37,-2.26,'door']],2.46)
Z(-6,-4,4,-2.61,'cement',[],2.46);Z(6,-4,-3.56,-2.61,'cement',[],2.46);Z(6,-1.14,4,-2.61,'cement',[],2.46)
for(let x of [3.1,4.7]){block(x,-.57,4.09,1.21,.48,.06,W);block(x,-.57,4.13,1.09,.39,.029,'frost')}
slab(-6,-4,-1.6,0,0,'oak')
slab(-1.6,-4,2,0,0,'lino')
slab(2,-4,4,0,0,'lino')
slab(4,-4,6,-3.56,0,'lino');slab(4,-1.14,6,0,0,'lino')
slab(-6,0,-.4,4,0,'oak');slab(-.4,0,6,4,0,'lino')
ext(0,-4,-6,6,0,[[-4.82,-2.79,'window'],[-1.33,-.267,'window'],[2.62,3.66,'window']])
ext(0,4,-6,6,0,[[-4.43,-2.36,'window'],[.33,1.48,'door'],[3.08,4.98,'window']])
ext(1,-6,-4,4,0,[[1.31,3.18,'window']]);ext(1,6,-4,4,0,[[-3.48,-1.21,'door']],Y)
X(0,-6,6,0,P,[[-4.88,-3.73,'door'],[.22,1.39,'door']])
Z(-1.6,-4,0,0,P,[[-2.35,-1.22,'door']]);Z(2,-4,0,0,Y,[[-2.99,-1.79,'door']])
Z(-.4,0,4,0,P,[[1.61,2.77,'door']])
Z(2.16,0,4,0,'peach',[[2.46,3.92,'door']])
X(1.37,2.16,6,0,'peach',[[4.68,5.63,'door']])
Z(4.44,1.37,4,0,'peach',[[2.53,3.92,'door']])
// Side door and the two flights on either side of the partition
for(let i=0;i<6;i++)B(4.145+.294*i,-.175*i-.092,-1.73,.3,.184,1.14,G)
for(let i=0;i<9;i++)B(5.89-.222*i,-1.05-i*.17333-.065,-2.976,.227,.18,1.12,G)
Z(4,-3.56,-2.35,0,Y,[],2.85)
X(-2.356,3.98,5.75,-1.05,W,[],3.9)
for(let z of [-3.56,-1.14])X(z,4,6,-2.61,'cement',[],5.46)
B(6.26,-1.125,-2.34,.62,.15,2.45,'cement')
block(6.66,-.48,-1.19,1.3,1.19,.084,W);block(6.66,.47,-1.19,1.3,.79,.05,'frost')
for(let x of [6.03,7.27])block(x,.48,-1.19,.076,.95,.1,W)
block(6.66,.96,-1.19,1.3,.14,.1,W)
// The turning staircase
for(let i=0;i<8;i++){
 B(2.78,.1875*(i+1)-.064,3.335-i*.185,1.02,.128,.187,G)
 B(3.88,1.5+.1875*(i+1)-.064,2.04+i*.185,1.02,.128,.187,G)
 for(let t of [0,1])block(2.78+t*1.1,.1875*(i+1)+t*1.5, (t?1.95+i*.185:3.425-i*.185),1.02,.009,.022,H)
}
B(3.32,1.426,1.69,2.19,.148,.52,G)
B(3.33,2.23,2.663,.086,4.46,1.43,'peach')
slab(-6,-4,6,1.43,3,'parquet');slab(-6,1.43,2.2,4,3,'parquet');slab(4.44,1.43,6,4,3,'parquet');slab(2.2,3.43,4.44,4,3,'parquet')
slab(-6,-4,-1.61,0,3.013,'lino')
for(let s of [-1,1])ext(1,6*s,-4,4,3,[])
ext(0,-4,-6,6,3,[[-4.67,-2.8,'wide'],[.56,2.49,'window']])
ext(0,4,-6,6,3,[[-4.7,-2.79,'window'],[.42,1.49,'door'],[3.9,5.3,'window']])
Z(-1.6,-4,0,3,P,[[-3.33,-2.23,'door']]);X(0,-6,-1.6,3,P)
Z(-1.6,0,4,3,P,[[1,2.08,'door']])
X(0,2.46,6,3,P,[[3,4,'door']]);Z(2.46,-4,0,3,P,[[-2.23,-1.2,'door']])
Z(2.16,1.41,4,3,'peach',[[2.55,3.92,'door']])
X(1.41,2.16,6,3,'peach')
Z(4.45,1.41,4,3,'peach')
B(0,5.94,0,12.37,.19,8.48,P)
for(let s of [-1,1])item('roof',0,6.84,s*2.15,12.89,.2,4.9,'box',s*.436)
for(let i=0;i<27;i++)block(0,6+i*.068,0,12,.07,8.4-i*.304,'siding')
// Pine porch and balcony
slab(-1.94,4,2.17,6.24,0,'lino')
Z(-1.94,4,6.24,0,H,[[4.23,6.04,'window']])
ext(1,2.17,4,6.24,0,[[4.26,6.02,'wide']],H)
ext(0,6.24,-1.94,2.17,0,[[-1.71,.26,'window'],[.58,1.77,'door']],H)
B(.1,-.563,5.14,4.12,.83,2.24,'cement')
B(.11,2.921,5.12,4.29,.156,2.51,D)
for(let i=0;i<20;i++)block(-1.94+.214*i,3.016,5.19,.2,.043,2.36,D)
function rail(x,y,z,n,dx,dz){
 for(let i=0;i<n;i++)block(x+dx*i,y+.46,z+dz*i,.023,.92,.023,W)
 B(x+dx*(n-1)/2,y+.92,z+dz*(n-1)/2,Math.abs(dx)*(n-1)+.045,.047,Math.abs(dz)*(n-1)+.045,W)
}
rail(-2,3,6.36,26,.169,0);for(let x of [-2,2.22])rail(x,3,4,15,0,.168)
B(1.12,-.539,7.1,1.79,1.065,1.68,D)
rail(.24,0,7.91,12,.155,0);rail(.24,0,6.3,11,0,.16)
for(let i=0;i<6;i++){
 let x=2.18+i*.326,h=-.175*i
 B(x,(h-1.05)/2,7.1,.33,1.05+h,1.66,D);block(x,h,7.1,.344,.028,1.72,D)
 for(let z of [6.3,7.9]){block(x,h+.43,z,.034,.902,.034,W);item(W,x,h+.866,z,.389,.038,.038,'box',0,0,-.492);item(W,x,h+.44,z,.389,.022,.022,'box',0,0,-.492)}
}
for(let z of [6.3,7.9])coll.push([3.06,.07,z,2.07,1.85,.05])
block(1.13,.018,6.68,1.13,.029,.58,K)
block(.79,.014,5.21,1.23,.019,1.78,'runner')
shelf(-1.55,0,5.46,.54,.52,.52,2,H);crate(-1.41,0,4.57)
for(let i=0;i<13;i++)item(i%3?'navy':'olive',-.57-rng()*.44,.2+rng()*.18,4.67+rng(),.66,.37,.45,'soft',rng(),rng(),rng()*.52)
for(let i=0;i<7;i++)item('navy',-.005,.23,4.52+i*.214,.56,.47,.56,'soft',.4*i,.18,.23)
// Yellow hall
for(let [x,z,w,d] of [[.88,1.95,1.05,3.65],[3.25,-2.02,.97,2.78],[.71,-1.92,1.33,2.18]])block(x,.011,z,w,.021,d,'blueRug')
for(let z of [.61,1.43])crate(1.72,0,z)
crate(1.72,.43,.61)
for(let z of [-.61,-1.34,-3.35])crate(2.54,0,z)
cabinet(3.55,0,-.45,.79,.86,D)
for(let i=0;i<5;i++){item(['navy','coat',K,'wine',G][i],-.094,1.23,2.97+i*.17,.32,1.21,.23,'soft',.12,0,.07);item(K,.09,1.47,2.98+i*.17,.18,.58,.14,'soft',0,0,.22)}
// Kitchen
cabinet(-.65,0,-.43,1.38,.86,'butter');cabinet(-.65,1.51,-.29,1.36,.68,'butter',.42,1)
cabinet(1.49,0,-3.46,.78,1.98,W,.74,2)
cabinet(-.02,0,-3.42,1.92,.84,W,.69,1)
shelf(.36,1.22,-3.73,1.22,1.03,.32,3,W)
jars(-1.19,.89,-.53,8);jars(-.78,.89,-3.48,10)
for(let i=0;i<3;i++)jars(-.13,1.28+i*.322,-3.71,7)
chair(-.87,0,-2.62,-1)
for(let i=0;i<2;i++)crate(1.53,0,-.58-i*.55)
drape(-.808,0,-3.76,1.11);rad(-3.74,0,-3.79);drape(-3.74,0,-3.78,1.96)
// Packed dining room
cabinet(-2.72,0,-.41,1.53,2.36,W,.58,1)
shelf(-5.59,0,-.32,.55,2.16,.41,5,D)
for(let [x,z] of [[-2.41,-2.81],[-3.02,-2.92],[-3.05,-2.29],[-4.85,-1.36]]){crate(x,0,z);crate(x,.43,z)}
chair(-3.84,0,-3.17,-1)
B(-5.45,.74,-2.53,.71,.084,1.94,D)
for(let z of [-3.37,-1.67])for(let x of [-5.7,-5.22])block(x,.37,z,.065,.74,.065,D)
// Living room
function sofa(x,z,n,rot){
 let w=.78*n
 function pad(u,h,v,a,b,d,m=L,tilt=0){item(m,x+(rot?v:u),h,z+(rot?-u:v),a,b,d,'soft',tilt,rot?Math.PI/2:0)}
 pad(0,.222,0,w+.32,.31,.89);coll.push([x,.32,z,rot?.93:w+.32,.64,rot?w+.32:.93])
 for(let i=0;i<n;i++){let u=(i-(n-1)/2)*.78;pad(u,.423,-.118,.77,.226,.74);pad(u,.748,.279,.792,.674,.278,L,.18);pad(u,.626,.144,.753,.166,.212,L,.26)
 for(let j=0;j<4;j++)pad(u-.27+j*.175,.83,.135,.014,.078,.024,K,.19)}
 for(let s of [-1,1]){pad(s*(w/2+.095),.436,0,.192,.59,.9,D);pad(s*(w/2+.099),.717,-.01,.231,.158,.931)}
}
sofa(-2.96,3.36,3,false);sofa(-5.34,2,2,true)
for(let z of [.49,.91]){B(-5.47,.495,z,.36,.99,.33,K);for(let h of [.32,.61,.82])item('ink',-5.276,h,z,.209,.029,.209,'round',0,0,1.57)}
drape(-3.46,0,3.77,2.1)
item('roll',-3.54,.103,1.7, .211,2.11,.211,'round',0,.23,1.57)
for(let i=0;i<12;i++)for(let j=0;j<4;j++)block(-1.85+j*.277,.118+i*.236,.41,.275,.232,.67,'stove')
B(-1.44,.444,.41,1.1,.887,.681,'stove')
block(-1.44,.562,.77,.734,.626,.09,K);block(-1.44,.56,.823,.622,.52,.025,'ink')
for(let i=0;i<3;i++)block(-1.44,1.53+i*.06,.401,1.17,.045,.758,'stove')
crate(-.847,0,1.02,.56,.28)
for(let i=0;i<8;i++)item(D,-1.04+rng()*.36,.26,1+rng()*.2,.079,.49,.079,'round',.8,rng(),rng())
cabinet(-3.045,0,.414,1.98,.523,D)
block(-3.045,1.158,.315,1.74,1.014,.071,K)
for(let x of [-3.64,-2.45])block(x,.59,.33,.06,.139,.11,K)
block(-2.227,.739,.513,.11,.4,.22,K)
for(let s of [-1,1])item(W,-2.227+s*.069,.743,.503,.023,.443,.273,'soft',0,0,.067*s)
// Upstairs
rad(-3.74,3,-3.79);drape(-3.74,3,-3.78,1.9)
B(-5.123,3.223,-2.14,1.23,.414,2.13,D)
item(W,-5.123,3.431,-2.14,1.23,.195,2.13)
item('quilt',-5.113,3.529,-2.14,1.314,.135,2.164)
for(let x of [-5.735,-4.491])item('quilt',x,3.42,-2.14,.078,.297,2.151)
coll.push([-5.1,3.505,-2.14,1.3,.16,2.13])
item('roll',-5.1,3.712,-2.925,.261,.788,.262,'round',0,.196,1.57)
for(let i=0;i<8;i++)item([W,'navy','runner'][i%3],-5.15+rng()*.49,3.62+rng()*.054,-1.58+rng()*.27,.54,.11,.265,'soft',.12,.6*i,.04)
cabinet(-3.62,3,-.48,1.53,.843,W)
cabinet(-2.24,3,-.51,1.04,2.09,H,.68,1)
block(-2.24,4.14,-.877,.065,1.94,.014,'tape')
block(-2.22,4.1,-3.913,.912,2.166,.021,'ink');item(W,-2.54,4.075,-3.56,.806,2.156,.064,'box',0,1.08)
cabinet(-.64,3,-.74,1.37,.78,W)
block(-.64,4.319,-.427,1.16,.94,.062,D);block(-.64,4.319,-.385,1.06,.84,.026,'frost')
jars(-1.22,3.83,-.69,6)
for(let i=0;i<6;i++)item(i%2?K:'wine',1.72+rng()*.27,3.2+rng()*.3,-1.49+rng()*.45,.68,.28,.59,'soft',.4,i,.2)
chair(-.89,3,2.89)
for(let x of [-1.12,-.66])for(let i=0;i<13;i++)block(x,3.056+.004*(i-6)**2,2.41+i*.08,.05,.052,.09,W)
cabinet(-3.1,3,.54,1.76,.8,W);drape(-3.77,3,3.72,1.85)
for(let i=0;i<5;i++)crate(-5.38+i*.68,3,2.78)
for(let f of [0,3]){
 let x=f?5.12:3.34,z=f?-3.24:.41
 item(W,x,f+.264,z+.21,.487,.439,.735);item(W,x,f+.563,z,.523,.792,.225);item(G,x,f+.479,z+.268,.34,.044,.435)
 let u=f?3.23:5.09
 item(W,u,f+.811,z+.086,.709,.182,.467);block(u,f+.369,z,.142,.74,.15,W)
 block(u,f+1.491,z-.202,.73,.789,.06,'frost')
 item(M,u,f+.936,z,.048,.22,.043,'round')
}
for(let [x,z,f] of [[-3,2,0],[.73,2,0],[-.26,-2,0],[-3.73,-2,0],[1,1,3],[-3.34,-2,3],[-4,2,3]]){
 item('milk',x,f+2.736,z,.364,.152,.364,'round');item(M,x,f+2.81,z,.38,.058,.38,'round')
}
// downstairs store, workshop, wood sauna and garage
Z(-1.87,-4,4,-2.61,P,[[.42,1.54,'door']],2.46)
X(2,-6,-1.87,-2.61,P,[[-4,-3.02,'door']],2.46)
X(0,-1.87,6,-2.61,Y,[[2.15,3.32,'door']],2.46)
Z(1.47,0,4,-2.61,H,[[1.54,2.64,'door']],2.46)
X(-2.7,-1.87,2.77,-2.61,P,[[.31,1.44,'door']],2.46)
shelf(-3.94,-2.61,1.694,2.43,1.99,.53,4,D)
shelf(4.09,-2.61,3.602,2.92,1.997,.53,4,W)
for(let i=0;i<4;i++){jars(2.84,-2.54+i*.483,3.48,15);jars(-4.83,-2.54+i*.483,1.61,8)}
for(let i=0;i<3;i++)B(-.35,-2.31+i*.322,3.53-i*.46,2,.09,.449,H)
B(-1.19,-2.28,.616,.64,.68,.59,K);item(K,-1.19,-1.22,.616,.22,1.78,.22,'round')
block(2.22,-2.601,-1.02,6.56,.018,.862,'runner')
cabinet(-.3,-2.61,-2.285,2.31,.8,D)
item('ceramic',-3.98,-2.25,-1.19,1.246,.662,4.64);item(G,-3.98,-2.082,-1.19,1.09,.361,4.52);for(let z of [-2.32,-1,.3])block(-3.98,-1.89,z,1.16,.055,.299,H)
coll.push([-3.98,-2.24,-1.19,1.24,.74,4.64])
for(let i=0;i<9;i++)B(-3.86,-1.05-.17333*i-.056,-7.77+i*.419,3.1,.112,.42,'cement')
for(let x of [-5.47,-2.22])B(x,-1.76,-5.98,.14,1.52,4.01,'cement')
// Outdoor objects
item('barrel',6.43,-.548,4.29,.707,1,.71,'round')
for(let y of [-.897,-.386,-.07])item('barrel',6.43,y,4.29,.75,.054,.75,'round')
coll.push([6.43,-.54,4.29,.72,1,.72])
for(let i=0;i<12;i++)item('leaf',2.52+i*.263,-.889,4.47,.572,.463,.65,'plant')
item('wine',10.98,-.84,-4.12,1,.47,4.95);item(H,10.98,-.669,-4.12,.922,.271,4.86)
for(let i=0;i<9;i++)block(-6.48,-.99+i*.138,11.92,6.79,.11,.06,D)
for(let x of [-9.69,-7.68,-5.43,-3.29])block(x,-.354,11.94,.12,1.46,.125,D)
for(let s of [-1,1]){B(s*16.8,0,0,.13,2.2,32,D);B(0,0,s*15.92,33.6,2.2,.13,D)}
for(let s of [-1,1]){
 for(let j=0;j<12;j++)item(W,.304,.44,6.44+j*.123,.014,.85,.014,'box',s*.167)
}
for(let j=0;j<10;j++)item('throw',.25+.13*Math.cos(j*.35),.97-.074*Math.abs(j-4.5),7.54,.103,.182,.615,'soft',.06*j,.025*j,.13)
for(let i=0;i<5;i++)item('throw',.63,.045,7.21+.068*i,.62,.074,.428,'soft',0,i,.09)
for(let i=0;i<8;i++)block(2.084,1.04+i*.019,5.17,.038,.016,1.85,W)
for(let i=0;i<6;i++)block(4.145+.294*i,-.175*i,-1.73,.019,.009,1.132,'honey')
item(D,4.987,1.065,-1.266,2.334,.071,.064,'box',0,0,-.498)
block(-1.43,.18,.81,.61,.174,.075,K)
for(let i=0;i<5;i++)block(-1.43,.121+i*.029,.855,.56,.009,.012,M)
for(let i=0;i<5;i++)item('roll',-3.54,.088,1.7+.022*i,2.11,.042,.09,'soft',0,.23)
for(let i=0;i<8;i++)item('navy',-5.095+rng()*.39,3.744,-1.57+rng()*.24,.536,.069,.203,'soft',rng()*.64,i*1.1,.12)
for(let s of [-1,1])block(6.76,-.38,-1.154,1,.045,.089,H)


for(let x of [-1.813,.285])block(x,1.42,6.34,.067,2.77,.048,W)
for(let j=0;j<3;j++)item('veil',-.74,2.064+j*.055,6.098,2.11,.086,.055)
for(let j=0;j<3;j++)item('veil',-1.812,2.064+j*.055,5.103,.055,.086,1.915)
for(let x of [-.22,.96])block(x,1.661,-3.739,.065,.981,.29,W)
block(.364,1.698,-3.897,1.174,.988,.047,'butter')


for(let i=0;i<23;i++)block(.29+.075*i,-.426,7.947,.07,.85,.042,D)
for(let i=0;i<6;i++)block(2.18+.326*i,-.091-i*.175,7.95,.329,.173,.045,D)
block(0,5.841,-4.21,12.92,.166,.28,W)
block(0,5.841,4.21,12.92,.166,.28,W)
for(let x of [-6.19,6.19])for(let z of [-4.18,4.18])block(x,2.44,z,.095,6.78,.106,M)
for(let x of [-3.28,-2.64])block(x,1.42,.155,.018,1.25,.04,K)
for(let i=0;i<8;i++){let x=-1.05+i*.156;block(x,.61,4.137,.14,.96,.04,H)}

for(let s of [-1,1])block(-3.98+s*.61,-2.047,-1.19,.071,.21,4.56,W)
for(let z of [-3.47,1.08])block(-3.98,-2.041,z,1.19,.23,.068,W)
block(-.63,4.244,-.953,1.141,.968,.054,H)
block(-.63,4.254,-.99,1.074,.89,.035,'frost')
block(3.43,1.24,-3.891,.227,.228,.04,M)


