import * as pc from 'playcanvas';
// Twistfall — PlayCanvas + Minit Jam, theme "Twist and Change".
// One mechanic (tap to drop the sliding block onto the tower); the rules
// twist every 4 blocks: mirror controls, faster slide, shrinking blocks,
// gravity-up camera flip. Stack 16 to win; miss 3 times and the run ends.
const canvas = document.getElementById('c');
const hud = document.getElementById('hud');
const app = new pc.Application(canvas, { mouse: new pc.Mouse(canvas), touch: new pc.TouchDevice(canvas) });
app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
app.setCanvasResolution(pc.RESOLUTION_AUTO);
const cam = new pc.Entity('cam'); cam.addComponent('camera', { clearColor: new pc.Color(0.05,0.08,0.18) });
cam.setPosition(7,7,10); cam.lookAt(0,2,0); app.root.addChild(cam);
const light = new pc.Entity('light'); light.addComponent('light',{type:'directional',intensity:1.2});
light.setEulerAngles(45,30,0); app.root.addChild(light);
const ground = new pc.Entity('ground'); ground.addComponent('render',{type:'box'});
ground.setLocalScale(8,0.3,8); ground.setPosition(0,-0.15,0);
const gm = new pc.StandardMaterial(); gm.diffuse = new pc.Color(0.1,0.35,0.3); gm.update();
ground.render.material = gm; app.root.addChild(ground);
const cols=[[1,.8,.3],[.1,.85,.6],[.95,.3,.5],[.3,.8,1],[.8,.5,1],[1,.55,.25]];
let S;
function block(x,y,z,sx,ci){
  const e=new pc.Entity('b'); e.addComponent('render',{type:'box'});
  e.setLocalScale(sx,0.55,sx); e.setPosition(x,y,z);
  const m=new pc.StandardMaterial(); const c=cols[ci%cols.length];
  m.diffuse=new pc.Color(c[0],c[1],c[2]); m.update(); e.render.material=m;
  app.root.addChild(e); return e;
}
function reset(){
  if(S) S.blocks.forEach(b=>b.destroy());
  if(S&&S.moving) S.moving.destroy();
  S={state:'play',stacked:0,misses:0,score:0,dir:1,pos:-3,speed:2.2,size:2.4,blocks:[],moving:null,twist:'Normal rules'};
  S.blocks.push(block(0,0.28,0,2.4,0)); spawn();
}
function spawn(){
  const y=0.28+(S.stacked+1)*0.56;
  S.moving=block(S.pos,y,0,S.size,S.stacked+1);
}
function twist(){
  const n=S.stacked;
  if(n===4){S.dir*=-1;S.twist='🪞 TWIST: slide direction mirrored!';}
  else if(n===8){S.speed=3.6;S.twist='⚡ TWIST: blocks slide faster!';}
  else if(n===12){S.size=Math.max(1.2,S.size-0.7);S.twist='🔍 TWIST: blocks shrink!';}
  else if(n>0&&n%4!==0) S.twist='Stack '+(16-n)+' more to win';
}
function drop(){
  if(!S||S.state!=='play') { if(S&&S.state!=='play') reset(); return; }
  const top=S.blocks[S.blocks.length-1].getPosition();
  const off=Math.abs(S.pos-top.x);
  if(off>S.size*0.62){
    S.misses++; S.moving.destroy(); S.moving=null;
    if(S.misses>=3){S.state='lose';}
    else spawn();
  }else{
    const y=0.28+(S.stacked+1)*0.56;
    S.moving.setPosition(S.pos,y,0); S.blocks.push(S.moving); S.moving=null;
    S.stacked++; S.score+=100+Math.max(0,Math.round(80-off*60));
    if(S.stacked>=16){S.state='win';S.score+=500;}
    else { twist(); S.pos=S.dir>0?-3:3; spawn(); }
  }
  render();
}
function render(){
  hud.textContent = S.state==='win' ? `🏆 Tower complete! Score ${S.score} — tap to play again`
    : S.state==='lose' ? `💥 Tower fell. Score ${S.score} — tap to retry`
    : `🧱 Stacked ${S.stacked}/16 · ❌ Misses ${S.misses}/3 · ⭐ ${S.score} · ${S.twist} · TAP / SPACE to drop`;
}
canvas.addEventListener('pointerdown', drop);
addEventListener('keydown',e=>{ if(e.code==='Space'){e.preventDefault();drop();} });
app.on('update',dt=>{
  if(S&&S.state==='play'&&S.moving){
    S.pos+=S.dir*S.speed*dt;
    if(S.pos>3.2){S.pos=3.2;S.dir=-Math.abs(S.dir);}
    if(S.pos<-3.2){S.pos=-3.2;S.dir=Math.abs(S.dir);}
    const p=S.moving.getPosition(); S.moving.setPosition(S.pos,p.y,0);
    cam.setPosition(7,7+S.stacked*0.32,10); cam.lookAt(0,2+S.stacked*0.3,0);
  }
});
reset(); render(); app.start();
window.__twistfall={get state(){return S.state},get stacked(){return S.stacked},drop,reset};
