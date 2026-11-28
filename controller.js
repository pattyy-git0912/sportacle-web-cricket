const $=s=>document.querySelector(s);
let peer=null,conn=null,qrScanner=null,lastSwing=0,lastBowl=0,lastOrientation={beta:0,gamma:0};
function status(t){$('#connect-msg').textContent=t}
function send(data){if(conn&&conn.open){conn.send(data);return true}status('Not connected. Connect to the laptop first.');return false}
function cleanup(){try{if(conn)conn.close()}catch(e){}try{if(peer)peer.destroy()}catch(e){}conn=null;peer=null;$('#connect').disabled=false}
$('#connect').addEventListener('click',()=>{
 const id=$('#room-code').value.replace(/\\D/g,'').slice(0,4);$('#room-code').value=id;
 if(id.length!==4){status('Enter all 4 digits of the room code.');return}
 if(!window.Peer){status('PeerJS failed to load. Refresh this page.');return}
 cleanup();$('#connect').disabled=true;$('#phone-state').textContent='Connecting…';status('Connecting to laptop…');
 try{
  peer=new Peer(undefined,{debug:0});
  peer.on('open',()=>{conn=peer.connect(id,{reliable:true});conn.on('open',()=>{status('Connected. Use the controls below.');$('#phone-state').textContent='Connected ✓';$('#connect').disabled=false});
   conn.on('data',d=>{});conn.on('error',e=>{status('Connection error: '+e.message);$('#connect').disabled=false});
   conn.on('close',()=>{status('Connection closed.');$('#phone-state').textContent='Disconnected';$('#connect').disabled=false});
  });
  peer.on('error',e=>{status('Connection error: '+e.type+'. Check the room code and try again.');$('#phone-state').textContent='Not connected';$('#connect').disabled=false});
 }catch(e){status(e.message);$('#connect').disabled=false}
});
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>send({type:b.dataset.action,shot:b.dataset.shot})));
async function enableMotion(){
 try{
  if(typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function'){
   const permission=await DeviceMotionEvent.requestPermission();if(permission!=='granted')throw Error('Motion permission denied');
  }
  addEventListener('devicemotion',motion);
  addEventListener('deviceorientation',e=>lastOrientation={beta:e.beta||0,gamma:e.gamma||0});
  $('#sensor-readout').textContent='Motion sensor enabled';
 }catch(e){$('#sensor-readout').textContent='Motion unavailable: '+e.message}
}
$('#motion-permission').addEventListener('click',enableMotion);
function motion(e){
 const a=e.accelerationIncludingGravity||{},x=a.x||0,y=a.y||0,z=a.z||0,mag=Math.hypot(x,y,z),now=Date.now();
 if(mag>19&&now-lastSwing>950){lastSwing=now;send({type:'shot',shot:Math.abs(lastOrientation.gamma)>35?'pull':'drive'})}
 if(Math.abs(y)>17&&Math.abs(x)>7&&now-lastBowl>1800){lastBowl=now;send({type:'bowl'})}
}
const params=new URLSearchParams(location.search);if(params.get('room'))$('#room-code').value=params.get('room');
$('#scan-qr').addEventListener('click',async()=>{
 const box=$('#qr-reader');box.hidden=false;
 if(!window.Html5Qrcode){status('QR scanner could not load. Enter the code manually.');return}
 if(!window.isSecureContext){status('QR scanning needs HTTPS. Open the GitHub Pages https link.');return}
 try{
  if(!qrScanner)qrScanner=new Html5Qrcode('qr-reader');
  await qrScanner.start({facingMode:'environment'},{fps:10,qrbox:{width:220,height:220}},async text=>{
   let code=text;try{code=new URL(text).searchParams.get('room')||text}catch(e){}
   code=String(code).match(/\\d{4}/)?.[0]||'';
   if(code){$('#room-code').value=code;await qrScanner.stop();box.hidden=true;$('#connect').click()}
  },()=>{});
  status('Point the camera at the QR code on your laptop.');
 }catch(e){status('Camera permission required. Allow camera access or enter the code manually.')}
});
