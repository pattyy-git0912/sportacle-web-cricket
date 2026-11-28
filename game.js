import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $=s=>document.querySelector(s), stage=$('#stage');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x77b7d0);scene.fog=new THREE.Fog(0x77b7d0,65,155);
const camera=new THREE.PerspectiveCamera(52,innerWidth/innerHeight,.1,300);camera.position.set(0,11,27);camera.lookAt(0,2,-4);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;stage.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9f5ff,0x29472c,2.1));
const sun=new THREE.DirectionalLight(0xffefcf,2.3);sun.position.set(-18,30,15);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const fill=new THREE.DirectionalLight(0x9dcfff,.7);fill.position.set(16,12,-12);scene.add(fill);
const M={grass:new THREE.MeshStandardMaterial({color:0x267b3c,roughness:1}),grass2:new THREE.MeshStandardMaterial({color:0x328747,roughness:1}),pitch:new THREE.MeshStandardMaterial({color:0xb69a70}),white:new THREE.MeshStandardMaterial({color:0xf3f0e6}),skin:new THREE.MeshStandardMaterial({color:0xb97955}),blue:new THREE.MeshStandardMaterial({color:0x153e91}),blue2:new THREE.MeshStandardMaterial({color:0x2b62b5}),red:new THREE.MeshStandardMaterial({color:0x9e2928}),red2:new THREE.MeshStandardMaterial({color:0xc13c32}),pad:new THREE.MeshStandardMaterial({color:0xe8e6dc}),dark:new THREE.MeshStandardMaterial({color:0x202a34}),helmet:new THREE.MeshStandardMaterial({color:0x142c4c,metalness:.3,roughness:.35}),bat:new THREE.MeshStandardMaterial({color:0xd5b77c}),ball:new THREE.MeshStandardMaterial({color:0xc51f2b,roughness:.4})};
function add(geo,mat,parent,x=0,y=0,z=0){let o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function box(parent,w,h,d,mat,x,y,z){return add(new THREE.BoxGeometry(w,h,d),mat,parent,x,y,z)}
function sphere(parent,r,mat,x,y,z){return add(new THREE.SphereGeometry(r,20,14),mat,parent,x,y,z)}
function capsule(parent,r,len,mat,x,y,z){let o=add(new THREE.CapsuleGeometry(r,len,5,10),mat,parent,x,y,z);return o}
const field=add(new THREE.CircleGeometry(52,100),M.grass,scene,0,-.12,0);field.rotation.x=-Math.PI/2;
for(let i=0;i<8;i++){let stripe=add(new THREE.RingGeometry(15+i*3,16+i*3,100),i%2?M.grass:M.grass2,scene,0,-.105,0);stripe.rotation.x=-Math.PI/2}
const pitch=box(scene,5,.13,28,M.pitch,0,.02,-4);
for(let z of [8,-16]){box(scene,5.5,.045,.15,M.white,0,.12,z);for(let x of [-.38,0,.38])box(scene,.11,1.75,.11,M.white,x,.95,z);box(scene,.95,.1,.14,M.white,0,1.84,z)}
// boundary rope and stadium seating tiers
let boundary=add(new THREE.TorusGeometry(40,.14,8,140),M.white,scene,0,.16,0);boundary.rotation.x=Math.PI/2;
for(let tier=0;tier<3;tier++){let ring=add(new THREE.TorusGeometry(47+tier*2,1.1,5,140),new THREE.MeshStandardMaterial({color:[0x21495d,0x315c70,0x203d50][tier]}),scene,0,1.4+tier*1.4,0);ring.rotation.x=Math.PI/2}
for(let i=0;i<100;i++){let a=i*Math.PI*2/100;let x=Math.sin(a)*46,z=Math.cos(a)*46;for(let row=0;row<3;row++){let c=[0xd7d9d7,0xeeeeea,0x9db6c0][(i+row)%3];sphere(scene,.19,new THREE.MeshStandardMaterial({color:c}),x,1.1+row*1.35,z)}}
for(let i=0;i<4;i++){let a=i*Math.PI/2+.4,x=Math.sin(a)*54,z=Math.cos(a)*54;let pole=box(scene,.22,18,.22,M.dark,x,9,z);let lamp=box(scene,4,.6,.7,M.white,x,18,z);let light=new THREE.PointLight(0xe8f4ff,1.2,42);light.position.set(x,17,z);scene.add(light)}
// crowd-side scoreboard boards
for(let a of [Math.PI/2,Math.PI*1.5]){let x=Math.sin(a)*43,z=Math.cos(a)*43;let board=box(scene,13,3,.5,new THREE.MeshStandardMaterial({color:0x102d3b,emissive:0x071a22}),x,7,z);board.lookAt(0,7,0)}
// Player rigs: pivot groups with articulated limbs and equipment
function makePlayer(team,x,z,keeper=false){
 const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);
 const shirt=team==='blue'?M.blue:M.red, shirt2=team==='blue'?M.blue2:M.red2;
 const torso=new THREE.Group();torso.position.y=1.55;root.add(torso);
 capsule(torso,.48,.85,shirt,0,.05,0).rotation.z=-.03;
 sphere(torso,.49,shirt2,0,.58,0);
 sphere(root,.35,M.skin,0,2.55,0);
 if(team==='blue'){sphere(root,.39,M.helmet,0,2.78,0);box(root,.5,.08,.45,M.dark,0,2.49,.2);box(root,.72,.07,.08,M.white,0,2.56,.35)}
 else {sphere(root,.4,M.red,0,2.8,0);box(root,.55,.08,.5,M.white,0,2.45,.05)}
 const armPivots=[],legPivots=[];
 for(let side of [-1,1]){
  let arm=new THREE.Group();arm.position.set(side*.49,2.02,0);root.add(arm);armPivots.push(arm);
  capsule(arm,.16,.53,shirt2,0,-.33,0);
  sphere(arm,.17,M.skin,0,-.66,0);
  sphere(arm,.18,M.dark,0,-.76,.03);
  let leg=new THREE.Group();leg.position.set(side*.23,.95,0);root.add(leg);legPivots.push(leg);
  capsule(leg,.22,.65,team==='blue'?M.pad:M.red2,0,-.34,0);
  box(leg,.3,.18,.58,M.dark,0,-.78,.16);
 }
 if(team==='blue'){
  // bat held near front hand
  let batPivot=new THREE.Group();batPivot.position.set(.57,1.5,.16);root.add(batPivot);
  box(batPivot,.14,.42,.14,M.dark,0,-.08,0);
  let blade=box(batPivot,.22,1.25,.13,M.bat,0,-.87,0);blade.rotation.z=-.06;
  box(batPivot,.25,.08,.16,M.white,0,-1.45,0);
  root.userData.batPivot=batPivot;
 } else {
  let ballHand=sphere(root,.13,M.ball,.55,1.7,.02);
  root.userData.ballHand=ballHand;
 }
 root.userData={...root.userData,torso,armPivots,legPivots,team,phase:Math.random()*6};
 return root;
}
const batter=makePlayer('blue',0,10), bowler=makePlayer('red',0,-17);
// Fielding side: wicketkeeper, slips, ring and deep boundary fielders.
const fielderSpots=[[-1.4,12],[-3.2,7],[-5.5,3],[4.8,5],[8,0],[-10,-3],[12,-9],[-17,8],[18,12]];
const fielders=fielderSpots.map(([x,z],i)=>{const f=makePlayer('red',x,z,i===0);f.scale.set(.78,.78,.78);f.rotation.y=Math.PI+(i%3)*.18;return f});
// Umpire: white shirt and dark trousers, standing beside the pitch.
const umpire=makePlayer('red',-4,-3);umpire.scale.set(.82,.82,.82);
umpire.userData.torso.children.forEach(o=>{if(o.material===M.red||o.material===M.red2)o.material=M.white});
umpire.userData.legPivots.forEach(g=>g.children.forEach(o=>{if(o.material===M.red2)o.material=M.dark}));
umpire.children.filter(o=>o.material===M.red).forEach(o=>o.material=M.white);
const ball=sphere(scene,.22,M.ball,0,1.2,-8);let ballVel=new THREE.Vector3(),inFlight=false,shotType='drive',lastAction=0, battingAnim=0,bowlingAnim=0,umpireAnim=0,fieldingAnim=0,deliveryCooldown=0,hasHit=false;
let runs=0,wickets=0,balls=0,innings=1,target=0,mode='batting',choiceLine='middle',choiceLength='good';
function hud(){
 $('#runs').textContent=runs;$('#wickets').textContent=wickets;
 $('#overs').textContent=`${Math.floor(balls/6)}.${balls%6}`;
 const targetEl=$('#target'); if(targetEl) targetEl.textContent=target?target:'—';
 const inningsEl=$('#innings-label'); if(inningsEl) inningsEl.textContent=innings===1?'1st INNINGS':'2nd INNINGS';
 const rateEl=$('#run-rate'); if(rateEl) rateEl.textContent=balls?((runs/(balls/6))||0).toFixed(1):'0.0';
}
function toast(t){let el=$('#toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1500)}
function panel(html){let old=document.querySelector('#game-controls');if(old)old.remove();let p=document.createElement('div');p.id='game-controls';p.className='panel';p.innerHTML=html;document.body.appendChild(p);return p}
function setupPhase(){
 if(innings===1){mode='batting';$('#status').textContent='YOU BAT · COMPUTER BOWLS';panel(`<h2>Batting innings</h2><p>The computer delivers automatically. Time your shot as the ball reaches you.</p><div class="mini-hint">Phone: DRIVE / LOFT / PULL · Motion swing also works</div>`)}
 else {mode='bowling';$('#status').textContent='YOU BOWL · COMPUTER BATS';panel(`<h2>Choose your delivery</h2><p>Select line and length, then tap BOWL on your phone.</p><label>Line</label><div class="choice-row"><button data-line="off">OFF</button><button data-line="middle" class="selected">MIDDLE</button><button data-line="leg">LEG</button></div><label>Length</label><div class="choice-row"><button data-length="yorker">YORKER</button><button data-length="good" class="selected">GOOD</button><button data-length="short">SHORT</button></div><p id="selection-readout">MIDDLE · GOOD</p>`);document.querySelectorAll('[data-line]').forEach(b=>b.onclick=()=>{choiceLine=b.dataset.line;document.querySelectorAll('[data-line]').forEach(x=>x.classList.toggle('selected',x===b));selection()});document.querySelectorAll('[data-length]').forEach(b=>b.onclick=()=>{choiceLength=b.dataset.length;document.querySelectorAll('[data-length]').forEach(x=>x.classList.toggle('selected',x===b));selection()})}
}
function selection(){let el=$('#selection-readout');if(el)el.textContent=choiceLine.toUpperCase()+' · '+choiceLength.toUpperCase()}
function resetMatch(){runs=0;wickets=0;balls=0;innings=1;target=0;inFlight=false;window.__autoBowlAt=0;ball.position.set(0,1.2,-8);hud();setupPhase();toast('Computer bowling first!')}
function bowl(){
 if(inFlight || (innings===1 && deliveryCooldown>0))return;
 bowlingAnim=1;
 hasHit=false;
 if(innings===1){
  let x=(Math.random()-.5)*1.1;ball.position.set(x,1.25,-14);
  let pace=.34+Math.random()*.1;ballVel.set((Math.random()-.5)*.035,-.006,pace);
  toast('Computer bowling!');
 } else {
  let x=choiceLine==='off'?-1.1:choiceLine==='leg'?1.1:0;
  let z=choiceLength==='yorker'?-10:choiceLength==='short'?-17:-14;
  ball.position.set(x,choiceLength==='short'?2.1:1.2,z);
  let pace=choiceLength==='short'?.34:choiceLength==='yorker'?.48:.41;
  ballVel.set(-x*.012,-(choiceLength==='short'?.01:0),pace);
  toast(`${choiceLine.toUpperCase()} ${choiceLength.toUpperCase()} delivery`);
 }
 inFlight=true;balls++;deliveryCooldown=1.1;hud();
}
function hit(kind='drive'){
 if(!inFlight){toast('Wait for the ball');return}
 if(innings!==1){toast('You are bowling now');return}
 shotType=kind;hasHit=true;battingAnim=1;let p=kind==='loft'?1.0:kind==='pull'?.85:kind==='defend'?.28:.72;
 ballVel.set((kind==='pull'?.22:kind==='drive'?.08:0)+(Math.random()-.5)*.12,kind==='loft'?.23:kind==='defend'?.025:.09,Math.max(.3,ballVel.z+p*.28));
 batter.userData.torso.rotation.x=-.48;batter.userData.torso.rotation.z=kind==='pull'?.28:-.18;batter.userData.batPivot.rotation.z=kind==='defend'?-.55:-1.65;batter.userData.batPivot.rotation.x=kind==='loft'?.7:0;batter.userData.armPivots[0].rotation.z=-1.25;batter.userData.armPivots[1].rotation.z=.45;batter.userData.legPivots[0].rotation.x=-.22;batter.userData.legPivots[1].rotation.x=.18;toast(kind.toUpperCase()+'!');
}
function action(d){if(!d)return;if(d.type==='bowl')bowl();if(d.type==='shot')hit(d.shot||'drive');if(d.type==='run'&&inFlight&&innings===1){runs++;hud();toast('RUN!')}}
$('#start-match').onclick=resetMatch;
addEventListener('keydown',e=>{if(e.code==='KeyB')bowl();if(e.code==='Space')hit('drive');if(e.code==='KeyR')resetMatch()});
function setupPeer(){if(!window.Peer){$('#connection').textContent='PeerJS failed to load';return}let peer;function create(){const code=String(Math.floor(1000+Math.random()*9000));peer=new Peer(code,{debug:0});peer.on('open',id=>{$('#room').textContent=id;$('#connection').textContent='Scan QR on phone or enter 4-digit code';$('#status').textContent='Waiting for iPhone';const url=new URL('controller.html',location.href);url.searchParams.set('room',id);const qr=$('#room-qr');if(qr&&window.QRCode){qr.innerHTML='';new QRCode(qr,{text:url.href,width:116,height:116})}});peer.on('connection',c=>{c.on('open',()=>{$('#connection').textContent='iPhone connected ✓';$('#status').textContent='Controller connected'});c.on('data',action);c.on('close',()=>{$('#connection').textContent='Phone disconnected'})});peer.on('error',e=>{if(e.type==='unavailable-id'){peer.destroy();create()}else $('#connection').textContent='Peer error: '+e.type})}try{create()}catch(e){$('#connection').textContent=e.message}}
setupPeer();
let phaseTimer=0, lastFrame=0;
function animate(t){
 requestAnimationFrame(animate);
 const dt=Math.min(.04,(t-lastFrame)/1000||.016);lastFrame=t;
 batter.userData.phase+=dt;bowler.userData.phase+=dt;
 deliveryCooldown=Math.max(0,deliveryCooldown-dt);
 // Natural idle breathing and stance.
 batter.userData.torso.rotation.z=Math.sin(t*.0013)*.018;
 bowler.userData.torso.rotation.z=Math.sin(t*.0011)*.025;
 fielders.forEach((f,i)=>{f.userData.phase+=dt;f.userData.torso.rotation.z=Math.sin(f.userData.phase*1.2+i)*.018});
 // Procedural batting action: backswing, contact, follow-through, recovery.
 if(battingAnim>0){
  battingAnim=Math.max(0,battingAnim-dt*1.65);
  const q=1-battingAnim, swing=Math.sin(Math.min(1,q)*Math.PI);
  batter.userData.batPivot.rotation.z=(shotType==='defend'?.25:-1.55)*swing;
  batter.userData.batPivot.rotation.x=(shotType==='loft'?.8:0)*swing;
  batter.userData.torso.rotation.y=(shotType==='pull'?.42:-.2)*swing;
  batter.userData.armPivots[0].rotation.z=-1.1*swing;
  batter.userData.armPivots[1].rotation.z=.5*swing;
  batter.userData.legPivots[0].rotation.x=-.28*swing;
  batter.userData.legPivots[1].rotation.x=.2*swing;
 } else {
  batter.userData.batPivot.rotation.z+=(0-batter.userData.batPivot.rotation.z)*Math.min(1,dt*7);
  batter.userData.batPivot.rotation.x+=(0-batter.userData.batPivot.rotation.x)*Math.min(1,dt*7);
  batter.userData.torso.rotation.y+=(0-batter.userData.torso.rotation.y)*Math.min(1,dt*7);
  batter.userData.armPivots.forEach(a=>{a.rotation.z+=(0-a.rotation.z)*Math.min(1,dt*7)});
  batter.userData.legPivots.forEach(a=>{a.rotation.x+=(0-a.rotation.x)*Math.min(1,dt*7)});
 }
 // Bowler run-up and delivery action.
 if(bowlingAnim>0){
  bowlingAnim=Math.max(0,bowlingAnim-dt*1.25);
  const q=1-bowlingAnim;
  bowler.position.z=-17+Math.sin(q*Math.PI)*2.2;
  bowler.userData.armPivots[0].rotation.x=-Math.sin(q*Math.PI)*2.2;
  bowler.userData.armPivots[1].rotation.x=Math.sin(q*Math.PI)*.8;
  bowler.userData.legPivots[0].rotation.x=Math.sin(q*Math.PI*2)*.55;
  bowler.userData.legPivots[1].rotation.x=-Math.sin(q*Math.PI*2)*.55;
 } else {
  bowler.position.z+=(-17-bowler.position.z)*Math.min(1,dt*3);
  bowler.userData.armPivots.forEach(a=>{a.rotation.x*=Math.max(0,1-dt*5)});
  bowler.userData.legPivots.forEach(a=>{a.rotation.x*=Math.max(0,1-dt*5)});
 }
 // First innings: automatic computer delivery after each ball settles.
 if(innings===1&&!inFlight&&balls<12&&wickets<3){
  if(!window.__autoBowlAt)window.__autoBowlAt=t+900;
  if(t>=window.__autoBowlAt){bowl();window.__autoBowlAt=t+2600;}
 } else window.__autoBowlAt=0;
 if(inFlight){
  fielders.forEach((f,i)=>{
   const dx=ball.position.x-f.position.x,dz=ball.position.z-f.position.z;
   if(Math.abs(dx)+Math.abs(dz)<24){
    const moving=Math.min(1,dt*2.2);
    f.position.x+=Math.sign(dx)*moving*.55;f.position.z+=Math.sign(dz)*moving*.55;
    f.userData.legPivots[0].rotation.x=Math.sin(t*.012+i)*.42;
    f.userData.legPivots[1].rotation.x=-Math.sin(t*.012+i)*.42;
    f.userData.armPivots[0].rotation.z=-.35;f.userData.armPivots[1].rotation.z=.35;
   }
  });
  ball.position.addScaledVector(ballVel,dt*60);ballVel.y-=.0035*dt*60;
  if(ball.position.z>9){
   inFlight=false;let scored=0;
   if(innings===1){
    scored=!hasHit?0:(shotType==='defend'?0:(Math.abs(ball.position.x)<4?4:6));
    runs+=scored;if(!hasHit){wickets++;toast('BOWLED!')}
    toast(scored?`${scored} RUNS!`:shotType==='defend'?'DOT BALL':'WICKET!');
   } else {
    bowlingAnim=0;battingAnim=1;
    batter.userData.batPivot.rotation.z=-1.25;batter.userData.torso.rotation.y=.25;
    let wicket=Math.random()<({yorker:.28,good:.18,short:.1}[choiceLength]);
    if(wicket){wickets++;umpireAnim=1;}else runs+=Math.random()<.45?1:0;
    toast(wicket?'WICKET!':'Delivery completed');
   }
   hud();ball.position.set(0,1.2,-8);
   if(balls>=12||wickets>=3){
    if(innings===1){target=runs+1;innings=2;balls=0;runs=0;wickets=0;hud();setupPhase();toast('Innings complete. Your turn to bowl.');}
    else {toast(`Match over · Target was ${target}`);$('#status').textContent='MATCH COMPLETE';}
   }
  }
  if(ball.position.y<.22){ball.position.y=.22;ballVel.y=Math.abs(ballVel.y)*.42;ballVel.z*=.92}
 }
 // Umpire wicket signal.
 if(umpireAnim>0){umpireAnim=Math.max(0,umpireAnim-dt);umpire.userData.armPivots[0].rotation.z=-2.3;umpire.userData.armPivots[1].rotation.z=-2.3;}
 else if(!inFlight){umpire.userData.armPivots.forEach(a=>a.rotation.z*=.9)}
 // Camera follows from just behind the batter.
 const desired=new THREE.Vector3(batter.position.x*.25,8.5,25.5);
 camera.position.lerp(desired,.035);camera.lookAt(0,2.1,-5);
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
setupPhase();hud();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
