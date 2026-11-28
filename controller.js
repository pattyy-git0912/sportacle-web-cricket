const $=s=>document.querySelector(s);let peer=null,conn=null,lastSwing=0,lastBowl=0,lastOrientation={beta:0,gamma:0};
function status(t){$('#connect-msg').textContent=t}function send(d){if(conn&&conn.open){conn.send(d);return true}status('Not connected yet. Connect to laptop first.');return false}
$('#connect').addEventListener('click',()=>{const id=$('#room-code').value.trim();if(!id){status('Enter the laptop room code.');return}if(!window.Peer){status('PeerJS did not load. Refresh.');return}$('#phone-state').textContent='Connecting…';status('Contacting PeerJS…');$('#connect').disabled=true;try{peer=new Peer(undefined,{debug:1});peer.on('open',()=>{status('Peer ready. Calling laptop…');conn=peer.connect(id,{reliable:true});conn.on('open',()=>{status('CONNECTED to laptop ✓');$('#phone-state').textContent='Connected ✓';$('#connect').disabled=false});conn.on('error',e=>{status('Connection error: '+e.message);$('#connect').disabled=false});conn.on('close',()=>{status('Connection closed.');$('#phone-state').textContent='Disconnected';$('#connect').disabled=false})});peer.on('error',e=>{status('Peer error: '+e.type);$('#phone-state').textContent='Failed';$('#connect').disabled=false})}catch(e){status(e.message);$('#connect').disabled=false}});
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>send({type:b.dataset.action,shot:b.dataset.shot})));
async function enableMotion(){try{if(typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function'){let p=await DeviceMotionEvent.requestPermission();if(p!=='granted')throw Error('Permission denied')}addEventListener('devicemotion',motion);addEventListener('deviceorientation',e=>lastOrientation={beta:e.beta||0,gamma:e.gamma||0});$('#sensor-readout').textContent='Motion enabled'}catch(e){$('#sensor-readout').textContent='Motion unavailable: '+e.message}}
$('#motion-permission').addEventListener('click',enableMotion);
function motion(e){let a=e.accelerationIncludingGravity||{},x=a.x||0,y=a.y||0,z=a.z||0,mag=Math.sqrt(x*x+y*y+z*z),n=Date.now();if(mag>19&&n-lastSwing>950){lastSwing=n;send({type:'shot',shot:Math.abs(lastOrientation.gamma)>35?'pull':'drive'})}if(Math.abs(y)>17&&Math.abs(x)>7&&n-lastBowl>1800){lastBowl=n;send({type:'bowl'})}}

// Read the 4-digit room code from a QR scanned by the phone camera.
const params=new URLSearchParams(location.search);if(params.get('room'))$('#room-code').value=params.get('room');
let qrScanner=null;
$('#scan-qr').addEventListener('click',async()=>{
 const box=$('#qr-reader');box.hidden=false;
 if(!window.Html5Qrcode){status('QR scanner load nahi zala. 4-digit code type kara.');return}
 try{
  if(!qrScanner)qrScanner=new Html5Qrcode('qr-reader');
  await qrScanner.start({facingMode:'environment'},{fps:10,qrbox:{width:220,height:220}},async text=>{
   let code=text;try{code=new URL(text).searchParams.get('room')||text}catch(e){}
   code=String(code).match(/\d{4}/)?.[0]||'';
   if(code){$('#room-code').value=code;await qrScanner.stop();box.hidden=true;$('#connect').click()}
  },()=>{});
  status('Laptop cha QR camera samor dhara.');
 }catch(e){status('Camera permission dya; nahi tar code type kara.')}
});
