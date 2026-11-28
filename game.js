import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const $=s=>document.querySelector(s), stage=$('#stage');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x78b9d2);scene.fog=new THREE.Fog(0x78b9d2,45,115);
const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,250);camera.position.set(0,10,24);camera.lookAt(0,2,-4);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;stage.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9f5ff,0x31502c,2));const sun=new THREE.DirectionalLight(0xfff1d4,2.5);sun.position.set(-12,25,12);sun.castShadow=true;scene.add(sun);
function material(c){return new THREE.MeshStandardMaterial({color:c,roughness:.8})}
function box(w,h,d,c,x,y,z){let m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
function ballMesh(r,c,x,y,z){let m=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),material(c));m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m}
let grass=new THREE.Mesh(new THREE.CircleGeometry(48,80),material(0x287d43));grass.rotation.x=-Math.PI/2;grass.position.y=-.08;grass.receiveShadow=true;scene.add(grass);
box(5,.12,28,0xbda276,0,.02,-4);
for(let i=0;i<42;i++){let a=i*Math.PI*2/42;let s=box(2.2,3,1.5,i%2?0x244b60:0x315d70,Math.sin(a)*43,1.1,Math.cos(a)*43);s.lookAt(0,0,0)}
let ring=new THREE.Mesh(new THREE.TorusGeometry(38,.13,8,120),material(0xf1f5dc));ring.rotation.x=Math.PI/2;ring.position.y=.18;scene.add(ring);
function stumps(z){[-.35,0,.35].forEach(x=>box(.12,1.8,.12,0xf4ead0,x,.9,z));box(.95,.12,.16,0xf4ead0,0,1.83,z)}
stumps(8);stumps(-16);
ballMesh(.58,0x163b88,0,1.25,10);ballMesh(.38,0xc88b62,0,2.05,10);let bat=box(.18,2.2,.22,0xd8b77a,.85,1.6,9.5);bat.rotation.z=-.35;
ballMesh(.55,0x9b302c,0,1.2,-17);ballMesh(.35,0xb77c58,0,2,-17);
const ball=ballMesh(.22,0xc51f2d,0,1.1,-8);let velocity=new THREE.Vector3(),flying=false,shot='drive';
let runs=0,wickets=0,balls=0,peer=null,phone=null;
function updateHud(){$('#runs').textContent=runs;$('#wickets').textContent=wickets;$('#overs').textContent=`${Math.floor(balls/6)}.${balls%6}`}
function message(t){$('#toast').textContent=t;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),1200)}
function reset(){runs=0;wickets=0;balls=0;flying=false;ball.position.set(0,1.1,-8);velocity.set(0,0,0);updateHud();message('Match reset')}
function bowl(){if(flying)return;ball.position.set((Math.random()-.5)*1.4,1.2,-14);velocity.set((Math.random()-.5)*.035,-.005,.4);flying=true;balls++;updateHud();message('Bowled!')}
function hit(kind){if(!flying){message('Wait for the ball');return}shot=kind;let p=kind==='loft'?1.1:kind==='defend'?.3:.75;velocity.set((Math.random()-.5)*.2*p,kind==='loft'?.2:.07,velocity.z+p*.35);message(kind.toUpperCase()+' shot')}
function action(d){if(!d||!d.type)return;if(d.type==='bowl')bowl();if(d.type==='shot')hit(d.shot||'drive');if(d.type==='run'&&flying){runs++;updateHud();message('Run!')}}
$('#start-match').onclick=reset;addEventListener('keydown',e=>{if(e.code==='KeyB')bowl();if(e.code==='Space')hit('drive');if(e.code==='KeyR')reset()});
function setupPeer(){
 if(!window.Peer){$('#connection').textContent='PeerJS library did not load. Refresh this page and check internet.';return}
 $('#connection').textContent='Connecting to PeerJS server…';
 try{peer=new Peer(undefined,{debug:1});peer.on('open',id=>{$('#room').textContent=id;$('#connection').textContent='Ready. Enter this code on your iPhone.';$('#status').textContent='Waiting for iPhone';});
 peer.on('connection',c=>{phone=c;$('#connection').textContent='Phone found; connecting…';c.on('open',()=>{$('#connection').textContent='iPhone connected ✓';$('#status').textContent='Controller connected';});c.on('data',action);c.on('close',()=>{$('#connection').textContent='Phone disconnected';$('#status').textContent='Waiting for iPhone';});});
 peer.on('error',e=>{$('#connection').textContent='Peer error: '+e.type+' — refresh both pages';});peer.on('disconnected',()=>$('#connection').textContent='Peer server disconnected. Refresh page.');}
 catch(e){$('#connection').textContent='Peer setup failed: '+e.message}
}
setupPeer();
function animate(){requestAnimationFrame(animate);if(flying){ball.position.add(velocity);velocity.y-=.003;if(ball.position.z>8){flying=false;let score=shot==='defend'?0:(Math.abs(ball.position.x)<5?4:6);runs+=score;if(!score)wickets++;updateHud();message(score?score+' runs!':'Dot ball');ball.position.set(0,1.1,-8)}if(ball.position.y<.22){ball.position.y=.22;velocity.y=Math.abs(velocity.y)*.45}}renderer.render(scene,camera)}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
