const $=s=>document.querySelector(s);let peer=null,conn=null,lastSwing=0,lastBowl=0,lastOrientation={beta:0,gamma:0};
function status(t){$('#connect-msg').textContent=t}
function send(d){if(conn&&conn.open){conn.send(d);return true}status('Not connected yet. Connect to laptop first.');return false}
$('#connect').addEventListener('click',()=>{
 const id=$('#room-code').value.trim();if(!id){status('Please enter the laptop room code.');return}
 if(!window.Peer){status('PeerJS library did not load. Refresh and check internet.');return}
 $('#phone-state').textContent='Connecting…';status('Contacting PeerJS server…');$('#connect').disabled=true;
 try{peer=new Peer(undefined,{debug:1});
 peer.on('open',()=>{status('Peer ready. Calling laptop…');conn=peer.connect(id,{reliable:true});conn.on('open',()=>{status('CONNECTED to laptop ✓');$('#phone-state').textContent='Connected ✓';$('#connect').disabled=false});conn.on('error',e=>{status('Connection error: '+e.message);$('#connect').disabled=false});conn.on('close',()=>{status('Connection closed. Try Connect again.');$('#phone-state').textContent='Disconnected';$('#connect').disabled=false});});
 peer.on('error',e=>{status('Peer error: '+e.type+' — check code and internet');$('#phone-state').textContent='Connection failed';$('#connect').disabled=false});
 }catch(e){status('Error: '+e.message);$('#connect').disabled=false}
});
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>{let ok=send({type:b.dataset.action,shot:b.dataset.shot});if(ok)$('#sensor-readout').textContent='Command sent: '+b.textContent}));
async function enableMotion(){try{if(typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function'){let p=await DeviceMotionEvent.requestPermission();if(p!=='granted')throw Error('Permission denied')}addEventListener('devicemotion',motion);addEventListener('deviceorientation',e=>{lastOrientation={beta:e.beta||0,gamma:e.gamma||0}});$('#sensor-readout').textContent='Motion enabled. Swing or bowl!'}catch(e){$('#sensor-readout').textContent='Motion unavailable: '+e.message}}
$('#motion-permission').addEventListener('click',enableMotion);
function motion(e){let a=e.accelerationIncludingGravity||{},x=a.x||0,y=a.y||0,z=a.z||0,mag=Math.sqrt(x*x+y*y+z*z),now=Date.now();if(mag>19&&now-lastSwing>1000){lastSwing=now;send({type:'shot',shot:Math.abs(lastOrientation.gamma)>35?'pull':'drive'});$('#sensor-readout').textContent='Bat swing detected'}if(Math.abs(y)>17&&Math.abs(x)>7&&now-lastBowl>1800){lastBowl=now;send({type:'bowl'});$('#sensor-readout').textContent='Bowling action detected'}}
