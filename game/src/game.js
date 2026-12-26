const scene=new THREE.Scene();scene.background=new THREE.Color(0x0a0605);scene.fog=new THREE.Fog(0x0a0605,5,30);
const cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,100);
const ren=new THREE.WebGLRenderer({canvas:document.getElementById('c')});ren.setSize(innerWidth,innerHeight);
scene.add(new THREE.AmbientLight(0x442200,2));
const torch=new THREE.PointLight(0xff7722,3,18);scene.add(torch);
let floor=1,hp=100,gold=0,potions=2,kills=0,won=false;
const player=new THREE.Mesh(new THREE.CapsuleGeometry(.35,.7),new THREE.MeshStandardMaterial({color:0x3366cc}));player.position.y=1;scene.add(player);
const sword=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,1.2),new THREE.MeshStandardMaterial({color:0xdddddd,metalness:.9}));scene.add(sword);
let walls=[],enemies=[],loot=[],stairs=null,heart=null;
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1;if(e.key===' ')attack();if(e.key.toLowerCase()==='e'&&potions>0&&hp<100){potions--;hp=Math.min(100,hp+40)}});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
function box(x,z,w,d,c,h=3){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c}));m.position.set(x,h/2,z);scene.add(m);walls.push(m);return m}
function gen(){
 walls.forEach(w=>scene.remove(w));enemies.forEach(e=>scene.remove(e.m));loot.forEach(l=>scene.remove(l));walls=[];enemies=[];loot=[];
 if(stairs)scene.remove(stairs);if(heart)scene.remove(heart);
 const g=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({color:0x2a1a12}));g.rotation.x=-Math.PI/2;scene.add(g);walls.push(g);
 for(let i=-15;i<=15;i+=3){box(i,-15,3,1,0x4a3428);box(i,15,3,1,0x4a3428);box(-15,i,1,3,0x4a3428);box(15,i,1,3,0x4a3428)}
 for(let i=0;i<14;i++){const x=(Math.random()*24-12)|0,z=(Math.random()*24-12)|0;if(Math.abs(x)>3||Math.abs(z)>3)box(x,z,2,2,0x5a4030)}
 for(let i=0;i<5+floor*3;i++){const m=new THREE.Mesh(new THREE.CapsuleGeometry(.4,.6),new THREE.MeshStandardMaterial({color:floor===3&&i===0?0xff2200:0x882222}));m.position.set(Math.random()*24-12,1,Math.random()*24-12);scene.add(m);enemies.push({m,hp:floor===3&&i===0?120:30+floor*10,boss:floor===3&&i===0})}
 for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.25),new THREE.MeshStandardMaterial({color:0xffcc00,emissive:0x886600}));m.position.set(Math.random()*24-12,.6,Math.random()*24-12);scene.add(m);loot.push(m)}
 if(floor<3){stairs=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.3,8),new THREE.MeshStandardMaterial({color:0x00ccaa,emissive:0x006655}));stairs.position.set(12,.15,12);scene.add(stairs)}
 else{heart=new THREE.Mesh(new THREE.OctahedronGeometry(.8),new THREE.MeshStandardMaterial({color:0xff4400,emissive:0xff2200}));heart.position.set(0,1.5,12);scene.add(heart)}
 player.position.set(0,1,-12);
}
function attack(){enemies.forEach(e=>{if(e.m.position.distanceTo(player.position)<2.2){e.hp-=25;e.m.position.x+=(e.m.position.x-player.position.x)*.3}})}
gen();
const clock=new THREE.Clock();
function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);const t=clock.elapsedTime;
 if(!won&&hp>0){const s=6*dt;if(keys.w)player.position.z-=s;if(keys.s)player.position.z+=s;if(keys.a)player.position.x-=s;if(keys.d)player.position.x+=s;
 player.position.x=Math.max(-14,Math.min(14,player.position.x));player.position.z=Math.max(-14,Math.min(14,player.position.z));}
 sword.position.copy(player.position).add(new THREE.Vector3(.6,0,-.6));sword.rotation.y=t*2;
 torch.position.copy(player.position).add(new THREE.Vector3(0,2,0));torch.intensity=2.6+Math.sin(t*10)*.4;
 enemies=enemies.filter(e=>{if(e.hp<=0){scene.remove(e.m);kills++;gold+=e.boss?200:20;if(Math.random()<.3)potions++;return false}
  const d=e.m.position.distanceTo(player.position);if(d<10&&d>1){e.m.position.x+=(player.position.x-e.m.position.x)/d*dt*2;e.m.position.z+=(player.position.z-e.m.position.z)/d*dt*2}
  if(d<1.2)hp-=dt*12;e.m.position.y=1+Math.sin(t*5+e.m.position.x)*.1;return true});
 loot=loot.filter(l=>{l.rotation.y+=dt*3;if(l.position.distanceTo(player.position)<1){scene.remove(l);gold+=15;return false}return true});
 if(stairs&&player.position.distanceTo(stairs.position)<1.5){floor++;gen()}
 if(heart&&player.position.distanceTo(heart.position)<1.8)won=true;
 document.getElementById('hud').textContent=won?'YOU CLAIMED THE EMBER HEART! Gold '+gold+' Kills '+kills:hp<=0?'YOU DIED on floor '+floor+' — refresh to retry':'Floor '+floor+'/3  HP '+Math.max(0,hp|0)+'  Gold '+gold+'  Potions '+potions+' (E)  Kills '+kills;
 cam.position.set(player.position.x,12,player.position.z+11);cam.lookAt(player.position);
 ren.render(scene,cam)}
loop();