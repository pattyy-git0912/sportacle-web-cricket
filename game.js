import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const stage=document.querySelector('#stage');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x78b9d2); scene.fog=new THREE.Fog(0x78b9d2,45,115);
const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,250);
camera.position.set(0,10,24); camera.lookAt(0,2,-4);
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; stage.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9f5ff,0x31502c,2));
const sun=new THREE.DirectionalLight(0xfff1d4,2.5); sun.position.set(-12,25,12); sun.castShadow=true; scene.add(sun);
function mat(c,rough=.8){return new THREE.MeshStandardMaterial({color:c,roughness:rough})}
function box(w,h,d,c,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
function sphere(r,c,x,y,z){const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),mat(c));m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m}
const ground=new THREE.Mesh(new THREE.CircleGeometry(48,80),mat(0x287d43));ground.rotation.x=-Math.PI/2;ground.position.y=-.08;ground.receiveShadow=true;scene.add(ground);
const pitch=box(5,.12,28,0xbda276,0,.02,-4);
box(5.5,.04,1.3,0xffffff,0,.1,7.8);box(5.5,.04,1.3,0xffffff,0,.1,-15.8);
for(let i=0;i<42;i++){let a=i*Math.PI*2/42;let x=Math.sin(a)*43,z=Math.cos(a)*43;let seat=box(2.2,3,1.5,i%2?0x244b60:0x315d70,x,1.1,z);seat.lookAt(0,0,0)}
// boundary rope
const ring=new THREE.Mesh(new THREE.TorusGeometry(38,.13,8,120),mat(0xf1f5dc));ring.rotation.x=Math.PI/2;ring.position.y=.18;scene.add(ring);
function stumps(z){for(let x of [-.35,0,.35])box(.12,1.8,.12,0xf4ead0,x,.9,z);box(.95,.12,.16,0xf4ead0,0,1.83,z)}
stumps(8);stumps(-16);
const batter=sphere(.58,0x163b88,0,1.25,10);const batterHead=sphere(.38,0xc88b62,0,2.05,10);
const bat=box(.18,2.2,.22,0xd8b77a,.85,1.6,9.5);bat.rotation.z=-.35;
const bowler=sphere(.55,0x9b302c,0,1.2,-17);sphere(.35,0xb77c58,0,2,-17);
const ball=sphere(.22,0xc51f2d,0,1.1,-8);let ballVel=new THREE.Vector3(0,0,0),inFlight=false;
let runs=0,wickets=0,balls=0,connected=false,peer=null,conn=null,lastSwing=0,shotName='drive';
const $=s=>document.querySelector(s);
function hud(){$('#runs').textContent=runs;$('#wickets').textContent=wickets;$('#overs').textContent=`${Math.floor(balls/6)}.${balls%6}`}
function toast(t){let e=$('#toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),1300)}
function reset(){runs=0;wickets=0;balls=0;inFlight=false;ball.position.set(0,1.1,-8);ballVel.set(0,0,0);hud();toast('Match reset')}
function bowl(){if(inFlight)return;ball.position.set((Math.random()-.5)*1.4,1.2,-14);ballVel.set((Math.random()-.5)*.035,-.005,.38+Math.random()*.12);inFlight=true;balls++;hud();toast('Bowled!')}
function hit(kind='drive'){if(!inFlight){toast('Wait for the ball');return}shotName=kind;let power=kind==='loft'?1.1:kind==='pull'?.85:kind==='defend'?.35:.72;ballVel.set((Math.random()-.5)*.22*power,kind==='loft'?.22:.08,Math.max(.45,ballVel.z+power*.35));toast(kind.toUpperCase()+' shot!')}
function phoneAction(d){if(d.type==='bowl')bowl();if(d.type==='shot')hit(d.shot||'drive');if(d.type==='run'&&inFlight){runs+=1;hud();toast('Run!')}}
$('#start-match').onclick=reset;
window.addEventListener('keydown',e=>{if(e.code==='KeyB')bowl();if(e.code==='Space')hit('drive');if(e.code==='KeyR')reset()});
if(window.Peer){/* no-op: PeerJS is used by controller side */}
import('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js').catch(()=>{});
const peerScript=document.createElement('script');peerScript.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';peerScript.onload=()=>{peer=new Peer();peer.on('open',id=>{$('#room').textContent=id;$('#connection').textContent='Enter this code in controller.html';});peer.on('connection',c=>{conn=c;c.on('open',()=>{connected=true;$('#connection').textContent='iPhone connected ✓';$('#status').textContent='Controller connected';});c.on('data',phoneAction);c.on('close',()=>{connected=false;$('#connection').textContent='Phone disconnected';});});peer.on('error',e=>$('#connection').textContent='Connection issue: '+e.type);};document.head.appendChild(peerScript);
function animate(){requestAnimationFrame(animate);if(inFlight){ball.position.add(ballVel);ballVel.y-=.003;if(ball.position.z>8){inFlight=false;let dist=Math.abs(ball.position.x);let scored=shotName==='defend'?0:dist<5?4:6;runs+=scored;if(scored===0)wickets++;hud();toast(scored?`${scored} runs!`:'Dot ball');ball.position.set(0,1.1,-8)}if(ball.position.y<.22){ball.position.y=.22;ballVel.y=Math.abs(ballVel.y)*.45}}renderer.render(scene,camera)}
animate();addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
