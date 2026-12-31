import * as T from 'three'
const $=s=>document.getElementById(s),V=T.Vector3,pi=Math.PI,{sin,cos,abs,min,max,hypot}=Math,clamp=T.MathUtils.clamp
let seed=417,rand=()=> (seed=seed*16807%2147483647)/2147483647
const scene=new T.Scene,cam=new T.PerspectiveCamera(68,1,.012,70),r=new T.WebGLRenderer({canvas:$('view'),antialias:true})
scene.add(cam);cam.rotation.order='YXZ'
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setSize(innerWidth,innerHeight,false);r.setPixelRatio(min(devicePixelRatio,1350/innerWidth,1.8))}
onresize=resize;resize()
scene.background=new T.Color(0x20344a);scene.fog=new T.FogExp2(0x26374a,.034)
const hemi=new T.HemisphereLight(0xdbebff,0xa48c80,1.1),moon=new T.DirectionalLight(0xb7dfff,1.05),lamp=new T.SpotLight(0xffecc8,14,9,.68,.78,1.45)
moon.position.set(6,9,3);scene.add(hemi,moon);cam.add(lamp,lamp.target);lamp.target.position.z=-1
function light(x,y,z,color,intensity,d){let l=new T.PointLight(color,intensity,d,1.55);l.position.set(x,y,z);scene.add(l);return l}
let flash=light(0,0,0,0xff6821,0,2)
const mats={},cube=new T.BoxGeometry,round=new T.CylinderGeometry(.5,.5,1,16),ball=new T.SphereGeometry(.5,12,8),batches=new Map,solid=[]
function mat(c){return c.isMaterial?c:mats[c]??=new T.MeshStandardMaterial({color:c})}
function glow(color){return new T.MeshBasicMaterial({color})}
const amber=glow(0xffdf93),cyan=glow(0x69eaff),red=glow(0xff372a)
function mesh(parent,x,y,z,w,h,d,c,geo=cube){
 let m=new T.Mesh(geo,mat(c));parent.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
}
import {parts,coll,misc} from './house.mjs'
import {lm} from './uv.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const texture=(src)=>{let t=new T.TextureLoader().load(src);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const fabric=texture('cloth.webp');const atlas=texture('materials.webp'),lightMap=texture('light.webp'),tree=texture('birch.webp')
lightMap.colorSpace=T.NoColorSpace;lightMap.flipY=false;lightMap.generateMipmaps=false;lightMap.minFilter=T.LinearFilter
const surfaces={
 grass:[6,2.4,0xc0c190],earth:[7,2.5,0xe6dbdb],deck:[0,1.22,0xcca894],pine:[1,1.07,0xf5c496],siding:[2,1.07,0xfcffff],oak:[3,2.32,0xffeee0],parquet:[4,1.43,0xf8d9bf],quilt:[8,.92,0x77ddff],runner:[10,1,0xcea17e],blueRug:[10,1,0xfdfafa],
 throw:[14,1,0xffffff],leather:[11,.44,0x909095],glass:[5,1,0xcdeaff],black:[5,1,0x18181d],stove:[5,1,0xe0c098],paint:[5,1,0xfffdfb],gold:[5,1,0xe5ca75],gray:[5,1,0x777c84],metal:[5,.56,0x838182],ivory:[5,1,0xfffdfa],frost:[5,2,0xaec9df],carton:[5,1,0xc49472],tape:[5,1,0xdeb887],ink:[5,.7,0x100f16],lino:[5,1,0xeee1d5],cement:[5,1,0x82858b],peach:[5,1,0xcf8860],butter:[5,1,0xe5cba1],wine:[5,1,0xa73928],navy:[12,1,0xf7f8ff],olive:[5,1,0x58613a],honey:[5,1,0xd78d2c],ceramic:[5,1,0xeeeae0],coat:[5,1,0x796353],barrel:[5,1,0x1e70bb],veil:[5,1,0xffffff],roof:[0,1,0x413b3b],roll:[13,.5,0xdbd1be],milk:[5,1,0xfff8d3]}
const uniforms={atlas:{value:atlas},ao:{value:lightMap},carpet:{value:texture('458.jpg')},night:{value:0},torch:{value:0},fear:{value:0}}
const material=new T.ShaderMaterial({uniforms,vertexShader:`
attribute vec2 lmUV;
attribute vec4 tint;
varying vec4 col;
varying vec2 tile,lit;
varying vec3 pos,nor,wp;
void main(){
 wp=position;col=tint;tile=uv;lit=lmUV;pos=(modelViewMatrix*vec4(position,1.)).xyz;nor=normalMatrix*normal;
 gl_Position=projectionMatrix*vec4(pos,1.);
}`,fragmentShader:`
uniform sampler2D atlas,ao,carpet;
uniform float night,torch,fear;
varying vec4 col;
varying vec2 tile,lit;
varying vec3 pos,nor,wp;
float hash2(vec2 p){return fract(sin(dot(mod(p,277.),vec2(12.9898,78.233)))*43758.5453);}
float noise2(vec2 p){vec2 b=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash2(b),hash2(b+vec2(1.,0.)),u.x),mix(hash2(b+vec2(0.,1.)),hash2(b+1.),u.x),u.y);}
void main(){
 float id=floor(col.a+.5);
 vec2 p=abs(fract(tile*.5)*2.-1.);
 vec2 coord=(vec2(mod(id,3.),2.-floor(id/3.))+.014+p*.972)/3.;
 vec3 base=texture2D(atlas,coord).rgb;
 if(id>9.)base=texture2D(carpet,vec2(.45+.104*p.x,.046+p.y*.306)).rgb*1.52;
 float l=texture2D(ao,lit).r*1.635;
 vec3 diffuse=col.rgb*base;
 float d=length(pos);
 vec3 dir=-normalize(pos);
 float facing=max(.0,dot(nor,dir));
 float beam=smoothstep(.72,.975,dir.z)*torch*facing/(.51+d*d*.49);
 vec3 irradiance=vec3(1.,.992,1.04)*(l*l+.028)*mix(vec3(1.33),vec3(.225,.285,.44),night);
 irradiance+=beam*vec3(1.,.873,.668);
 irradiance*=mix(vec3(1.),vec3(2.,.19,.12),fear);
 if(id==6.){
 vec2 a=wp.xz;
 float v=noise2(a*.83)*.6+noise2(a*3.1)*.28+noise2(a*12.)*.12;
 float track=abs(a.y-7.85)+max(0.,1.97-a.x)*2.1;
 float amt=1.-smoothstep(1.05,2.4,track+(v-.5)*2.1);
 vec3 dirt=texture2D(atlas,(vec2(1.,0.)+.021+.958*abs(fract(a*.21)*2.-1.))/3.).rgb*1.12;
 diffuse=mix(diffuse,dirt,clamp(amt*.94+smoothstep(.58,.8,v)*.62,0.,1.))*(.62+v*.54);
 }
 if(wp.y<2.1&&(wp.z>4.18||wp.x>6.17||wp.x< -6.17||wp.z< -4.18)){
 vec2 q=wp.xz+wp.y*vec2(.55,-.89);
 float leaves=noise2(q*.64)*.52+noise2(q*3.4)*.24+noise2(q*14.)*.16+noise2(q*35.)*.08;
 irradiance*=mix(vec3(.39,.426,.51),vec3(1.,.992,.93),smoothstep(.39,.555,leaves));
 }
 vec3 result=diffuse*irradiance;
 if(id==3.||id==4.) result+=pow(1.-facing,3.)*vec3(.28,.29,.34)*l*l*(1.-night*.78);
 result=mix(result,mix(vec3(.71,.81,.97),vec3(.04,.06,.12),night),smoothstep(8.,39.,d)*.6);
 gl_FragColor=vec4(result,1.);
 #include <colorspace_fragment>
}`})
let pos=[],normal=[],lmUV=[],uv=[],tint=[],idx=[],fi=0
for(let [x,y,z,w,h,d,m] of parts){
 let P=[x,y,z],D=[w,h,d],[id,size,t]=surfaces[m],color=new T.Color(t)
 for(let k=0;k<3;k++)for(let s of [-1,1]){
 id=surfaces[m][0];color.set(t);if(k===1&&s===-1&&[2.926,5.94,2.921].includes(y)){id=5;color=new T.Color(0xfaf8f5)}
 let a=(k+1)%3,b=(k+2)%3,start=pos.length/3
 let [X,Y,U,V]=lm.slice(fi,fi+4);fi+=4
 for(let [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
 let p=[...P],n=[0,0,0];p[k]+=s*D[k]/2;n[k]=s;p[a]+=(i-.5)*D[a];p[b]+=(j-.5)*D[b]
 pos.push(...p);normal.push(...n);lmUV.push((X+.5+i*(U-1))/2048,(Y+.5+j*(V-1))/2048)
 uv.push((k===0?p[2]:p[0])/size,(k===1?p[2]:p[1])/size)
 tint.push(color.r,color.g,color.b,id)
 }
 for(let e of s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])idx.push(start+e)
 }
}
let house=new T.BufferGeometry
for(let [key,arr,n] of [['position',pos,3],['normal',normal,3],['uv',uv,2],['lmUV',lmUV,2],['tint',tint,4]])house.setAttribute(key,new T.Float32BufferAttribute(arr,n))
house.setIndex(idx);scene.add(new T.Mesh(house,material))
for(let [x,y,z,w,h,d] of coll)solid.push({x,z,a:w/2,b:d/2,lo:y-h/2,hi:y+h/2})
const cushion=new RoundedBoxGeometry(1,1,1,2,.183),flat=new T.PlaneGeometry(),smats={},forest=new T.MeshBasicMaterial({map:tree,alphaTest:.49,side:T.DoubleSide})
function batch(geo,m,x,y,z,w,h,d,a,b,c){
 let key=geo.uuid+m.uuid;if(!batches.has(key))batches.set(key,[geo,m,[]])
 let o=new T.Object3D;o.position.set(x,y,z);o.rotation.set(a,b,c,'YXZ');o.scale.set(w,h,d);o.updateMatrix();batches.get(key)[2].push(o.matrix)
}
for(let [m,x,y,z,w,h,d,kind,a,b,c] of misc){
 if(kind==='plant'){batch(flat,forest,x,y,z,w,h,1,0,0,0);continue}
 let [id,size,t]=surfaces[m],mt=smats[m]??=new T.MeshStandardMaterial({color:t,roughness:m==='leather'?.5:.78,metalness:m==='metal'?.6:0,transparent:m==='veil'||m==='glass',opacity:m==='veil'?.52:m==='glass'?.106:1,depthWrite:m!=='glass'&&m!=='veil'})
 if(id>=11&&!mt.map){let tex=fabric.clone();tex.offset.set(.01+(id-11)%2*.5,.51-Math.floor((id-11)/2)*.5);tex.repeat.set(id===11?.361:.48,id===11?.291:.48);tex.needsUpdate=true;mt.map=tex}
 if((id===8||id===0)&&!mt.map){let tex=atlas.clone();tex.offset.set((id%3+.014)/3,(2-Math.floor(id/3)+.014)/3);tex.repeat.set(.32,.32);tex.needsUpdate=true;mt.map=tex}
 batch(kind==='soft'?cushion:kind==='round'?round:cube,mt,x,y,z,w,h,d,a,b,c)
}
for(let s of [-1,1])for(let i=0;i<26;i++){
 let X=i%2?s*(13.9+rand()*3):rand()*33-16,Z=i%2?rand()*33-16:s*(13.9+rand()*3),h=7+rand()*11
 for(let a of [0,1.571])batch(flat,forest,X,h*.5-1.42,Z,h*.74,h,1,0,a+rand()*.45,0)
}
for(let i=0;i<90;i++){let x=rand()*28-14,z=rand()*28-14;if(Math.abs(x)<11.4&&Math.abs(z)<12)continue
 for(let a of [0,1.57])batch(flat,forest,x,-.71,z,2.45,3.8,1,0,a,0)}
let cream=0xf5eee0,black=0x141519,stone=0x838285,oak=0x996543
let pend=new T.Group()
function auto(parent,x,y,z,k,c){
 let body=new T.Group;parent.add(body);body.position.set(x,y,z);body.scale.setScalar(k)
 const shell=new T.MeshStandardMaterial({color:c,roughness:.26,metalness:.48}),rubber=mat(0x19191b),chrome=mat(0xadb6b9)
 const glass=new T.MeshStandardMaterial({color:0x263344,roughness:.18,metalness:.42})
 function model(x,y,z,w,h,d,m,g=cushion){return mesh(body,x,y,z,w,h,d,m,g)}
 function hull(sections,m){
 let p=[],ind=[]
 for(let [z,w,h,b] of sections){
 let i=p.length/3
 for(let [X,Y] of [[-.94,b],[-1,b+.05],[-1,h*.91+b*.09],[-.91,h],[0,h+.029],[.91,h],[1,h*.91+b*.09],[1,b+.05],[.94,b]])p.push(X*w,Y,z)
 if(i)for(let a=i;a<i+8;a++)ind.push(a-9,a,a+1,a-9,a+1,a-8)
 }
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ind);g.computeVertexNormals();m.side=T.DoubleSide;body.add(new T.Mesh(g,m))
 }
 hull([[-2.15,.74,.66,.29],[-1.92,.91,.76,.22],[-1.22,.943,.839,.21],[-.56,.926,.864,.21],[1.37,.943,.96,.22],[1.98,.89,.933,.25],[2.12,.776,.832,.29]],shell)
 hull([[-.955,.86,.873,.82],[-.204,.739,1.33,.81],[.22,.743,1.398,.83],[.86,.735,1.361,.877],[1.63,.852,.96,.894]],glass)
 model(0,1.382,.358,1.354,.062,1.027,shell)
 model(0,.465,-2.116,1.61,.39,.158,shell);model(0,.544,2.073,1.656,.549,.154,shell)
 for(let s of [-1,1]){
 model(.827*s,1.131,.335,.043,.505,.106,rubber).rotation.z=s*.23
 model(.791*s,1.102,-.564,.058,.081,.922,shell).rotation.x=-.566
 model(.809*s,1.156,1.217,.069,.075,.969,shell).rotation.x=.54
 model(.932*s,.955,-.594,.232,.124,.144,shell)
 model(.634*s,.662,-2.13,.436,.132,.066,chrome)
 model(.59*s,.783,2.149,.536,.123,.039,0xb51b18)
 for(let t of [-1,1]){
 let Z=1.338*t
 model(.943*s,.798,.557+t*.536,.024,.036,.184,chrome)
 model(.898*s,.335,Z,.692,.216,.692,rubber,round).rotation.z=pi/2
 model(1.014*s,.335,Z,.48,.026,.48,0x434752,round).rotation.z=pi/2
 for(let j=0;j<5;j++)model(1.039*s,.335,Z,.033,.024,.416,chrome,cube).rotation.x=pi*j/5
 model(1.059*s,.335,Z,.139,.034,.139,chrome,round).rotation.z=pi/2
 }}
 for(let j=0;j<5;j++)model(0,.437+j*.051,-2.21,.783,.032,.029,rubber)
}
let ao=document.createElement('canvas');ao.width=ao.height=128
let ag=ao.getContext('2d'),gr=ag.createRadialGradient(64,64,0,64,64,64)
gr.addColorStop(0,'rgba(12,5,4,.83)');gr.addColorStop(.52,'rgba(11,6,5,.54)');gr.addColorStop(1,'rgba(8,3,7,0)');ag.fillStyle=gr;ag.fillRect(0,0,128,128)
const sm=new T.MeshBasicMaterial({map:new T.CanvasTexture(ao),transparent:true,depthWrite:false}),plane=new T.PlaneGeometry()
function shade(X,Y,Z,w,d,parent=scene){let o=mesh(parent,X,Y+.003,Z,w,d,1,sm,plane);o.rotation.x=-pi/2}

let sedan=new T.Group;scene.add(sedan);sedan.position.set(6.7,-1.05,12.25);sedan.rotation.y=-1.57;auto(sedan,0,0,0,1,black);shade(0,0,0,3.8,6,sedan);solid.push({x:6.7,z:12.25,a:2.1,b:.94,lo:-1.05,hi:.39})
for(let [x,z,w,d] of [[-2.95,3.28,3.6,1.48],[-5.34,2,1.56,2.52],[-3.54,1.7,2.72,.47],[-.3,5.1,1.12,2],[-1.42,4.7,1.44,.95]])shade(x,0,z,w,d)
let controller=new T.Group;cam.add(controller);mesh(controller,0,0,0,.33,.079,.12,cream,ball);mesh(controller,0,.018,0,.163,.056,.113,black)
for(let s of [-1,1]){mesh(controller,.116*s,-.022,.052,.084,.085,.179,cream,ball);mesh(controller,.054*s,.044,.035,.038,.023,.038,black,round);mesh(controller,.108*s,.033,0,.035,.013,.036,black,round)}

for(let [geo,m,arr] of batches.values()){let o=new T.InstancedMesh(geo,m,arr.length);arr.forEach((v,i)=>o.setMatrixAt(i,v));scene.add(o)}
const tv=document.createElement('canvas');tv.width=512;tv.height=288;const ctx=tv.getContext('2d'),tex=new T.CanvasTexture(tv);tex.colorSpace=T.SRGBColorSpace
mesh(scene,-3.045,1.158,.356,1.695,.956,.01,new T.MeshBasicMaterial({map:tex}))
function screen(t,s){
 let g=ctx.createLinearGradient(0,0,0,200);g.addColorStop(0,'#1c165b');g.addColorStop(1,'#ff7461');ctx.fillStyle=g;ctx.fillRect(0,0,512,288);ctx.fillStyle='#ffcb73';ctx.beginPath();ctx.arc(271,126,60,0,7);ctx.fill()
 for(let i=0;i<34;i++){ctx.fillStyle='#251639';ctx.fillRect(i*16,100+45*sin(i*7),17,190);ctx.fillStyle='#ff9082';for(let j=0;j<6;j++)ctx.fillRect(i*16+3,105+45*sin(i*7)+j*9,8,2)}
 ctx.fillStyle='#191626';ctx.fillRect(0,165,512,123)
 for(let i=0;i<9;i++){let p=((t*2+i)%9)/9;for(let a of [-1,1]){ctx.fillStyle='#ffe0b0';ctx.fillRect(256+a*p*p*164,165+p*p*126,6,16*p)}}
 let x=200+sin(t)*51;ctx.fillStyle='#bf4264';ctx.fillRect(x,213,110,37);ctx.fillRect(x+16,195,78,32);ctx.fillStyle='#351c47';ctx.fillRect(x+20,198,70,14);ctx.fillStyle='#ff9';ctx.fillRect(x+5,219,100,6)
 if(s>1){ctx.fillStyle='#020812';ctx.fillRect(0,0,512,288);ctx.fillStyle='#fff0c1';ctx.font='bold 34px monospace';ctx.fillText(s<3?'GTA VI  /  ВЫХОД':s<5?'СОЛДАТ № 17':'СИГНАЛ ПОТЕРЯН',85,152);ctx.fillStyle='#ffb357';ctx.fillRect(85,182,min(340,(s-1)*85),5)}
 tex.needsUpdate=true
}
const world=new T.Group;scene.add(world)
function group(parent=world){let g=new T.Group;parent.add(g);return g}
let gun=group(cam)
for(let [x,y,z,w,h,d,c] of [[.078,-.084,-.15,.048,.052,.175,0x35402a],[.078,-.06,-.18,.026,.014,.1,black],[.078,-.08,-.25,.024,.024,.09,black],[.078,-.047,-.21,.009,.02,.008,black],[.04,-.126,-.17,.064,.073,.08,0x627343],[.092,-.132,-.104,.06,.081,.08,0x627343]])mesh(gun,x,y,z,w,h,d,c)
let ac,sound=true,motor
function tone(f,d=.14,vol=.09,type='sine',end=f){
 if(!ac||!sound)return;let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start();o.stop(t+d)
}
function audio(){try{ac??=new AudioContext();ac.resume()}catch{}}
let stage=0,paused=true,time=0,x,y,z,yaw,pitch,vy,jumps,age=0,health,objs,foes,platforms,score,wave,delay,cool,cut,car,speed,vx,vz,seq,index,reveal,shadow,hit=0,step=0,keys={},stick=[0,0],pressed=false,notice=0,target,save=0
try{save=clamp(parseInt(localStorage.soldier17R)||0,0,7)}catch{}
const names=['Чужое сохранение','Не шевелись','Золотой запас','Оловянный фронт','Последний заезд','Стук из прихожей','Обратный отсчёт','Рассвет'],goals=['Войди в дом и подойди к PS5','Найди батарейки. Замри на красный свет','Собери 100 монет до самого шкафа','Отбей атаки заводных солдат','Проезжай через светящиеся ворота','Повтори последовательность кнопок','Сними печати и вернись к экрану','Дом и двор открыты для прогулки']
function say(t,d=3){$('msg').textContent=t;notice=d}
function spawn(X,Y,Z,a=0){x=X;y=Y;z=Z;yaw=a;pitch=0;vy=0;jumps=0}
function token(X,Y,Z,c=amber,k=0){
 let o=group();o.position.set(X,Y,Z);o.userData={X,Y,Z,k}
 if(stage===2){mesh(o,0,0,0,.115,.022,.115,c,round).rotation.x=pi/2;mesh(o,0,0,.014,.018,.064,.01,0xbb6612)}
 else{mesh(o,0,0,0,.12,.19,.12,c,round);mesh(o,0,.1,0,.064,.04,.064,black,round);mesh(o,0,0,0,.126,.055,.126,black,round)}
 objs.push(o);return o
}
function enemy(X,Z,boss=false){
 let o=group(),c=boss?0x190f17:0x814537
 for(let [a,b,d,w,h,l,col,g] of [[0,.176,0,.13,.14,.08,c],[0,.292,0,.121,.11,.11,c,ball],[0,.33,0,.162,.083,.15,black,ball],[0,.312,0,.18,.015,.17,black,round],[0,.274,.05,.089,.022,.026,red],[0,.16,.095,.2,.04,.05,black]])mesh(o,a,b,d,w,h,l,col,g)
 for(let s of [-1,1]){mesh(o,s*.034,.06,0,.051,.121,.069,c);mesh(o,s*.083,.19,.02,.042,.125,.054,c)}
 shade(0,.002,0,.39,.33,o);o.position.set(X,0,Z);o.scale.setScalar(boss?2.45:1);o.hp=boss?28:3;o.boss=boss;foes.push(o);return o
}

const route=[[0,9.84],[5,9.84],[8,8.75],[9.6,4],[9.6,-4],[8,-8],[5,-9.6],[0,-9.6],[-5,-9.6],[-8,-8],[-9.6,-4],[-9.6,4],[-8,8],[-5,9.84]]
const pathA=[[.8,3.45],[1,1.18],[.69,-.85],[-.37,-1.86],[-2.08,-1.91],[-3.7,-2.14],[-4.31,-.68],[-4.3,.82],[-2.1,2.45],[-.96,2.18],[.8,2.31],[.92,5.32]]
const pathB=[[1.24,4.55],[.55,2.21],[-.87,2.27],[-3.7,2.46],[-4.23,.32],[-4.05,-1.99],[-2.12,-1.89],[.28,-2.64],[2.91,-2.11],[.71,-.86],[.76,2.37],[-2.97,1.11]]
function init(n){
 pressed=gas=false;
 stage=n;hemi.color.set(0xdbebff);lamp.color.set(0xffecc8);head=true;if(!exploring){save=n;try{localStorage.soldier17R=save}catch{}}
 world.traverse(o=>{if(o.isMesh&&o.material.isMaterial&&!Object.values(mats).includes(o.material)&&![oak,stone,amber,cyan,red,sm].includes(o.material))o.material.dispose()});world.clear();objs=[];foes=[];platforms=[];health=100;time=score=wave=delay=cool=cut=speed=vx=vz=index=hit=step=0;car=shadow=null;reveal=0;seq=[];target=null
 gun.visible=n>0&&n<7&&n!==4;hemi.intensity=n===7?2.4:n===1?.44:1.04;moon.intensity=n===7?1.8:.85;scene.background.set(n===7?0x9ec9e9:0x22334b);scene.fog.color.copy(scene.background)
 $('chapter').textContent=(n===0?'Пролог':n===7?'Эпилог':'0'+n+' / 06')+' · '+names[n];$('goal').textContent=goals[n];$('fire').textContent=['Играть','Свет','Свет','Огонь','Тормоз','Нажать','Свет','Свет'][n];$('jump').textContent=n===4?'Газ':'↑';$('jump').hidden=n===0||n===7
 lamp.visible=true;screen(0,n?6:0)

 if(n===0){spawn(9.7,-1.05,7.36,pi/2);pitch=-.11;say('По деревянным ступеням на веранду. В жёлтой прихожей поверни налево.',7)}
 if(n===1){shadow=enemy(0,0,true);spawn(1,0,5.54);for(let [X,Z] of pathA)token(X,.17,Z,cyan);say('Когда свет станет красным, замри. Они слышат каждый шаг.',6)}
 if(n===2){
 spawn(-2.04,3,-2.89,pi/2)
 let path=[[-2.65,-2.9,0],[-3.34,-2.9,0],[-4.04,-2.9,.26],[-4.93,-2.89,.59],[-5.1,-2.15,.59],[-5.1,-1.42,.59],[-5.1,-.62,.81],[-4.33,-.56,.86],[-3.6,-.52,.87],[-3.13,-.56,.88],[-3,-1.36,1.09],[-3,-2.16,1.27],[-3,-2.96,1.44],[-3.8,-2.96,1.62],[-4.6,-2.96,1.79],[-4.6,-2.15,1.93],[-3.81,-2.15,2.04],[-2.99,-1.98,2.1],[-2.34,-1.42,2.14],[-2.32,-.65,2.14]]
 path.forEach(([X,Z,H],i)=>{if([2,6,7,10,11,12,13,14,15,16,17,18].includes(i)){mesh(world,X,3+H-.026,Z,.67,.05,.64,oak);mesh(world,X,3+H-.021,Z,.68,.017,.65,cyan);platforms.push({x:X,z:Z,a:.34,b:.33,hi:3+H})}
 for(let j=-2;j<=2;j++)token(X+j*.117,3+H+.115,Z+.09*cos(j*2))})
 say('Двойной прыжок — два нажатия ↑. С края кровати видно путь наверх.',6)}
 if(n===3){spawn(-3.87,0,-.87);say('Они тоже были в моём отряде. Держи огонь и уходи от красных глаз.',5)}
 if(n===4){
 spawn(-4,-1.05,9.84,-pi/2);car=group();shade(0,0,0,.89,1.38,car);auto(car,0,0,0,.23,0xe19116)
 route.forEach(([X,Z],i)=>{let o=group(),[a,b]=route[(i+1)%route.length],[c,d]=route[(i+route.length-1)%route.length];o.position.set(X,-1.05,Z);o.rotation.y=Math.atan2(a-c,b-d);for(let s of [-1,1])mesh(o,s*1.35,.55,0,.065,1.1,.065,cyan);mesh(o,0,1.13,0,2.76,.085,.085,amber);objs.push(o)})
 say('Газ справа. Рули стиком. Держи тормоз для заднего хода. Цель — жёлтые ворота.',6)}

 if(n===5){spawn(.8,0,3.51);for(let i=0;i<4;i++){let o=token(-.033+i*.531,.18,2.03,[cyan,amber,red,glow(0x91ff77)][i],i);mesh(o,0,-.13,0,.423,.05,.439,oak)}sequence();say('Повтори номера слева направо. Подойди к кнопке и нажми её.',5)}
 if(n===6){spawn(.94,0,5.81);for(let [X,Z] of pathB)token(X,.19,Z,red);shadow=enemy(-3,1,true);say('Он вышел из экрана. Собери печати по порядку и вернись к приставке.',6)}
 if(n===7){spawn(-3,0,2.36);say('06:00. Наигрался. На полке снова стоят все семнадцать.',7);for(let i=0;i<17;i++){let o=enemy(-3.854+i*.091,.64);o.position.y=.55;o.scale.setScalar(.32)}}
}
function sequence(){seq=Array.from({length:3+wave},()=>Math.floor(rand()*4));index=0;reveal=seq.length*.84+1}
let gas=false,head=true,dead=false
function pause(loss=false){if(exploring)return leave();$('tour').hidden=true;
 paused=true;dead=loss;pressed=gas=false;keys={};stick=[0,0];$('nub').style.transform='none';pointers={};document.exitPointerLock?.();$('menu').hidden=false;$('hud').hidden=$('pauseBtn').hidden=true
 $('tag').textContent=names[stage];$('title').innerHTML=loss?'СВЯЗЬ<br>ПРЕРВАНА':'ПАУЗА';$('sub').textContent=goals[stage]+' · WASD / мышь / пробел / E или клик';$('start').textContent=loss?'Повторить':'Продолжить';$('reset').hidden=loss;$('reset').textContent='Заново главу'
}
let first=true
function run(reset=false){
 audio();if(first||reset||dead)init(first?(reset?0:save):stage);first=paused=dead=false;$('menu').hidden=true;$('hud').hidden=$('pauseBtn').hidden=false
}
if(save){$('start').textContent='Продолжить';$('reset').hidden=false;$('reset').textContent='Новая игра'}
$('start').onclick=()=>run();$('reset').onclick=()=>run(true);$('pauseBtn').onclick=()=>pause()
$('audioBtn').onclick=()=>{sound=!sound;$('audioBtn').textContent=sound?'♫':'×';audio();tone(450)}
$('full').onclick=async()=>{try{if(document.fullscreenElement)return await document.exitFullscreen();await document.documentElement.requestFullscreen();try{await window.screen.orientation.lock('landscape')}catch{}}catch{alert('Для полного экрана открой игру через «На экран Домой» в меню браузера.')}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause()})
function jump(){if(paused||cut)return;if(stage===4){gas=true;return}if(stage>0&&stage<7&&jumps<2){vy=2.62;jumps++;tone(135,.12,.038,'sine',331)}}
const dist=o=>hypot(x-o.position.x,z-o.position.z)
function action(){
 if(paused||cut)return
 pressed=true
 if(stage===0){if(z>.52&&hypot(x+3.04,z-1.08)<1.32&&abs(y)<.15){cut=.01;tone(540)}else say('Подойди к телевизору на первом этаже')}
 else if(stage===5){
 if(reveal>0)return
 let o=objs.reduce((a,b)=>dist(a)<dist(b)?a:b)
 if(dist(o)>.51)return say('Подойди ближе')
 if(o.userData.k===seq[index]){index++;tone(410+o.userData.k*100);say('Верно   '+index+' / '+seq.length,1);if(index===seq.length){if(++wave===6)return next();sequence()}}
 else{tone(95,.65);index=0;reveal=seq.length*.84+1;say('Слушай ещё раз',1)}
 }else if(stage!==3&&stage!==4){head=!head;tone(900,.04,.05)}
}
let pointers={}
onpointerdown=e=>{
 if(paused||e.target.closest('#tools,#inspect'))return
 let id=e.pointerId,v=e.target.closest('button')?.id,kind=v||(e.pointerType==='mouse'?'fire':e.clientX<innerWidth*.39?'move':'look')
 if(e.pointerType==='mouse'&&!v&&!document.pointerLockElement){$('view').requestPointerLock?.();if(stage!==3&&stage!==4)return}
 pointers[id]={kind,x:e.clientX,y:e.clientY};if(kind==='fire')action();if(kind==='jump')jump()
}
function look(a,b){if(paused||cut||stage===4)return;yaw-=a;pitch=clamp(pitch-b,-1.47,1.43)}
onpointermove=e=>{if(document.pointerLockElement)return look(e.movementX*.0026,e.movementY*.0026)
 let p=pointers[e.pointerId];if(!p)return;let a=e.clientX-p.x,b=e.clientY-p.y
 if(p.kind==='move'){let d=max(38,hypot(a,b));stick=[a/d,-b/d];$('nub').style.transform='translate('+stick[0]*37+'px,'+(-stick[1]*37)+'px)'}
 if(p.kind==='look'){look(a*.005,b*.005);p.x=e.clientX;p.y=e.clientY}}
onpointerup=onpointercancel=e=>{let p=pointers[e.pointerId];if(!p)return;if(p.kind==='move'){stick=[0,0];$('nub').style.transform='none'}if(p.kind==='fire')pressed=false;if(p.kind==='jump')gas=false;delete pointers[e.pointerId]}
onkeydown=e=>{if(exploring){if(e.code==='KeyQ')visit(locationId-1);if(e.code==='KeyR')visit(locationId+1);if(e.code==='KeyF')$('reference').hidden=false}if(e.repeat)return;keys[e.code]=1;if(e.code==='Escape'&&!paused)pause();if(e.code==='Space'){e.preventDefault();jump()}if(e.code==='KeyE')action()}
onkeyup=e=>{if(e.code==='KeyF')uncover();keys[e.code]=0;if(e.code==='Space')gas=false;if(e.code==='KeyE')pressed=false}
function axis(a,b){return (keys[a]||0)-(keys[b]||0)}
function hurt(n){health-=n;hit=.45;tone(105,.35,.17,'sawtooth',28);if(health<=0)pause(true)}
function next(){tone(550,.5,.15,'sine',1100);init(stage+1)}
function move(dt,a,b){
 let adult=stage===0||stage===7,h=adult?1.73:.216,R=adult?.18:.064,stepH=adult?.218:.042
 let v=(adult?2.16:stage===6?1.19:stage===3?1.08:stage===2?1.19:.87)*dt/max(1,hypot(a,b))
 if(stage===1&&time%8>5.85&&hypot(a,b)>.1){if(hit<=0)hurt(16);v=0}
 function inside(o,X,Z){return abs(X-o.x)<o.a+R&&abs(Z-o.z)<o.b+R}
 function ok(X,Z){

 if(stage===2&&(X> -1.78||Z>-.24))return false
 if(stage===3&&(X> -1.79||Z>-.23))return false
 if(stage===5&&(X<-.24||Z<.24||X>2||Z>3.74))return false
 if((stage===1||stage===6)&&(Z>6.05||X>3.84||X>2&&Z>0))return false
 for(let o of solid)if(o.hi>y+stepH&&o.lo<y+h-.001&&inside(o,X,Z))return false
 return true}
 let X=x+(cos(yaw)*a-sin(yaw)*b)*v,Z=z-(sin(yaw)*a+cos(yaw)*b)*v
 if(ok(X,z))x=X;if(ok(x,Z))z=Z
 vy-=10*dt;let Y=y+vy*dt,ground=-2.64
 for(let o of solid)if(inside(o,x,z)){
 if(o.hi<=y+stepH)ground=max(ground,o.hi)
 else if(o.lo>=y+h-.001&&Y+h>=o.lo){Y=o.lo-h;vy=0}
 }
 for(let o of platforms)if(inside(o,x,z)&&o.hi<=y+.01)ground=max(ground,o.hi)
 if(Y<=ground&&vy<=0){vy=jumps=0;Y=ground}
 y=Y
 if(hypot(a,b)>.1&&vy===0&&v){step+=dt*(adult?10:17);if(Math.floor(step/pi)!==Math.floor((step-dt*(adult?10:17))/pi))tone(adult?91:204,.08,.046,'triangle',42)}
 cam.position.set(x,y+(adult?1.59:.179)+sin(step)*(adult?.026:.006),z);cam.rotation.set(pitch,yaw,0)
 gun.position.y=.003*sin(step);gun.position.z=max(0,cool)*.14
}
function drive(dt,a,b){
 let f=-sin(yaw),g=-cos(yaw),forward=vx*f+vz*g,side=vx*g-vz*f
 forward+=((gas||b>.12?2.55:0)-(pressed||b<-.12?forward>0?5:1.9:0)-forward*.3-forward*abs(forward)*.088)*dt
 yaw-=a*clamp(forward*1.35,-2.14,2.14)*dt
 f=-sin(yaw);g=-cos(yaw);side=side*Math.exp(-dt*6.8)+a*forward*dt*1.4
 vx=f*forward+g*side;vz=g*forward-f*side
 let X=x+vx*dt,Z=z+vz*dt
 if(solid.some(o=>o.lo<-.77&&o.hi>-.97&&abs(X-o.x)<o.a+.24&&abs(Z-o.z)<o.b+.24)){vx*=-.44;vz*=-.44;tone(68,.18)}else{x=X;z=Z}
 car.position.set(x,-1.04+.004*sin(time*42),z);car.rotation.set(.012*forward,yaw,-a*.022*forward,'YXZ')
 cam.position.set(x-f*1.36,-.28,z-g*1.36);cam.lookAt(x+f*1.15,-.94,z+g*1.15)
 target=objs[score%route.length];objs.forEach(o=>{o.children[2].material=o===target?amber:cyan;o.children[0].material=o.children[1].material=o===target?amber:cyan})
 if(dist(target)<1.48){score++;tone(510,.12);if(score===route.length*12)return next()}
 speed=hypot(vx,vz);if(time>delay){tone(54+speed*27,.15,.021,'sawtooth');delay=time+.074}
 return 'Круг '+(1+Math.floor(score/14))+' / 12　·　'+Math.round(speed*3.6)+' км/ч　·　'+time.toFixed(1)+' с'
}
function battle(dt){
 if(!foes.length&&time>delay){
 wave++;if(wave>12){next();return ''}
 for(let i=0;i<3+Math.floor(wave/2);i++)enemy(-5.54+rand()*3.46,i%2?-3.36:-.48,wave%3===0&&i===0)
 delay=time+4;health=min(100,health+18);say(wave%3?'Волна '+wave:'Командир в комнате!',2)
 }
 let best=.52,aim=null
 for(let o of foes){
 let p=o.position,d=dist(o),a=Math.atan2(x-p.x,z-p.z);o.rotation.y=a
 if(d>.22){let v=dt*(o.boss?.109:.12+wave*.012);p.x+=v*sin(a);p.z+=v*cos(a)}
 else if(hit<=0)hurt(o.boss?18:9)
 p.y=.012*abs(sin(time*11));o.children[6].rotation.x=sin(time*10)*.46;o.children[8].rotation.x=-sin(time*10)*.46
 let delta=abs(Math.atan2(sin(a-yaw),cos(a-yaw)))+.28*abs(pitch)+d*.012
 if(delta<best){best=delta;aim=o}
 }
 if(pressed&&cool<=0){cool=.157;tone(230,.11,.14,'sawtooth',29);flash.position.copy(cam.position);if(aim){aim.hp--;aim.position.x-=sin(aim.rotation.y)*.038;aim.position.z-=cos(aim.rotation.y)*.038;if(!aim.hp){world.remove(aim);foes.splice(foes.indexOf(aim),1);score++;tone(720,.09)}}}
 target=aim||foes.slice().sort((a,b)=>dist(a)-dist(b))[0];$('dot').textContent=aim?'⊕':'＋'
 return 'Волна '+wave+' / 12　·　♥ '+health+'　·　Целей '+foes.length
}
function nav(){
 $('nav').hidden=!target||!!cut
 if(!target||cut)return
 if(stage===1||stage===6){
 let q=target.position
 if(z>4&&q.z<4&&abs(x-.85)>.40)target={position:new V(.85,0,4.42)}
 else if(x<-.4&&q.x>-.4&&z>0&&q.z>0&&abs(z-2.2)>.45)target={position:new V(-.81,0,2.23)}
 else if(z<0&&q.z>0&&x>-.4&&Math.abs(x-.8)>.42)target={position:new V(.76,0,-.52)}
 }
 let p=target.position,angle=yaw-Math.atan2(x-p.x,z-p.z)
 $('arrow').style.transform='rotate('+angle+'rad)';$('meters').textContent=dist(target).toFixed(1)+' м'+(p.y>y+.42?' ↑':p.y<y-.16?' ↓':'')
}
function tick(dt){
 time+=dt;notice-=dt;hit-=dt;cool-=dt;if(notice<=0)say('',0)
 pend.rotation.x=sin(time*3.14)*.3
 controller.visible=!!cut&&stage===0
 controller.position.set(0,-.59+.42*clamp(cut,0,1)-.5*max(0,cut-3.52),-.38)
 controller.rotation.x=.39+.07*sin(cut*5)
 flash.intensity=cool>.092?1.25:0
 $('veil').style.setProperty('--hit',hit>0?'#ab0707':'transparent')
 let a=clamp(stick[0]+axis('KeyD','KeyA'),-1,1),b=clamp(stick[1]+axis('KeyW','KeyS'),-1,1),status=''
 look(axis('ArrowRight','ArrowLeft')*dt*2,axis('ArrowDown','ArrowUp')*dt*1.6)
 lamp.visible=head;lamp.intensity=stage===0||stage===7?8:2.6
 target=null;$('dot').textContent='·'
 if(stage===4)status=drive(dt,a,b)
 else if(!cut)move(dt,a,b)

 let pos=z>6.28?(x>4.18?[4,0,7.11]:x>1.61?[1.21,0,7.12]:[1.16,0,5.45]):z>4?[.87,0,3.24]:x>-.48?(z>2.66||z<1.78?[.75,0,2.23]:[-1.04,0,2.16]):[-3,0,1.12]
 if(stage===0){
 if(time<.1||Math.floor(time*24)!==Math.floor((time-dt)*24))screen(time,cut)
 target={position:new V(...pos)}
 if(cut){
 cut+=dt;cam.position.lerp(new V(-3.045,1.223,1.91-max(0,cut-4)*.726),min(1,dt*4));cam.lookAt(-3.045,1.158,.356)
 say(cut<2?'Опять этот город. Надоело.':cut<4?'«Солдат №17»… Откуда это в библиотеке?':'Игрок 1 подключён.',.2)
 if(cut>5.98)return next()
 }else if(z>.52&&hypot(x+3.04,z-1.08)<1.32)say('Нажми «Играть» или E',.2)
 }else if(stage===3)status=battle(dt)
 else if(stage===5){
 let j=Math.floor((seq.length*.84+1-reveal)/.84),k=reveal>0?seq[j]:-1
 if(reveal>0){reveal-=dt;if(j!==age&&k!=null)tone(410+k*100);age=j}
 objs.forEach((o,i)=>o.position.y=i===k?.39:.18)
 let nearest=objs.reduce((a,b)=>dist(a)<dist(b)?a:b)
 status='Раунд '+(wave+1)+' / 6　·　'+(reveal>0?'Смотри　'+(k!=null?k+1:'…'):'Ввод '+index+' / '+seq.length+'　·　'+(dist(nearest)<.51?'Кнопка '+(nearest.userData.k+1):'Подойди'))
 }else if([1,2,6].includes(stage)){
 if(stage===1){
 let t=time%8;
 if(t>4.6&&time>delay){tone(t>5.85?68:450,.2,.08,'triangle',60);delay=time+.41}
 shadow.visible=t>5.85
 if(shadow.visible){shadow.position.set(x-sin(yaw)*1.13,0,z-cos(yaw)*1.13);shadow.rotation.y=yaw;shadow.scale.setScalar(1.7+.18*sin(time*27))}
 hemi.color.set(t>5.85?0xff1720:0xdbebff);lamp.color.set(t>5.85?0xff1720:0xffecc8)
 status='♥ '+health+'　·　'+score+' / 12　·　'+(t>5.85?'ЗАМРИ':t>4.6?'Стой через 1 с':'Можно идти')
 }else{hemi.color.set(0xdbebff);lamp.color.set(0xffecc8);status=stage===2?'◉ '+score+' / 100':'♥ '+health+'　·　'+score+' / 12'}
 if(stage===6&&shadow&&!cut){
 let p=shadow.position,A=Math.atan2(x-p.x,z-p.z);p.x+=sin(A)*dt*.43;p.z+=cos(A)*dt*.43;shadow.rotation.y=A;p.y=.05+.04*sin(time*6)
 if(dist(shadow)<.44&&hit<=0){hurt(20);p.set(-.7,0,z>0?-3:3)}
 if(time>delay){tone(65,.16,.12);delay=time+clamp(dist(shadow)*.2,.23,1.2)}
 }
 for(let o of [...objs]){
 o.rotation.y+=dt*2.7;o.position.y=o.userData.Y+sin(time*4+o.position.x)*.018
 if(stage===6&&o!==objs[0]){o.visible=false;continue}
 o.visible=true
 if(dist(o)<(stage===2?.235:.33)&&abs(y+.12-o.position.y)<.245){world.remove(o);objs.splice(objs.indexOf(o),1);score++;tone(710+score%5*96,.19,.085,'sine',1400)}
 }
 if(!objs.length){if(stage===6){shadow.visible=false;cut+=dt;cam.position.lerp(new V(-3,1.56,2.27),dt*2);cam.lookAt(-3,1.16,.356);say('Система выключена. Уже утро?',.25);if(cut<3)return}return next()}
 target=stage===2?objs.slice().sort((a,b)=>dist(a)+2*abs(a.position.y-y-.12)-dist(b)-2*abs(b.position.y-y-.12))[0]:objs[0]
 }
 $('stats').textContent=status||'';nav()
}

function lighting(){
 let day=stage===0||stage===7
 uniforms.night.value=day?0:stage===4?.65:1
 uniforms.torch.value=day?(head?.042:0):head?1:0
 uniforms.fear.value=stage===1&&time%8>5.85?.95:0
 lamp.intensity=day?(head?.28:0):1.47
 hemi.intensity=day?1.64:.73;moon.intensity=day?1.34:.52
 scene.background.set(day?0xd4e5f6:0x151f35);scene.fog.color.copy(scene.background)
}
const places=[
 ['Крыльцо',109,8.52,-1.05,7.36,1.51,-.14],
 ['Деревянные ступени',120,2.38,-1.05,10.36,.017,-.114],
 ['Веранда',789,1.29,0,4.608,2.019,-.48],
 ['Гостиная',489,-1.07,0,1.366,1.88,-.293],
 ['Кухня',464,.849,0,-1.021,.18,-.301],
 ['Боковой вход',138,6.273,-1.05,-2.36,1.571,-.294],
 ['Жёлтый коридор',458,3.535,0,-2.3,1.57,-.293],
 ['Спальня',620,-3.35,3,-1.103,.091,-.394],
 ['Второй этаж',641,.714,3,-2.28,3.024,-.305],
 ['Балкон',550,1.021,3.037,4.32,2.886,-.407],
 ['Гараж',24,-3.84,-2.61,-3.747,3.131,-.19]
]
let exploring=false,locationId=0
function visit(i){
 locationId=(i+places.length)%places.length
 let [name,sec,X,Y,Z,a,b]=places[locationId]
 spawn(X,Y,Z,a);pitch=b
 $('reference').src=String(sec).padStart(3,'0')+'.jpg'
 $('place').textContent=name
 $('peek').textContent='Кадр '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
 $('msg').textContent=''
}
function uncover(){ $('reference').hidden=true }
$('peek').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);$('reference').hidden=false}
$('peek').onpointerup=$('peek').onpointercancel=$('peek').onlostpointercapture=uncover
$('left').onclick=()=>visit(locationId-1)
$('right').onclick=()=>visit(locationId+1)
$('tour').onclick=()=>{
 if(exploring){leave();return}
 audio();exploring=true;init(7);world.clear();paused=false
 $('menu').hidden=$('task').hidden=$('fire').hidden=$('jump').hidden=true
 $('inspect').hidden=$('hud').hidden=$('pauseBtn').hidden=false
 $('pauseBtn').textContent='×';$('tour').textContent='В меню'
 visit(0);say('Стрелки меняют место. Удерживай «Кадр» для сравнения с роликом.',5)
}
function leave(){
 uncover();exploring=false;paused=true;first=true;dead=false;keys={};stick=[0,0];pressed=gas=false;pointers={};$('nub').style.transform='none';document.exitPointerLock?.()
 $('inspect').hidden=$('hud').hidden=$('pauseBtn').hidden=true
 $('pauseBtn').textContent='Ⅱ';$('menu').hidden=$('task').hidden=$('fire').hidden=false
 $('start').textContent=save?'Продолжить':'Начать игру';$('reset').hidden=!save;$('reset').textContent='Новая игра';$('tour').hidden=false;$('tour').textContent='Осмотр дома'
 $('title').innerHTML='ДО<br>РАССВЕТА';$('tag').textContent='Солдат № 17　 /　 03:17'
 $('sub').textContent='Слева — движение, справа — обзор. На ПК — WASD и мышь.'
}

let prev=0,slow=0
function loop(ms){requestAnimationFrame(loop);let dt=min(.08,(ms-prev)/1000);prev=ms
 if(paused||innerWidth<innerHeight)return
 while(dt>0&&!paused){let d=min(.018,dt);tick(d);dt-=d}
 if(dt>.045)slow++;else slow=max(0,slow-1);if(slow>48&&r.getPixelRatio()>.86){r.setPixelRatio(max(.85,r.getPixelRatio()*.81));slow=0}lighting();r.render(scene,cam)
}
requestAnimationFrame(loop)
