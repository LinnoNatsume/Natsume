  function drawGift(game,t){
    g.lineWidth=5;g.lineCap='round';g.lineJoin='round';g.strokeStyle='#51323b';
    function path(c,d){let p=new Path2D(d);g.fillStyle=c;g.fill(p);g.stroke(p)}
    function oval(x,y,w,h,c){g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fillStyle=c;g.fill();g.stroke()}
    if(game){
      path('#393654','M-101 0 Q-84 -68 -46 -43 L44 -43 Q87 -66 99 -7 L113 45 Q100 85 54 32 L-56 32 Q-113 86 -112 38Z');
      g.strokeStyle='#f8dbaf';g.lineWidth=10;g.beginPath();g.moveTo(-70,-8);g.lineTo(-35,-8);g.moveTo(-53,-25);g.lineTo(-53,10);g.stroke();g.lineWidth=2;
      oval(69,-14,10,10,'#ff929f');oval(45,4,9,9,'#74c6be');return
    }
    // Gold-edged porcelain, kept level while the arms turn.
    g.lineWidth=2.9;g.strokeStyle='#745047';
    if(offering!=='☕'){oval(0,0,105,17,'#d7c7ba');oval(0,-5,105,16,'#fff9f2');
    g.strokeStyle='#bf8944';g.lineWidth=2;oval(0,-6,93,12,'#fffefa');}
    g.strokeStyle='#685055';g.lineWidth=2.6;
    if(offering==='☕'){
      path('#fff7eb','M55 -66 C115 -103 115 -30 46 -23 L51 -34 C102 -44 101 -85 55 -54Z');
      oval(0,-10,33,6,'#ede1d1');
      let glaze=g.createLinearGradient(-66,-45,69,-37);
      glaze.addColorStop(0,'#e5d6cc');glaze.addColorStop(.28,'#fffefe');glaze.addColorStop(.67,'#fff8ed');glaze.addColorStop(1,'#ddc5b7');
      path(glaze,'M-66 -75 Q-59 -13 -20 -11 Q-1 -7 20 -11 Q56 -14 66 -75Z');
      oval(0,-75,66,14,'#ffefdf');g.strokeStyle='#b7753d';
      let tea=g.createLinearGradient(0,-84,0,-60);tea.addColorStop(0,'#6e2d1c');tea.addColorStop(1,'#dc7633');
      oval(0,-73,58,10,tea);
      g.lineWidth=1.7;for(let y of [-57,-52,-29]){
        const w=y===-29?47:61;g.beginPath();g.moveTo(-w,y);g.quadraticCurveTo(0,y+21,w,y);g.stroke()
      }
      g.fillStyle='#ba8e51';g.fill(new Path2D('M0 -42L3 -36L9 -34L3 -32L0 -26L-3 -32L-9 -34L-3 -36Z'));
      g.strokeStyle='#fff0bb';g.beginPath();g.moveTo(-45,-72);g.quadraticCurveTo(-36,-68,-8,-68);g.stroke();
      g.strokeStyle='#fff9';g.lineWidth=4;for(let i of [-17,15]){g.beginPath();g.moveTo(i,-94);g.bezierCurveTo(i+18*Math.sin(t*5+i),-115,i-12,-122,i+9*Math.cos(t*5+i),-146);g.stroke()}
    }else{
      path('#edb16e','M-69 -81 L27 -100 L66 -77 L66 -17 L24 -5 L-69 -14Z');
      path('#fff6df','M-69 -58 L23 -50 L66 -61 L66 -41 L24 -29 L-69 -37Z');
      for(let i of [-48,-15,14,43]){g.fillStyle='#e67468';g.beginPath();g.ellipse(i,-43-Math.abs(i)*.09,8,7,0,0,7);g.fill()}
      g.fillStyle='#84432f30';g.fill(new Path2D('M24 -64L66 -77L66 -17L24 -5Z'));
      path('#fff9ed','M-71 -83 L28 -110 L70 -86 L69 -67 Q58 -57 48 -65 Q38 -53 29 -61 Q20 -50 10 -62 Q-1 -54 -14 -65 Q-31 -57 -43 -68 Q-58 -61 -71 -71Z');
      for(let i of [36,2,-32]){
        g.lineWidth=1.8;g.strokeStyle='#c59380';
        oval(i,-90+Math.abs(i-36)*.16,14,9,'#fffdf3')
      }
      g.strokeStyle='#963e3e';path('#e6555c','M-13 -112Q-4 -134 20 -118 Q32 -109 8 -87 Q-17 -93 -13 -112Z');
      g.fillStyle='#fff5bc';for(let [x,y] of [[0,-110],[12,-108],[7,-99]])g.fillRect(x,y,3,4);
      g.strokeStyle='#586039';path('#7c9553','M-5 -115L-14 -127L2 -122L16 -134L15 -120L26 -116L13 -113Z')
    }
  }

  const surface=live2d;let g=surface.getContext('2d');const W=1320,H=2200,base=2070;
  const art=['站姿','坐姿','左鞋袜','右鞋袜'].map(name=>{
    const img=new Image();img.src=IMAGES[name];return img
  });
  const unit=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=unit(x),x*x*(3-2*x)),mix=(a,b,k)=>a+(b-a)*k;
  let seated=0,rest=0,pink=0,lift=0,turn=1,look=0,eyeAt=2.8,epoch=performance.now(),lastT=epoch,gesture={},mouth=0,glance=0;
  const fx=(name,t)=>{let a=gesture[name];return a?unit((t-a[0])/a[1]):1};
  function animate(name,ms=700){gesture[name]=[(performance.now()-epoch)/1000,ms/1000]}
  function blush(ms=2600){animate('pink',ms)}
  function setPose(next,reason){
    pose=next;sitReason=next==='sitting'?reason||'manual':null;
    sitBtn.textContent=sitReason?'站起来':'坐下休息';
    if(!sleeping)statusLine.textContent=sitReason?'坐在椅子上陪你':'在咖啡馆等你'
  }
  function cancelPendingSit(){pendingSit=null;target=null;resetStep()}
  function beginSeat(){
    const p=pendingSit;if(!p)return;cancelPendingSit();faceDir=1;gliding=true;setPose('sitting',p.reason);
    if(!p.silent){sayRandom('sit');blush(1800)}
  }
  function sitDown(reason,silent){
    if(pose==='sitting')return;
    pendingSit={reason,silent};if(seated>0&&!releasedFromSeat){beginSeat();return}walkTo(CHAIR_FRONT.x,CHAIR_FRONT.z)
  }
  function standUp(silent){
    cancelPendingSit();gliding=false;setPose('standing');
    if(!silent)sayRandom('stand')
  }
  let faceDir=1,releasedFromSeat=false,seatRate=0;
  // Footprints live in floor coordinates. Endpoints retain the two offsets
  // of the standing artwork. Intermediate steps pass under the pelvis.
  const ankleX=[-94,122],ankleY=[0,-15];
  const gait={feet:null,sway:0,swing:0,drive:0,hem:0,roll:0,up:0};
  function resetStep(){
    gait.feet=null;gait.sway=gait.swing=gait.drive=gait.hem=gait.roll=gait.up=0;
  }
  function walkTo(x,z){
    // Preserve the current swing and the planted foot. For a new destination
    // shorten a long route to the next neutral stance before redirecting.
    if(target?.n>1&&target.time>0){
      const a=target,i=Math.floor(a.time/a.dur);
      const stop=2*Math.ceil((i+3)/2);
      if(stop<a.n){
        const ratio=(stop-1)/(a.n-1);
        a.dx*=ratio;a.dz*=ratio;a.n=stop;a.steps.length=stop;
        a.x=a.ox+a.dx;a.z=a.oz+a.dz;
        for(let k=stop-2;k<stop;k++){
          const step=a.steps[k];step.hit={x:a.x,z:a.z,offset:ankleX[step.j]};
          if(k===stop-1)step.support=a.steps[k-1].hit
        }
      }
      a.next={x,z};return
    }
    const dx=x-pos.x,dz=z-pos.z,dist=Math.hypot(dx,dz);
    if(dist<.002){pos.x=x;pos.z=z;if(pendingSit&&(pivot||turn<.99)){target={n:1};faceDir=1;return}beginSeat();return}
    if(pendingSit)faceDir=1;else if(Math.abs(dx)>.065)faceDir=Math.sign(dx);
    // Start with the rear shoe. End with both soles in the neutral pose.
    const n=2*Math.max(1,Math.round((dist/.356+1)/2));
    const dur=.315+.141*unit(dist/(n*.36));
    const side=unit(Math.abs(dx)/dist),lead=dx*faceDir<0?1:0;
    const footprint=(v,j,width)=>({x:pos.x+dx*v,z:pos.z+dz*v,offset:ankleX[j]*width});
    const steps=[],feet=[footprint(0,0,1),footprint(0,1,1)];
    for(let i=0;i<n;i++){
      const j=(i+lead)%2,end=i>=n-2;
      const hit=footprint(end?1:(i+1)/(n-1),j,end?1:1-.94*side);
      steps.push({j,start:feet[j],hit,support:feet[1-j]});feet[j]=hit
    }
    target={x,z,ox:pos.x,oz:pos.z,dx,dz,n,steps,time:0,dur,side,lead,dist}
  }
  function move(dt){
    let a=target;resetStep();
    if(standby.release)return;
    advancePivot(dt);
    if(!a||dragging||seated>.001||pivot||faceDir!==turn)return;
    if(a.n===1){beginSeat();return}
    a.time+=dt;
    const u=Math.min(a.n,a.time/a.dur),i=Math.min(a.n-1,Math.floor(u)),f=u-i;
    const {j,start,hit,support}=a.steps[i];
    // Integrate a trapezoidal velocity profile. Velocity is continuous
    // through each foot exchange, with soft starts and stops.
    const run=v=>v<1?v*v*.5:v-.5;
    const k=(u<a.n/2?run(u):a.n-1-run(a.n-u))/(a.n-1);
    pos.x=a.ox+a.dx*k;pos.z=a.oz+a.dz*k;
    const strength=unit(a.dist/.335),phase=(a.lead+u)*Math.PI;
    const env=strength*ease(u/.74)*ease((a.n-u)/.89);
    const footPhase=unit((f-.062)/.838),arc=footPhase===1?0:Math.sin(Math.PI*footPhase);
    const h=strength*arc*arc*(1.04+.16*Math.cos(Math.PI*footPhase));
    const q=ease(footPhase),swing=q===0?start:q===1?hit:{x:mix(start.x,hit.x,q),z:mix(start.z,hit.z,q),offset:mix(start.offset,hit.offset,q),
      up:h,angle:strength*arc*arc*(.075+.37*Math.cos(Math.PI*footPhase))};
    gait.feet=j?[support,swing]:[swing,support];
    gait.drive=env;gait.sway=Math.sin(phase)*env;
    gait.up=env*(28*Math.sin(Math.PI*(f+.025))**2-7);
    gait.swing=-Math.cos(phase-.13)*env;
    gait.hem=Math.sin(phase-.68)*env;
    gait.roll=Math.sin(phase-1.13)*env;
    if(u>=a.n){
      pos.x=a.x;pos.z=a.z;target=null;resetStep();
      if(a.next)walkTo(a.next.x,a.next.z);else if(pendingSit)beginSeat()
    }
  }
  // Eyelids follow the individual eye contours in HD coordinates.
  function face(close,red,open){
    g.save();

    function lid(x,y,w,h,side){
      if(close<.012)return;
      g.save();g.translate(x,y);g.scale(w/60,h/46);
      if(side)g.transform(1,-.18,-.31,1,0,7);
      const a=close*19,b=close*14+6,c=-14+close*54;
      let skin=g.createLinearGradient(0,-8,0,43);skin.addColorStop(0,'#f2d3ba');skin.addColorStop(.36,'#ffebd6');skin.addColorStop(1,'#ffefdb');
      g.beginPath();g.moveTo(-1,-1);g.quadraticCurveTo(31,-19,62,5);
      g.lineTo(60,b);g.quadraticCurveTo(30,c,0,a);g.closePath();g.fillStyle=skin;g.fill();
      g.save();g.globalAlpha=ease((close-.44)/.48);
      g.beginPath();g.moveTo(0,1);g.lineTo(59,6);g.bezierCurveTo(50,62,6,52,0,1);g.fill();g.restore();
      g.beginPath();g.moveTo(0,a);g.quadraticCurveTo(30,c,59,b);
      g.lineWidth=3.6;g.strokeStyle='#4b2924';g.lineCap='round';g.stroke();
      g.beginPath();g.moveTo(6,a+3);g.lineTo(-1,a-3);g.lineWidth=2.1;g.stroke();g.restore()
    }
    lid(472,333,60,46,false);lid(585,349,42,40,true);
    if(red>.01)for(let [x,y,w] of [[492,395,37],[599,402,18]]){
      g.save();g.translate(x,y);g.scale(w,13);let grad=g.createRadialGradient(0,0,0,0,0,1);
      grad.addColorStop(0,'rgba(255,104,122,'+.52*red+')');grad.addColorStop(1,'rgba(255,124,135,0)');
      g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
    }
    if(open>.06){
      g.fillStyle='#7c3936';g.beginPath();g.ellipse(548,429+open*3,9,2+open*7,-.06,0,7);g.fill();
      g.fillStyle='#ee9891';g.beginPath();g.ellipse(548,430+open*6,6,open*3,0,0,7);g.fill()
    }
    g.restore()
  }

  // A single articulated figure. All distances are in the standing artwork's
  // native pixels, measured from the sole plane. Seat contact is projected
  // from the actual cushion so the feet never need to follow the pelvis.
  const keyEase=(a,b,t)=>ease((t-a)/(b-a));
  const limbLeft=new Path2D('M322 844 Q316 800 362 799 Q396 796 405 841 L435 931 Q469 1014 454 1025 L462 1053 Q498 1093 490 1154 L484 1158 L483 1198 Q478 1220 454 1202 L420 1148 L408 1075 L396 1048 L386 1043 Q342 940 322 844Z');
  const limbRight=new Path2D('M649 825 Q650 787 676 783 Q708 782 709 850 L755 994 L752 1024 L758 1056 Q774 1112 766 1159 L756 1189 L737 1126 L724 1065 L717 1036 L681 941 L647 874Z');
  const chestMask=new Path2D('M200 85H794V808L708 834Q691 863 649 848L648 869 Q563 892 443 872 L407 862 Q364 879 321 848 L192 840Z');
  const ruffle=new Path2D('M198 1487 L253 1508 Q274 1530 349 1538 L356 1522 Q383 1568 410 1562 L463 1562 Q502 1546 534 1557 L674 1563 Q698 1544 708 1551 L709 1541 Q736 1560 768 1540 L820 1506 L913 1595 V1811 H92 V1548Z');
  function clipped(mask){
    g.save();g.clip(mask);g.drawImage(art[0],0,0);g.restore()
  }
  function joints(t,s,k,leanX,bob,nod,breath){
    const cushion=room?.project(CHAIR_SEAT.x,.63*room.petScale(),CHAIR_SEAT.z);
    const ux=1874/s.h;
    const seatX=cushion?Math.max(-367,Math.min(-218,(cushion.x-s.x)*ux)):-290;
    const seatY=cushion?Math.max(-740,Math.min(-614,(cushion.y-s.y)*ux)):-676;
    // Sit back only after flexing the knees. On rising, rock over the feet
    // before breaking contact. This trajectory is reversible at every point.
    const load=keyEase(.08,.81,k),sink=keyEase(.105,.835,k);
    const brace=keyEase(0,.44,k)*(1-keyEase(.50,1,k));
    const settle=keyEase(.79,.89,k)*(1-keyEase(.89,1,k));
    const pitch=.213*brace+.019*load+.011*settle;
    const pelvisX=(seatX+28)*load+19*brace+gait.sway*14+idle.hip;
    const hipY=mix(-944,seatY-58,sink)+settle*7;
    const waistY=hipY-191+bob*(.48+.46*gait.drive)+nod*.07;
    const waistX=pelvisX+Math.sin(pitch)*162+leanX*.18;
    // Project a bent leg: the shin angles forward during load, then returns
    // nearly vertical as the thigh rests on the cushion.
    const shinAngle=.209*brace+.071*load;
    const kneeX=55+Math.sin(shinAngle)*439;
    const kneeY=-99-439*Math.cos(shinAngle)-78*load;
    const torsoScale=1-.025*load+(breath*(7.5-5.6*load)-bob*(.52-.46*gait.drive)-nod*.32)/744;
    const shear=leanX*.82/744;
    const angle=pitch+gait.drive*.039-gait.sway*.017+nod*.0012+leanX*.00026;
    function local(x,y){
      let u=x-510+(869-y)*shear,v=(y-869)*torsoScale;
      return [waistX+u*Math.cos(angle)-v*Math.sin(angle),waistY+u*Math.sin(angle)+v*Math.cos(angle)]
    }
    return {seatX,seatY,load,sink,brace,settle,waistX,waistY,kneeX,kneeY,local,torsoScale,angle,shear}
  }
  function garment(J,t){
    let {load:k,brace:b,waistX:x,waistY:y,kneeX:kx,kneeY:ky,seatX:sx,seatY:sy}=J;
    const billow=Math.sin(seated*Math.PI*2)*13;
    const hx=idle.hip*.41+idle.smooth*8+gait.hem*25-18*gait.drive+b*26-19*k+billow,hy=-515+42*k-6*b-gait.up*.58,fw=1-.211*k-.064*b+.045*gait.drive,fh=1-.12*k;
    const tilt=gait.roll*.055-.023*idle.smooth+.00037*idle.hip;
    const P=(a,c)=>[hx+a*fw,hy+c*fh+a*fw*tilt],L=P(-307,1),R=P(310,22),D=P(-143,82),M=P(81,94);
    const top=J.local(509,857),A=J.local(405,856),B=J.local(647,853);
    const U=idle.hip*.72+mix(-206,sx-157,k)+b*6+gait.sway*16,V=mix(-846,sy-55,k);
    const C=idle.hip*.72+mix(239,kx+116,k)+50*b+gait.sway*13+gait.drive*23,F=mix(-825,ky-58,k)-21*b;
    const drape=new Path2D();
    drape.moveTo(...A);
    drape.bezierCurveTo(A[0]-56,A[1]+58,U+6,V-117,U,V);
    drape.bezierCurveTo(U-10,V+87,mix(-263,sx-126,k)+hx*.52,mix(-664,sy-3,k),mix(-285,sx-72,k)+hx*.78,mix(-602,sy+8,k));
    drape.bezierCurveTo(mix(-297,sx+5,k)+hx*.89,mix(-552,sy+48,k),L[0]+29*k,L[1]-52,...L);
    drape.bezierCurveTo(L[0]+69,L[1]+21,D[0]-32,D[1]+9,...D);
    drape.quadraticCurveTo(hx,hy+126,...M);
    drape.quadraticCurveTo(R[0]-35,hy+82,...R);
    drape.bezierCurveTo(R[0]-7,R[1]-72,C+17,F+98,C,F);
    drape.bezierCurveTo(C-16,F-100,B[0]+47+b*80,B[1]+91+k*19,...B);
    drape.quadraticCurveTo(top[0],top[1]-39,...A);drape.closePath();
    g.save();
    g.lineWidth=2.6;g.lineJoin='round';g.strokeStyle='#3f3740';g.stroke(drape);
    g.clip(drape);
    let grad=g.createLinearGradient(0,y,0,hy+62);
    grad.addColorStop(0,'#ddd8d6');grad.addColorStop(.105,'#fbfaf8');grad.addColorStop(.48,'#fafcfc');grad.addColorStop(1,'#e3e1e2');
    g.fillStyle=grad;g.fillRect(-760,y-80,1520,1030);
    const paint=(color,draw,stroke)=>{
      g.beginPath();draw();g.fillStyle=color;g.fill();
      if(stroke){g.lineWidth=1.55;g.strokeStyle=stroke;g.stroke()}
    };
    const mx=mix(-117,kx-15,k)+b*48,my=mix(-751,ky-98,k);
    paint('#cbc9ca',()=>{
      g.moveTo(-750,y-20);g.lineTo(A[0]+45,y-30);
      g.bezierCurveTo(U+18,V-68,U+23,V+5,U+43,V+24);
      g.quadraticCurveTo(U+67,V+65,mix(-207,sx+130,k),mix(-603,sy+29,k));
      g.lineTo(...P(-189,104));g.lineTo(-750,hy+98)
    });
    paint('#e4e2e2',()=>{
      g.moveTo(A[0]+12,A[1]);g.bezierCurveTo(U+19,V+1,U+46,V+74,...P(-218,47));
      g.lineTo(...P(-148,74));g.quadraticCurveTo(mx-54,my-10,A[0]+38,A[1])
    },'#948887');

    // Pleats open into a fan across the lap, then fall vertically below
    // the rounded knee. The two halves share a tangent at the fold.
    for(let i=0;i<6;i++){
      const a=[-74,-38,6,46,92,116][i],v=[-198,-115,-50,67,127,201][i];
      const E=P(v,89),X=x+a,Y=y-6,spread=[-151,-85,-20,44,98,134][i];
      const Mx=mix((X+hx+v)*.51,kx+spread,k)+b*(30+i*4),My=mix(-870,ky-48+Math.abs(i-3)*12,k);
      const wide=[29,48,38,26,26,38][i]*(1-.19*k);
      const slope=(E[0]-X)*.12*(1-k),sag=[8,-16,13,-22,10,-10][i];
      const start=X-5+24*k;
      paint(i===0?'#c6c3c3':i%2?'#e6e5e5':'#dcdcdc',()=>{
        g.moveTo(X-5,Y);
        g.bezierCurveTo(start-14+32*k,Y+81+sag,Mx-slope,My-87,Mx,My);
        g.bezierCurveTo(Mx+slope,My+75,E[0]+sag,E[1]-94,...E);
        g.lineTo(E[0]+wide,E[1]+7);
        g.bezierCurveTo(E[0]+sag+wide*.25,E[1]-103,Mx+slope+22,My+58,Mx+14,My);
        g.bezierCurveTo(Mx+6-slope,My-88,start+22+38*k,Y+46,X-5,Y)
      });
      if(i===0||i===3||i===5){
        g.beginPath();g.moveTo(X-5,Y);g.bezierCurveTo(start+17+35*k,Y+59,Mx+6-slope,My-62,Mx+11,My);
        g.bezierCurveTo(Mx+16+slope,My+62,E[0]+sag+3,E[1]-98,E[0]+8,E[1]);
        g.strokeStyle='#aba5a6';g.lineWidth=1.4;g.stroke()
      }
      g.globalAlpha=k*.77;
      paint('#fdfcfb',()=>{
        g.moveTo(X,Y+20);
        g.bezierCurveTo(X+75,Y+150,Mx-45,My-106,Mx-14,My-46);
        g.quadraticCurveTo((X+Mx)*.5,My-78,X,Y+20)
      });
      g.globalAlpha=1;
    }
    // Compression folds fan from the lap towards the knee.
    g.globalAlpha=keyEase(.24,.94,k);
    paint('#d5d1d1',()=>{
      g.moveTo(sx-121,sy-121);g.quadraticCurveTo(sx-82,sy-185,kx-67,ky-90);
      g.bezierCurveTo(sx+70,sy-115,sx-52,sy-117,sx-121,sy-121)
    });
    paint('#fdfdfb',()=>{
      g.moveTo(sx-118,sy-113);g.quadraticCurveTo(sx-23,sy-145,kx+40,ky-70);
      g.bezierCurveTo(kx-74,ky-89,sx+20,sy+5,sx-70,sy-15);
      g.quadraticCurveTo(sx-142,sy-46,sx-118,sy-113)
    });
    paint('#c3bfc0',()=>{
      g.moveTo(kx-100,ky-89);g.quadraticCurveTo(sx+103,sy+8,sx+16,sy+39);
      g.lineTo(sx-56,sy+52);g.quadraticCurveTo(sx+72,sy-4,kx-100,ky-89)
    },'#a19798');
    paint('#eeeded',()=>{
      g.moveTo(kx-96,ky-87);g.quadraticCurveTo(kx-149,ky-55,...P(-223,105));
      g.lineTo(...P(-276,52));g.quadraticCurveTo(sx+161,sy+10,kx-96,ky-87)
    });
    g.restore();
    g.save();g.translate(hx,hy);g.transform(fw,fw*tilt,0,fh,0,0);g.translate(-510,-1489);clipped(ruffle);g.restore()
  }

  // Draw floor occlusion in the very same transform as each sole. The two
  // heel heights and toe curves are traced from the native shoe layers.
  const solePads=[
    new Path2D('M-53 -44 Q-39 -11 -2 -2 Q23 6 48 -4 Q60 -10 60 -21 L36 -30Z'),
    new Path2D('M-35 -41 Q-24 -7 6 -2 Q35 5 71 0 Q85 -4 91 -16 L71 -32Z M-73 -52 L-72 -39 Q-53 -28 -34 -42 L-40 -53Z')
  ];
  function contactPatch(j,x,y,size,h){
    if(lift>.98)return;
    g.save();g.globalCompositeOperation='destination-over';
    g.translate(x,y);g.scale(size,size);
    const weight=1-ease(h/.48);
    g.globalAlpha=(1-lift)*weight*.87;g.fillStyle='#23111a';g.fill(solePads[j]);
    function pool(cx,cy,w,r,angle,opacity){
      g.save();g.translate(cx,cy);g.rotate(angle);g.scale(w,r);
      const shade=g.createRadialGradient(0,0,0,0,0,1);
      shade.addColorStop(0,'#180c14');shade.addColorStop(.44,'#23101dc9');shade.addColorStop(1,'#29101a00');
      g.globalAlpha=opacity*(1-lift);g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore()
    }
    pool(j?35:13,-6,j?74:64,15,.038,.95*weight);
    pool(j?-54:-29,j?-39:-23,39,13,.11,.87*weight);
    pool(-8,j?-21:-16,(j?119:98)+37*h,35+11*h,.19,.68-.52*unit(h));
    g.restore()
  }

  // A change of heading has two load transfers. The old back foot opens
  // first. The other foot cannot leave the ground until the new one lands.
  let pivot=null;
  const pivotSpan=.92;
  function advancePivot(dt){
    if(seated>.001||dragging||(!pivot&&motionBusy((performance.now()-epoch)*.001)))return;
    if(!pivot&&faceDir!==turn)pivot={from:turn,u:0};
    if(!pivot)return;
    pivot.u=unit(pivot.u+dt/pivotSpan);
    if(pivot.u>=1){turn=-pivot.from;pivot=null}
  }
  function pivotPose(p){
    const u=p.u,sign=p.from;
    const first=unit((u-.095)/.345),second=unit((u-.526)/.347);
    const lift=t=>t===0||t===1?0:Math.sin(Math.PI*t)**2;
    const weight=sign*(ease(u/.22)-2*keyEase(.29,.63,u)+keyEase(.78,1,u));
    return {u,sign,first,second,weight,
      shift:weight*37, dip:12*lift(unit(u/.52))+10*lift(unit((u-.47)/.53))-7*lift(first)-8*lift(second),
      h:[lift(first),lift(second)],q:[ease(first),ease(second)]}
  }

  // Paired landmarks along the depth contours of the HD artwork.
  // Each row runs from the near contour, through the facial or garment
  // centre, to the far contour. Interpolate the geometry before sampling.
  const yawBands=[
    [0, 310,363,402,435,465,498,536,578,615,650,695],
    [151,310,372,401,439,475,506,539,583,613,648,692],
    [219,307,381,403,445,487,539,575,602,634,657,700],
    [288,304,374,409,455,485,562,592,616,643,667,710],
    [334,298,358,416,472,504,562,601,626,643,669,723],
    [375,295,353,417,472,503,568,598,621,634,655,701],
    [412,300,374,427,471,518,555,582,606,619,643,700],
    [433,303,381,435,478,535,548,560,602,618,641,693],
    [475,300,383,443,492,523,541,555,580,614,639,694],
    [506,275,314,371,434,487,517,548,575,609,640,702],
    [545,265,314,371,436,478,520,561,581,638,648,724],
    [615,265,324,391,443,486,548,595,622,648,676,738],
    [720,260,327,400,447,489,559,612,646,666,685,753],
    [817,246,322,402,431,489,532,589,648,659,702,762],
    [867,235,340,404,436,478,521,574,625,648,692,780],
    [920,223,354,384,416,461,515,563,617,650,692,816],
    [1040,213,311,350,399,457,511,572,626,681,742,829],
    [1125,178,291,341,395,457,511,572,636,690,755,849],
    [1203,168,273,334,390,458,511,577,643,705,769,855],
    [1270,143,270,330,387,463,510,583,645,718,762,871],
    [1490,92,197,318,354,457,508,585,662,719,819,910],
    [1600,65,147,294,355,445,498,596,658,704,878,955],
    [1710,65,152,270,354,447,505,598,667,752,869,955],
    [1830,65,151,270,354,447,505,598,667,752,869,955]
  ];

  // A scanline rasteriser for the turn only. RGB is weighted by coverage
  // so the silhouette stays clean on a transparent canvas.
  function turnStrip(out,row,x0,x1,src,w,ia,ib,da,db,wa,wb){
    let l=Math.max(0,Math.ceil(x0-.5)),r=Math.min(w,Math.ceil(x1-.5));
    if(r<=l)return;
    const inv=1/(x1-x0),offset=(l+.5-x0)*inv;
    let a=ia+da*offset,b=ib+db*offset,m=wa+(wb-wa)*offset;
    da*=inv;db*=inv;const dm=(wb-wa)*inv;
    for(let i=l;i<r;i++,a+=da,b+=db,m+=dm){
      const left=(a|0)*4,right=(b|0)*4,o=4*(row+i);
      const la=src[left+3]*(1-m),ra=src[right+3]*m,opacity=la+ra;
      if(opacity<1)continue;
      const blend=ra/opacity;
      out[o]=src[left]+(src[right]-src[left])*blend;
      out[o+1]=src[left+1]+(src[right+1]-src[left+1])*blend;
      out[o+2]=src[left+2]+(src[right+2]-src[left+2])*blend;
      out[o+3]=opacity<210?255*ease(opacity/232):Math.min(255,opacity*1.09)
    }
  }
  function turnBuffer(w,h){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    return {canvas,ctx,pixels:ctx.createImageData(w,h)}
  }
  let turnSource,turnResult;
  function pivotBody(P){
    const {u,sign,shift,dip}=P,w=450,h=915;
    const source=turnSource.ctx.getImageData(0,0,w,h).data;
    const dst=turnResult.pixels.data;dst.fill(0);
    const pins=new Float64Array(11),tx=new Float64Array(11),weight=new Float64Array(11);
    const head=keyEase(.005,.65,u),shoulder=keyEase(.105,.758,u);
    const hip=keyEase(.18,.838,u),hem=keyEase(.255,.974,u);
    let band=0;
    for(let row=0;row<h;row++){
      const y=row*2+1;
      while(y>yawBands[band+1][0])band++;
      const A=yawBands[band],B=yawBands[band+1],t=(y-A[0])/(B[0]-A[0]);
      const stage=mix(mix(head,shoulder,keyEase(398,544,y)),mix(hip,hem,keyEase(1010,1690,y)),keyEase(587,991,y));
      const yaw=sign*(1-2*stage),open=1-yaw*yaw;
      const level=keyEase(885,1650,y);
      const sway=shift*(1-.65*level)+sign*level*31*Math.sin((u-.12)*Math.PI*2)*Math.sin(u*Math.PI);
      const widen=1+open*(.025+.124*keyEase(469,550,y)*(1-keyEase(872,1370,y)));
      for(let i=0;i<11;i++)pins[i]=(mix(A[i+1],B[i+1],t)-510)*.5;
      for(let i=0;i<11;i++){
        const side=(i-5)/5;
        tx[i]=225+.5*sway+mix(-pins[10-i],pins[i],(yaw+1)*.5)*widen;
        weight[i]=ease(.5-yaw*1.95+side*1.85*open)
      }
      // Move the far eye slightly down its own arc during the head turn.
      const eyeArc=keyEase(265,325,y)*(1-keyEase(378,420,y));
      const ry=Math.round(row+open*eyeArc*4.5),ly=Math.round(row-open*eyeArc*4.5);
      for(let j=0;j<10;j++){
        const r=10-j;
        turnStrip(dst,row*w,tx[j],tx[j+1],source,w,(j<5?ly:ry)*w+225+pins[j],(j<5?ry:ly)*w+225+pins[r],
          pins[j+1]-pins[j],pins[r-1]-pins[r],weight[j],weight[j+1])
      }
    }
    turnResult.ctx.putImageData(turnResult.pixels,0,0);
    g.drawImage(turnResult.canvas,-450,-2004+dip,900,1830)
  }

  // Register the two independent sleeves at elbow, cuff and fingertips.
  // The wrist drifts outward as the shoulder opens, then follows the belt.
  function pivotArms(P){
    const {u,sign,shift,dip}=P,w=450;
    const y0=370,rows=255;
    const src=turnSource.ctx.getImageData(0,y0,w,rows).data;
    const dst=turnResult.pixels.data;dst.fill(0);
    let L=0,R=0,mid=248;
    for(let row=0;row<rows;row++){
      const y=(row+y0)*2+1,along=keyEase(824,1196,y);
      const yaw=sign*(1-2*keyEase(.17+.113*along,.842+.09*along,u)),op=1-yaw*yaw;
      const n=row*w;
      let l=78,r=mid-1,a=mid,b=425;
      while(l<mid&&src[4*(n+l)+3]<10)l++;
      while(r>=78&&src[4*(n+r)+3]<10)r--;
      while(a<426&&src[4*(n+a)+3]<10)a++;
      while(b>=mid&&src[4*(n+b)+3]<10)b--;
      if(l>r&&a>b)continue;
      if(l<=r)L=(l+r+1)/2;else{l=L||150;r=l-1}
      if(a<=b)R=(a+b+1)/2;else{a=R||308;b=a-1}
      for(let side of [-1,1]){
        const z=side===-1?(1-yaw)/2:(1+yaw)/2;
        const start=mix(l,449-b,z),end=mix(r+1,450-a,z);
        const centre=(start+end)*.5-225;
        const wind=Math.sin((u-.38)*Math.PI*2)*Math.sin(u*Math.PI)*along;
        let c=225+shift*.5-side*centre*(1+.153*op)+side*op*along*12-sign*wind*9;
        const far=keyEase(.38,.97,z),half=.5*mix(r+1-l,b+1-a,far);
        if(half<.3)continue;
        turnStrip(dst,row*w,c-half,c+half,src,w,n+(side<0?l:r+1),n+(side<0?b+1:a),
          -side*(r+1-l),side*(b+1-a),far,far)
      }
    }
    turnResult.ctx.putImageData(turnResult.pixels,0,0,0,0,w,rows+2);
    g.drawImage(turnResult.canvas,0,0,w,rows,-450,-2004+dip+y0*2,900,rows*2)
  }

  // Resolve the toe, strap and shaft separately for the two shoe profiles.
  // Each horizontal cross section keeps the exact outside edge of the sock.
  let shoeViews;
  function shoeSection(j){
    const buf=turnBuffer(256,424),cx=128;
    buf.ctx.drawImage(art[j+2],cx-(j?110:86),j?15:0);
    const pixels=buf.ctx.getImageData(0,0,256,424).data;
    const lines=[];
    for(let y=0;y<424;y++){
      const a=y*256;let l=0,r=255;
      while(l<255&&pixels[(a+l)*4+3]<8)l++;
      while(r>0&&pixels[(a+r)*4+3]<8)r--;
      lines.push(l<=r?[l,r+1]:[cx,cx])
    }
    return {pixels,lines}
  }
  function drawTurningShoe(j,q){
    if(q===0||q===1){
      const k=q===0?j:1-j;
      g.save();if(q===1)g.scale(-1,1);
      g.drawImage(art[k+2],k?-110:-86,k?-399:-414);g.restore();return
    }
    if(!shoeViews)shoeViews=[shoeSection(0),shoeSection(1),turnBuffer(256,424)];
    const [L,R,buf]=shoeViews,dst=buf.pixels.data;dst.fill(0);
    const front=j?1-q:q;
    for(let y=0;y<424;y++){
      const a=y*256,[x0,x1]=L.lines[y],[x2,x3]=R.lines[y];
      const lo=mix(x0,256-x3,front),hi=mix(x1,256-x2,front);
      if(hi-lo<1)continue;
      const inset=(hi-lo)*.081*Math.sin(front*Math.PI)*keyEase(260,385,y);
      const low=lo+inset,high=hi-inset,step=1/(high-low);
      const A=L.pixels,B=R.pixels;
      for(let x=Math.ceil(low-.5);x<high-.5;x++){
        const f=(x+.5-low)*step,left=4*(a+Math.floor(mix(x0,x1,f))),right=4*(a+Math.floor(mix(x3,x2,f)));
        const p=(a+x)*4,t=ease(front),o=(1-t)*A[left+3]+t*B[right+3];if(!o)continue;
        const k=t*B[right+3]/o;
        dst[p]=mix(A[left],B[right],k);dst[p+1]=mix(A[left+1],B[right+1],k);
        dst[p+2]=mix(A[left+2],B[right+2],k);dst[p+3]=o
      }
    }
    buf.ctx.putImageData(buf.pixels,0,0);
    g.save();if(j)g.scale(-1,1);
    g.drawImage(buf.canvas,-128,-414);g.restore()
  }
  function pivotFeet(P,anchors){
    g.save();g.scale(P.sign,1);
    for(let j of (P.u<.495?[1,0]:[0,1])){
      const h=P.h[j],q=P.q[j];
      const x=mix(ankleX[j],-ankleX[1-j],q)+(j?1:-1)*h*43;
      const y=mix(ankleY[j],ankleY[1-j],q);
      anchors[j]=[x,y,1,h,q];
      g.save();g.translate(x,y-65*h);
      g.translate(0,-100);g.rotate(.17*h*(1-2*q));g.translate(0,100);
      drawTurningShoe(j,q);g.restore()
    }
    g.restore()
  }

  // Split along the collar, keeping the neck and the background ribbon
  // covered even at the lowest head position.
  const headCut=new Path2D('M264 72H731V484H612L589 456L579 459L545 476L523 473L503 462L483 450L460 453L448 475L437 494L399 505L371 491H264Z');
  const collarCut=new Path2D('M200 85H794V808L708 834Q691 863 649 848L648 869Q563 892 443 872L407 862Q364 879 321 848L192 840Z');
  collarCut.addPath(headCut);

  // Four standing phrases, each returning to the neutral skeleton.
  const standby={clock:0,release:0,next:0,side:1};
  function idleKeys(time,weight=1,side=1){
    const k=(a,b,c,d)=>holdPose(time,a,b,c,d)*weight;
    const shift=k(.55,1.45,2.92,3.93),balance=k(1.63,2.54,3.21,4.72);
    const step=k(1.19,1.76,3.59,4.17);
    const lift=k(1.15,1.42,1.50,1.82)+k(3.52,3.78,3.93,4.24);
    const apron=k(5.57,6.57,8.77,9.83),smooth=k(6.65,8.25,8.61,9.68);
    const crown=k(10.76,12.32,13.97,15.48),adjust=k(12.35,12.76,12.88,13.25)+.76*k(13.28,13.54,13.61,13.94);
    const stretch=k(17.31,19.45,20.91,23.22),relax=k(21.14,22.68,22.78,23.97);
    const off=side===1?0:1,hip=side*(shift*44-balance*60);
    return {shift,step,lift,off,hip,apron,smooth,crown,adjust,stretch,relax,
      active:Math.max(shift,balance,apron,crown,stretch,relax,step),
      lean:-hip*.43+apron*26+8*crown-24*stretch+21*relax,
      tilt:.025*shift+.093*apron+.046*crown-.105*stretch+.031*relax,
      lower:apron*12-7*stretch+6*relax,up:6*shift+8*apron-28*stretch+13*relax,
      blink:.56*k(6.5,6.91,8.23,8.72)+.96*k(18.51,19.34,21.42,22.18)}
  }
  let idle;
  function advanceStanding(dt,t){
    const a=standby;
    const stop=target||pivot||pendingSit||pose!=='standing'||seated>0||dragging||sleeping||
      nextGesture||motionBusy(t)||fx('gaming',t)<1||fx('receiving',t)<1;
    if(stop||a.release){
      if(!a.release&&idle.active>.0001){
        a.next=[4.9,10,15.86,24.21].find(v=>v>a.clock)||0;
        a.release=.00001
      }
      if(a.release){
        a.release=unit(a.release+dt/(idle.stretch>.2||idle.crown>.2?.74:.46));
        const f=1-smooth5(a.release);
        idle=idleKeys(a.clock,f,a.side);
        idle.lift+=Math.sin(a.release*Math.PI)**2*.42*idle.step;
        if(a.release===1){a.clock=a.next;a.release=0;idle=idleKeys(0)}
      }else idle=idleKeys(0);
      return
    }
    a.clock+=dt;if(a.clock>=24.6){a.clock-=24.6;a.side*=-1}
    idle=idleKeys(a.clock,1,a.side)
  }
  const freeL=new Path2D('M50 477H328Q361 496 368 527Q376 553 368 573L402 692L404 770L405 815L406 910H50Z');
  const freeR=new Path2D('M875 535H671L662 555L671 651L681 700Q682 751 647 808L647 896H875Z');
  function raiseArm(left){
    const stretch=idle.stretch,cap=left?idle.crown:0,r=stretch+cap;
    if(r<.00002)return null;
    const side=left?1:-1,sx=left?367:637,sy=left?555:554;
    const shoulder=left?.019:-.139;
    const angle=mix(shoulder,side*2.65,smooth5(stretch))+(2.035-shoulder)*cap;
    const len=(left?285:276)*(1-.11*Math.sin(Math.PI*r));
    const ex=sx-Math.sin(angle)*len,ey=sy+Math.cos(angle)*len;
    const base=left?-.302:-.267;
    const tilt=mix(base,side*3.325,stretch**.79)+(-2.31-base)*cap+idle.adjust*.074;
    const foreshorten=1-.33*Math.sin(Math.PI*stretch)**2-.095*Math.sin(Math.PI*cap)**2;
    const hand=mix(left?-.211:-.158,side*3.06,stretch**.78)+(-2.098+.211)*cap+.17*idle.adjust;
    return {left,sx,sy,ex,ey,angle,len,tilt,hand,foreshorten,r}
  }
  function sleeveUpper(A){
    const {sx,sy,angle,len,left}=A;
    g.save();g.translate(sx,sy);g.rotate(angle);g.scale(left?1:.88,len/281);
    g.lineJoin='round';g.strokeStyle='#253548';g.lineWidth=2.7;
    const blue=g.createLinearGradient(-49,0,46,0);
    blue.addColorStop(0,'#334961');blue.addColorStop(.25,'#506782');blue.addColorStop(.62,'#475e76');blue.addColorStop(1,'#263e57');
    const upper=new Path2D('M-45 17 C-44 -59 45 -65 48 6 Q51 60 42 112 L41 237 Q49 296 29 310 Q1 334 -37 304 Q-50 292 -41 223 Q-49 113 -45 17Z');
    g.fillStyle=blue;g.fill(upper);g.stroke(upper);
    g.fillStyle='#2e465d';g.fill(new Path2D('M-35 255 Q-28 234 25 229 Q-4 240 -35 255 M36 209 Q22 192 18 87 Q39 138 36 209'));
    g.fillStyle='#7891a384';g.fill(new Path2D('M-38 134 Q-36 19 -24 4 Q-30 61 -38 134'));
    g.restore()
  }

  // Native-space sleeve aligned to the projected forearm. The cuff
  // is a separate rigid band, even on a strongly foreshortened arm.
  function tailoredSleeve(ex,ey,x,y,far,alpha=1){
    const L=Math.max(9,Math.hypot(x-ex,y-ey)),w=far?32:40;
    g.save();g.globalAlpha=alpha;g.translate(ex,ey);g.rotate(Math.atan2(y-ey,x-ex)-Math.PI*.5);
    const fill=g.createLinearGradient(-w,0,w,0);
    fill.addColorStop(0,'#29415a');fill.addColorStop(.24,'#425971');fill.addColorStop(.7,'#526981');fill.addColorStop(1,'#354c65');
    const end=L-Math.min(31,L*.37),c=far?21:27;
    g.strokeStyle='#243549';g.lineWidth=2.3;g.fillStyle=fill;g.lineJoin='round';
    g.beginPath();g.moveTo(-w,0);g.bezierCurveTo(-w*.92,-w*1.42,w*.95,-w*1.37,w,0);
    g.quadraticCurveTo(w*.98,end*.48,c+5,end);g.quadraticCurveTo(0,end+11,-c-6,end);
    g.quadraticCurveTo(-w*1.12,end*.37,-w,0);g.closePath();g.fill();g.stroke();
    g.fillStyle='#293f578a';g.beginPath();g.moveTo(-w+1,0);g.quadraticCurveTo(-w+6,-17,w*.52,-9);g.quadraticCurveTo(-w+5,-9,-w+1,0);g.fill();
    g.beginPath();g.moveTo(-w+5,6);g.quadraticCurveTo(-w+18,22,w*.34,16);g.quadraticCurveTo(-w+16,16,-w+5,6);g.fill();
    g.fillStyle='#f3f1ef';g.strokeStyle='#766d6a';g.lineWidth=1.9;
    g.beginPath();g.moveTo(-c-2,end-1);g.quadraticCurveTo(-2,end+6,c+2,end-1);
    g.lineTo(c-1,L+4);g.quadraticCurveTo(0,L+11,-c+1,L+4);g.closePath();g.fill();g.stroke();
    g.fillStyle='#cfcecf';g.beginPath();g.moveTo(-c,end+1);g.lineTo(-c+11,end+4);g.lineTo(-c+9,L+5);g.lineTo(-c+2,L+3);g.closePath();g.fill();
    g.fillStyle='#d8c79d';g.beginPath();g.arc(c*.56,(end+L)*.5+1,3.4,0,7);g.fill();g.stroke();
    g.restore()
  }
  function openFingers(left,fixing){
    g.save();g.scale(left?1:-.91,1);
    const shade=g.createLinearGradient(-16,0,19,126);
    shade.addColorStop(0,'#fae3c9');shade.addColorStop(.51,'#fff4df');shade.addColorStop(1,'#f7bcaa');
    g.fillStyle=shade;g.strokeStyle='#8e6459';g.lineWidth=1.85;g.lineJoin='round';
    let silhouette=fixing?
      'M-20 -6 Q-17 12 -27 37 Q-33 59 -28 77 L-20 101 Q-12 108 -12 97 L-16 72 L-9 110 Q-3 120 1 111 L-2 70 L6 119 Q13 130 16 118 L13 66 L25 117 Q31 127 35 114 L30 54 L46 72 Q57 78 56 67 L40 32 L22 12 L19 -6Z':
      'M-19 -8 Q-17 8 -26 41 L-39 94 Q-39 103 -32 101 L-18 72 L-20 118 Q-17 127 -11 120 L-3 74 L0 130 Q5 140 11 131 L13 74 L21 120 Q28 130 33 120 L29 61 L49 84 Q57 89 59 81 Q52 59 39 39 L22 16 L19 -9Z';
    const path=new Path2D(silhouette);g.fill(path);g.stroke(path);
    g.strokeStyle='#da9b88';g.lineWidth=1.25;
    g.stroke(new Path2D('M27 61 Q20 46 11 40 M-16 54Q-6 62 5 58 M-12 8Q-3 11 8 8'));
    g.restore()
  }
  function sleeveLower(A){
    const {left,ex,ey,tilt,hand,foreshorten:short,r}=A;
    const wrist=(left?232+idle.crown*20:239)*short,wx=ex-Math.sin(tilt)*wrist,wy=ey+Math.cos(tilt)*wrist;
    tailoredSleeve(ex,ey,wx,wy,!left);
    g.save();g.translate(wx,wy);g.rotate(hand);g.scale(1,short);
    const open=keyEase(.025,.23,r);
    if(open<1){
      g.save();g.globalAlpha=1-open;g.rotate(left?.211:.158);g.translate(left?-431:-738,left?-1062:-1058);
      g.clip(left?palmL:palmR);clipped(left?limbLeft:limbRight);g.restore()
    }
    if(open>0){g.globalAlpha=open;openFingers(left,idle.crown>0)}
    g.restore()
  }
  function drawUpper(close,red,open,headPitch,lower,tiltX,near,far){
    if(near){
      g.fillStyle='#304960';g.fill(new Path2D('M392 548L445 610L455 837L434 830 Q437 799 410 751 Q387 716 392 548Z'));
    }
    if(far)sleeveUpper(far);
    if(near){
      sleeveUpper(near);
      // Fold the apron frill over the sleeve cap, without the old straight cut.
      g.save();g.translate(near.sx,near.sy);
      g.fillStyle='#cbc7c5';g.strokeStyle='#4a505d';g.lineWidth=2.2;
      g.fill(new Path2D('M-40 -27Q-19 -55 14 -44L9 -59Q-32 -81 -40 -27Z'));
      const cap=new Path2D('M-42 -25Q-25 -56 11 -42L14 -58Q-28 -82 -42 -25Z');
      g.stroke(cap);g.restore()
    }
    const cutSleeve=mask=>{const cut=new Path2D();cut.rect(-200,-200,1500,1600);cut.addPath(mask);g.clip(cut,'evenodd')};
    g.save();if(near)cutSleeve(freeL);if(far)cutSleeve(freeR);
    g.save();g.clip(chestMask);g.clip(collarCut,'evenodd');g.drawImage(art[0],0,0);g.restore();g.restore();
    g.save();
    const neck=g.createLinearGradient(459,429,480,498);
    neck.addColorStop(0,'#bc7762');neck.addColorStop(1,'#fbc5a8');
    g.fillStyle=neck;g.beginPath();g.moveTo(452,417);g.lineTo(515,454);g.lineTo(528,478);
    g.quadraticCurveTo(512,510,465,481);g.closePath();g.fill();
    g.translate(493+tiltX,474+lower);g.rotate(headPitch);
    g.translate(-493,-474);clipped(headCut);face(close,red,open);g.restore()
  }
  const smooth5=x=>(x=unit(x),x*x*x*(10+x*(-15+x*6)));
  const arcEase=(t,a,b)=>smooth5((t-a)/(b-a));
  const holdPose=(t,a,b,c,d)=>arcEase(t,a,b)*(1-arcEase(t,c,d));
  idle=idleKeys(0);
  const seatedRest={clock:0,weight:0,velocity:0};
  function easeSeatLife(dt,k,busy){
    const on=pose==='sitting'&&k>.94&&!sleeping&&!dragging;
    if(!on&&k<.01)seatedRest.clock=0;
    const gain=on&&!busy?1:0;
    const speed=busy||!on?6.2:3.5,delta=seatedRest.weight-gain;
    const rate=seatedRest.velocity+speed*delta,decay=Math.exp(-speed*dt);
    seatedRest.weight=gain+(delta+rate*dt)*decay;
    seatedRest.velocity=(seatedRest.velocity-speed*rate*dt)*decay;
    if(on)seatedRest.clock+=dt;
    const time=seatedRest.clock%29.6,w=ease(k)*seatedRest.weight;
    const drift=(a,b,c,d)=>w*holdPose(time,a,b,c,d);
    const windowLook=drift(.75,2.6,4.5,6.3),fold=drift(6.9,8.4,10.5,11.85);
    const settle=drift(12.7,14.85,17.3,19.5),tidy=drift(20.2,21.8,23.25,25.3);
    const stroke=drift(21.3,22.95,23.5,24.9),listen=drift(25.9,27.05,27.75,29.45);
    return {windowLook,fold,settle,tidy,stroke,listen,
      lean:0,
      head:-.032*windowLook+.021*fold-.026*settle+.056*tidy-.039*listen,
      lower:4*fold+8*tidy-1.5*windowLook+3*settle,
      left:-.135*windowLook+.085*fold+.16*settle-.195*tidy+.44*stroke-.14*listen,
      right:.18*windowLook+.436*fold-.11*settle+.13*tidy+.085*listen,
      blink:.9*drift(15.1,15.65,16.82,17.52)+.55*drift(22,22.4,23.25,24.15)}
  }
  let talkPhase=10,wasSpeaking=false;

  // The latest request waits for the wrists to return. Do not clear a
  // pose while the cup is visible or restart a nod at its high point.
  let nextGesture=null;
  function motionBusy(t){
    return !!pivot||dragging||fx('receiving',t)<1||fx('patted',t)<1||fx('poked',t)<1
  }
  function requestGesture(start){
    nextGesture=start;flushGesture((performance.now()-epoch)*.001)
  }
  function flushGesture(t){
    if(!nextGesture||motionBusy(t)||target||sleeping||standby.release||idle.active>.0001)return;
    const start=nextGesture;nextGesture=null;start()
  }
  function startOffering(kind){
    offering=kind;animate('receiving',2440)
  }
  function handover(t){
    const tea=offering==='☕';
    const reach=holdPose(t,.01,.319,.71,.994);
    const grip=holdPose(t,.226,.335,.718,.814);
    const gather=holdPose(t,.344,.554,.627,.855);
    const weight=holdPose(t,.296,.37,.384,.502);
    const present=holdPose(t,.075,.26,.765,.932);
    return {tea,reach,grip,gather,weight,present,enter:arcEase(t,.08,.316),exit:arcEase(t,.744,.939)}
  }

  const sleeveCutL=new Path2D('M230 740H550V1019L450 1057L400 1078L230 1090Z');
  const sleeveCutR=new Path2D('M600 740H840V1033L751 1056L718 1067L600 1080Z');
  const palmL=new Path2D('M398 1075L453 1051L516 1115L502 1230H392Z');
  const palmR=new Path2D('M712 1064L757 1050L784 1137L777 1202H713Z');
  // The gripping profiles have separate silhouettes, finger pads and
  // thumb contact. Their local origin is the moving seam of the cuff.
  function gripHand(tea,left,closing,front){
    const ink='#8d5846',line='#c78a73';
    g.lineCap='round';g.lineJoin='round';g.lineWidth=2;
    const skin=g.createLinearGradient(-12,-34,14,25);
    skin.addColorStop(0,'#fff8eb');skin.addColorStop(.62,'#ffead2');skin.addColorStop(1,'#efb6a0');
    function fill(s,c=skin,outline=ink,w=1.85){
      const p=new Path2D(s);g.fillStyle=c;g.fill(p);if(outline){g.strokeStyle=outline;g.lineWidth=w;g.stroke(p)}
    }
    function lineAt(s,c=line,w=1.45){g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(s))}
    if(!front){
      // Heel of the palm sits inside the cuff, with a rounded thenar pad.
      fill('M-6 -16 Q7 -17 20 -27 Q37 -36 53 -25 Q67 -18 63 -5 Q61 12 46 16 Q26 23 7 18 L-5 16Z');
      return
    }
    if(tea&&left){
      // Palm around the near wall of the cup, fingertips curl out of sight.
      fill('M-5 -15 Q8 -17 14 -28 C20 -39 24 -46 31 -51 Q37 -54 40 -49 Q41 -45 36 -36 L32 -28 Q48 -34 65 -32 C79 -31 78 -21 69 -20 L60 -18 Q85 -21 83 -12 Q83 -7 74 -6 Q84 -2 75 4 L66 6 Q70 11 59 14 Q34 22 11 16 Q3 14 -8 16Z');
      lineAt('M29 -21 Q42 -25 60 -18 M40 -11 Q58 -10 74 -6 M44 1 Q56 3 66 6 M15 -19 Q22 -14 23 -9');
      lineAt('M34 -49L38 -47 M65 -29L70 -27','#fffaf0',2.8)
    }else if(tea){
      // Far index through the handle, thumb resting above it.
      fill('M-5 -15 Q7 -18 14 -30 C23 -42 43 -48 50 -40 Q54 -35 46 -31 L36 -27 Q44 -26 46 -21 Q55 -21 55 -13 L52 -6 Q56 -3 50 4 L42 12 Q28 20 16 17 L-5 15Z');
      fill('M21 -21 Q29 -30 42 -26 Q51 -23 47 -14 L40 -7 Q34 -5 31 -9 L32 -16 Q25 -13 21 -21Z',skin,line,1.6);
      lineAt('M27 1 Q39 7 52 -6 M30 10 Q40 14 49 4 M33 -37L42 -38')
    }else{
      // The rim hides the middle of the fingers. The thumb crosses the
      // front lip and the other fingers stay curled underneath.
      fill('M-5 -15 Q4 -15 14 -19 Q20 -24 26 -28 Q33 -34 44 -31 Q49 -27 45 -23 L33 -16 Q30 -12 28 -6 Q44 -4 57 -6 Q69 -7 77 -4 Q81 0 75 4 Q78 9 69 12 Q68 17 54 18 Q49 22 36 21 L10 17 L-5 15Z');
      lineAt('M28 -6 Q21 -6 17 -2 M36 4Q54 8 75 4 M34 11Q53 15 69 12 M37 16L54 18 M33 -25L40 -28');
      lineAt('M20 -16 Q25 -22 29 -21','#fff9e8',2.6)
    }
  }
  function carryTray(J,d,t,lap,brace,life){
    const {reach:r,grip,gather,weight,present,enter,exit,tea}=d;
    const cx=J.waistX+(tea?104:119)-gather*(tea?64:37)+lap*16;
    const cy=J.waistY+(tea?57:74)+weight*11-gather*(tea?68:56)-lap*15;
    const pathX=(1-enter)*164+exit*115,pathY=(1-enter)*69+exit*99;
    const hands=[];
    for(const left of [false,true]){
      const ax=left?362:675,ay=left?840:827,wx=left?431:738,wy=left?1062:1058;
      const [ex,ey]=J.local(ax,ay);
      const neutral=left?-.665*lap-.195*brace+life.left:.079*lap-.101*brace+life.right;
      const sy=1-lap*(left?.114:.291)-brace*.07+(left?-.095*life.tidy+.21*life.stroke+.039*life.fold:.087*life.fold);
      const dx=wx-ax,dy=wy-ay;
      const tx=cx+(left?-1:1)*(tea?(left?88:124):122);
      const ty=cy+(tea?(left?4:-24):21);
      const ang=Math.atan2(ty-ey,tx-ex)-Math.atan2(dy,dx);
      const phi=mix(neutral,ang,r);
      const size=mix(1,Math.hypot(tx-ex,ty-ey)/Math.hypot(dx,dy),r);
      const sy2=mix(sy,1,r),vx=dx*size,vy=dy*size*sy2;
      const x=ex+vx*Math.cos(phi)-vy*Math.sin(phi),y=ey+vx*Math.sin(phi)+vy*Math.cos(phi);
      const open=holdPose(fx('receiving',t),.035,.29,.735,.972);
      const relaxed=neutral+(left?0:-.59*lap-.15*brace+1.465*life.fold);
      const tuck=arcEase(open,.015,.69);
      // Keep the original near sleeve and elbow folds. The far arm
      // turns in depth, the cuff follows its tangent instead of flipping.
      const tailored=left?0:keyEase(.025,.52,r);
      if(tailored<1){
        g.save();g.globalAlpha=1-tailored;g.translate(ex,ey);g.rotate(phi);
        g.transform(1,0,dx*(size-1)/dy,size*sy2,0,0);g.translate(-ax,-ay);
        g.clip(left?sleeveCutL:sleeveCutR);clipped(left?limbLeft:limbRight);g.restore()
      }
      if(tailored>0){
        const q=ease((r-.3)/.65),height=keyEase(0,110,y-ey);
        const tx=mix(0,.94-.39*height,q),ty=Math.sqrt(Math.max(0,1-tx*tx));
        const bx=x+tx*38,by=y-ty*38;
        const sleeve=new Path2D();sleeve.moveTo(ex-1,ey-27);
        sleeve.bezierCurveTo(ex+3,ey+57,bx+50*tx,by-ty*34+58*tx,bx,by);
        g.save();g.globalAlpha=tailored;g.lineCap='round';
        const tone=g.createLinearGradient(ex-20,ey,Math.max(bx,ex)+43,ey);
        tone.addColorStop(0,'#263e56');tone.addColorStop(.66,'#455970');tone.addColorStop(1,'#314960');
        g.lineWidth=58;g.strokeStyle='#263951';g.stroke(sleeve);
        g.lineWidth=54;g.strokeStyle=tone;g.stroke(sleeve);
        if(tea&&r>.35){
          const turnIn=keyEase(.35,1,r)*gather;
          g.save();g.globalAlpha*=turnIn;g.translate(bx,by);
          g.beginPath();g.moveTo(-17,23);g.quadraticCurveTo(-13,52,15,46);
          g.quadraticCurveTo(-5,59,-17,23);g.fillStyle='#263b51';g.fill();
          g.beginPath();g.moveTo(13,-3);g.quadraticCurveTo(29,9,26,24);
          g.strokeStyle='#64798b';g.lineWidth=2;g.stroke();g.restore()
        }
        g.translate(x,y);g.rotate(Math.atan2(tx,ty));
        g.fillStyle='#f6f2ee';g.strokeStyle='#696269';g.lineWidth=2;
        const cuff=new Path2D('M-22 4 L-24 -27 Q-7 -31 25 -26 L20 5 Q1 10 -22 4Z');
        g.fill(cuff);g.stroke(cuff);
        g.beginPath();g.arc(11,-14,3,0,7);g.fillStyle='#dec897';g.fill();g.stroke();g.restore()
      }
      if(tuck<1){
        g.save();g.translate(x,y);g.rotate(relaxed+(left?-.92:1.15)*open);
        g.scale(1,sy*(1-.29*tuck));g.translate(-wx,-wy);
        g.globalAlpha=1-tuck;g.clip(left?palmL:palmR);clipped(left?limbLeft:limbRight);g.restore()
      }
      const hand=front=>{
        if(tuck<.0001)return;
        g.save();g.translate(x,y);g.scale(left?1:-1,1);
        g.rotate(mix(left?1.28+relaxed:1.72-relaxed,0,open));
        g.scale(1+.27*(1-tuck),left?1:.93);g.globalAlpha=tuck;
        gripHand(tea,left,grip,front);g.restore()
      };
      hand(false);hands.push(hand)
    }
    if(present>.001){
      g.save();g.translate(cx+pathX,cy+pathY);g.globalAlpha=present;drawGift(false,t);g.restore()
    }
    for(const draw of hands)draw(true)
  }
  function frame(t,dt,s){
    if(art.some(a=>!a.naturalWidth))return;
    const k=seated,ground=base, breath=Math.sin(t*1.64-.85)*.89+Math.sin(t*3.28)*.11;
    const pulse=name=>Math.sin(Math.PI*fx(name,t))**2,pat=holdPose(fx('patted',t),0,.34,.56,1),lean=fx('receiving',t),delivery=handover(lean),reach=delivery.reach;
    const poke=fx('poked',t),back=Math.sin(poke*7.8)*(1-poke)**2,game=fx('gaming',t),play=Math.sin(game*26)*pulse('gaming'),land=fx('landed',t);
    const speaking=pet.classList.contains('speaking'),e=1-Math.exp(-dt*10);
    const env=voiceAudio.paused?null:VOICE[lastVoiceKey]?.env;
    const voiceAmp=env?(env[Math.floor(voiceAudio.currentTime*30)]||0)/100:.56+.4*Math.sin(t*21);
    mouth+=((speaking?voiceAmp:0)-mouth)*(1-Math.exp(-dt*23));
    if(speaking&&!wasSpeaking&&talkPhase>=1)talkPhase=0;
    wasSpeaking=speaking;talkPhase+=dt/1.15;
    const life=easeSeatLife(dt,k,pat>.001||reach>.001||game<1||poke<1||rest>.02);
    const helloNod=holdPose(talkPhase,0,.38,.43,1)*(1-pat)*(1-reach)*(1-rest);
    pink+=((fx('pink',t)<.88?1:0)-pink)*e;
    rest+=((sleeping&&k>.85?1:0)-rest)*(1-Math.exp(-dt*2.4));
    lift+=((dragging&&dragMoved?1:0)-lift)*e;
    look+=(glance-look)*(1-Math.exp(-dt*3.8));
    let blink=t-eyeAt;if(blink>.24)eyeAt=t+2.7+Math.random()*3.6;
    const close=Math.max(idle.blink,rest,life.blink,.983*pat,blink<0||pat>.12?0:ease(blink/.091)*ease((.228-blink)/.12));
    const nod=pat*15+rest*43+reach*13+7*pulse('happy');
    const headPitch=idle.tilt+.105*pat+.032*reach+.016*helloNod*(1-.72*k)+.039*rest+life.head;
    const lower=idle.lower+breath*1.51*k+pat*19+7*reach+3*helloNod*(1-.72*k)+life.lower;
    const tiltX=look*5*(1-pat)*(1-rest)*(1-k)+life.windowLook*3;
    const leanX=idle.lean+reach*46-delivery.gather*32-back*170+play*56+pat*9+rest*40+life.lean;
    const bob=idle.up-gait.up+Math.sin(land*10)*(1-land)**2*62+pat*13+reach*14-delivery.gather*12+Math.abs(play)*12;
    const scale=1874/s.h;
    g.setTransform(surface.width/W,0,0,surface.height/H,0,0);g.clearRect(0,0,W,H);g.imageSmoothingQuality="high";
    g.translate(W/2,ground-lift*80);g.rotate(lift*(parseFloat(pet.style.getPropertyValue('--drag-tilt'))||0)*.015);
    const P=pivot?pivotPose(pivot):null,dir=P?1:turn;g.scale(dir,1);

    const anchors=[];
    if(P)pivotFeet(P,anchors);else for(let j of [1,0]){
      const foot=gait.feet?.[j],p=foot?projectPet(foot):s;
      const swing=j===idle.off?idle.lift:0;
      const size=p.h/s.h,h=foot?.up||swing*.39,angle=foot?.angle||swing*.112;
      const x=(p.x-s.x)*scale*dir+(foot?.offset??ankleX[j])*size+(j===idle.off?(j?56:-56)*idle.step:0);
      const y=(p.y-s.y)*scale+ankleY[j]*size;
      anchors[j]=[x,y,size,h];
      // Pivot the shoe around the ankle. Only the upper sock shears
      // towards the knee. A planted shoe has no pitch, sway or bob.
      g.save();g.translate(x,y);g.scale(size,size);
      g.translate(0,-109-77*h);g.rotate(angle);g.translate(0,109);
      const img=art[j+2],ox=j?-110:-86,oy=j?-399:-414;
      const bend=-idle.hip*.0005+((ankleX[j]-x)*.00116+.23*h)*gait.drive;
      if(Math.abs(bend)>.0001){
        const cut=-158,split=cut-oy;
        g.drawImage(img,0,split,img.width,img.height-split,ox,cut,img.width,img.height-split);
        g.translate(0,cut);g.transform(1,0,-bend,1,0,0);
        g.drawImage(img,0,0,img.width,split+2,ox,-split,img.width,split+2)
      }else g.drawImage(img,ox,oy);
      g.restore()
    }
    const J=joints(t,s,k,leanX,bob,nod,breath),{load,sink,brace,local,angle,torsoScale,shear}=J;
    const height=-local(518,129)[1],gameOn=game<1,amount=gameOn?ease(game*6)*ease((1-game)*6):0;
    const lap=keyEase(.08,.86,k);
    const main=g;
    if(P){
      turnSource??=turnBuffer(450,915);turnResult??=turnBuffer(450,915);
      g=turnSource.ctx;g.setTransform(.5,0,0,.5,225,1002);
      g.clearRect(-450,-2004,900,1830);
    }
    garment(J,t);
    // Upper body rotates about the belt. Mask terminates at the elbow on both sleeves.
    g.save();g.translate(J.waistX,J.waistY);g.rotate(angle);g.transform(1,0,-shear,torsoScale,0,0);g.translate(-510,-869);
    const near=raiseArm(true),far=raiseArm(false);
    drawUpper(close,pink,mouth,headPitch,lower,tiltX,near,far);
    if(far)sleeveLower(far);
    if(near)sleeveLower(near);
    g.restore();
    function forearm(left){
      if(left?near:far)return;
      let ax=left?362:675,ay=left?840:827;
      let [u,v]=local(ax,ay);
      let phi=left?mix(-.665*lap-.195*brace,-1.062,amount)+play*.08:
                   .079*lap-.101*brace+.16*amount;
      phi+=(left?-.84:.73)*idle.apron+(left?.49:-.35)*idle.smooth+idle.hip*.0016;
      phi+=(left?.248:-.187)*gait.swing*(1-amount)+(left?life.left:life.right);
      let length=1-.24*idle.apron+.29*idle.smooth-lap*(left ? .114 : .291)*(1-amount*.5)-brace*.07+(left?-.095*life.tidy+.21*life.stroke+.039*life.fold:.087*life.fold);
      g.save();g.translate(u,v);
      g.rotate(phi);g.scale(1,length);g.translate(-ax,-ay);
      if(left)clipped(limbLeft);
      else {
        // Give the wrist its own travel as the far hand comes to rest on the lap.
        g.save();g.beginPath();g.rect(600,750,200,313);g.clip();clipped(limbRight);g.restore();
        g.translate(736,1053);g.rotate(-.59*lap-.15*brace+1.465*life.fold+.31*idle.apron);g.translate(-736,-1053);
        const hand=new Path2D('M724 1061 Q722 1105 738 1146 L746 1170 Q759 1191 763 1160 L765 1113 L749 1052Z');
        g.fillStyle='#ffebd5';g.strokeStyle='#74514d';g.lineWidth=2.1;g.fill(hand);g.stroke(hand);
        g.beginPath();g.rect(690,1052,100,160);g.clip();clipped(limbRight)
      }
      g.restore();
      if(left&&gameOn&&amount>.001){
        const X=107,Y=321*length;g.save();
        g.translate(u+X*Math.cos(phi)-Y*Math.sin(phi),v+X*Math.sin(phi)+Y*Math.cos(phi));
        g.rotate(play*.14);g.globalAlpha=ease((amount-.06)*1.7);
        g.translate(140*(1-amount)+(gameOn?8:18),gameOn?-9:-18);drawGift(gameOn,t);g.restore()
      }
    }
    if(P){
      g=main;pivotBody(P);
      g=turnSource.ctx;g.clearRect(-450,-2004,900,1830);
    }
    if(!P&&!gameOn&&reach>.000001)carryTray(J,delivery,t,lap,brace,life);
    else {forearm(false);forearm(true)}
    if(P){g=main;pivotArms(P)}
    // Spatial warm and blue light on the painted foreground, clipped to the current silhouette.
    if(room){
      const night=room.light(),warm=unit(.57-pos.x*.31+.048*Math.sin(t*.85));
      g.save();g.globalCompositeOperation='source-atop';
      const tint=g.createLinearGradient(-390*dir,-840,390*dir,-840);
      tint.addColorStop(0,'rgba(255,176,102,'+((.065+.145*warm)*(1-night))+')');
      tint.addColorStop(.5,'rgba(232,202,205,'+(.025+.066*night)+')');
      tint.addColorStop(1,'rgba(109,162,255,'+(.155-.1*warm+.185*night)+')');
      g.fillStyle=tint;g.fillRect(-1000,-2300,2000,2500);g.restore()
    }
    for(let i=0;i<2;i++){
      const [x,y,size,h,q]=anchors[i];
      if(!P)contactPatch(i,x,y,size,h);
      else{
        const switched=q>.5;
        g.save();g.scale(P.sign*(switched?-1:1),1);
        contactPatch(switched?1-i:i,switched?-x:x,y,1,h);g.restore()
      }
    }
    pet.style.setProperty('--center',(innerWidth*.5-s.x)+'px');
    pet.style.setProperty('--side',((s.x>innerWidth*.5?-1:1)*(s.h*.205+innerWidth*.158))+'px');
    pet.style.setProperty('--headgap',(s.h-height/scale)+'px')
  }
  let offering='🍰';
  function place(){
    const s=projectPet(),w=s.h*.49;
    pet.style.width=w+'px';pet.style.height=s.h+'px';
    pet.style.transform='translate3d('+(s.x-w/2)+'px,'+(s.y-s.h)+'px,0)';
    let limit=Math.min(155,innerWidth*.39);
    pet.classList.toggle('compact',innerHeight<710&&innerWidth<760);
    bubble.style.setProperty('--bx',(Math.max(limit,Math.min(innerWidth-limit,s.x))-s.x)+'px');
    bubble.style.setProperty('--safe',Math.max(0,(innerWidth<731?128:104)-(s.y-s.h))+'px');
    if(room)room.updateBlob(pos.x,pos.z,pose==='sitting',dragging&&dragMoved);
    return s
  }
  function advanceSeat(dt){
    const down=pose==='sitting';
    if(down||seated>0){
      // Both world anchors remain fixed. Only joint positions change.
      if(!releasedFromSeat&&!dragging){pos.x=CHAIR_FRONT.x;pos.z=CHAIR_FRONT.z}
      const speed=down ? .665 : -.716;
      seatRate+=Math.max(-dt*6,Math.min(dt*6,speed-seatRate));
      seated=unit(seated+dt*seatRate);
      if((seated===1&&down)||(seated===0&&!down))seatRate=0;
    }
    if(seated===1)gliding=false;
    if(!seated){releasedFromSeat=false;if(!down)seatRate=0}
  }
  function tick(now){
    if(document.hidden || (reducedMotion&&now-lastT<32)){requestAnimationFrame(tick);return}
    let dt=Math.min(.08,Math.max(0,(now-lastT)/1000));lastT=now;
    flushGesture((now-epoch)*.001);
    advanceStanding(dt,(now-epoch)*.001);
    advanceSeat(dt);

    move(dt);
    if(room)room.render(now);
    frame((now-epoch)/1000,dt,place());updateGame(now);requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick);
