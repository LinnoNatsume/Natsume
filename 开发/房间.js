  /* ---------- Three.js 3D 星光咖啡馆房间 ----------
     地板墙面窗户桌椅吧台吊灯全用几何体和材质拼，夏目立绘是站在
     地板上的角色平面，按世界坐标投影到屏幕，有站位有影子。 */
  var CHAIR_SEAT = { x: 0.78, z: -0.48 };
  var CHAIR_FRONT = { x: 1.05, z: -0.025 };
  var room = null;
  function initRoom() {
    if (!window.THREE) return null;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch (e) { return null; }
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = "room3d-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");
    stage.insertBefore(renderer.domElement,stage.firstChild);
    stage.classList.add("room3d");

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1d1226);
    scene.fog = new THREE.Fog(0x1d1226, 10, 18);
    var camera = new THREE.PerspectiveCamera(42, 1.6, 0.1, 40);
    var camTarget = new THREE.Vector3(0, 0.94, -0.35);
    var azimuth = 0.035, elevation = 0.164, camDist = 4.6, zoomScale = 1;
    var petScale = 1, walkHalfX = 2.1, walkMaxZ = 1.02, nightT = 0, nightGoal = 0;

    function canvasTex(w, h, draw) {
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      draw(c.getContext("2d"), w, h);
      var t = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    }
    // Poly Haven · Wood Floor Deck (CC0) https://polyhaven.com/a/wood_floor_deck

    function oak(g,w,h){
      let rng=1327,R=()=>((rng=rng*16807%2147483647)/2147483647);
      for(let row=0;row<8;row++){
        let y=row*128;
        g.fillStyle=['#bd8864','#c4916f','#bc8562','#cc9670'][row%4];g.fillRect(0,y,w,128);
        g.fillStyle='#643c35';g.fillRect(0,y,w,3);g.fillRect(Math.floor(R()*w),y,2.25,128);
        g.fillStyle='#f0ba8c';g.fillRect(0,y+3,w,2);
        for(let i=0;i<23;i++){
          let x=R()*w,yy=y+9+R()*110,l=50+R()*370;
          g.beginPath();g.moveTo(x,yy);g.bezierCurveTo(x+.24*l,yy-7*R(),x+.66*l,yy+6*R(),x+l,yy);g.lineTo(x+.21*l,yy+2);g.closePath();
          g.fillStyle=R()<.5?'#66392327':'#ffe8ad2e';g.fill()
        }
      }
    }
    var woodTex=canvasTex(1024,1024,oak);
    const raw=new Image();
    raw.onload=()=>{
      let c=woodTex.image,g=c.getContext('2d');g.globalAlpha=.09;
      g.drawImage(raw,0,0,1024,1024);g.globalAlpha=1;woodTex.needsUpdate=true;grain.needsUpdate=true
    };raw.src='data:image/jpeg;base64,@WOOD@';
    woodTex.colorSpace=THREE.SRGBColorSpace;woodTex.anisotropy=4;
    woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(3, 2.6);
    var wallTex = canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = "#ebdaa8"; g.fillRect(0, 0, w, h);
      for (var x = 0; x < w; x += 32) {
        g.fillStyle = "rgba(255,239,205,.045)"; g.fillRect(x, 0, 14, h);
        g.fillStyle = "rgba(123,90,70,.03)"; g.fillRect(x + 28, 0, 3, h);
      }
      g.fillStyle = "rgba(255,214,170,.10)";
      for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) {
        g.beginPath(); g.arc(16 + i * 32, 16 + j * 32, 2.2, 0, 7); g.fill();
      }
    });
    wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(4, 1.8);
    var skyTex = canvasTex(512, 800, function (g, w, h) {
      var grad = g.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#0d1738"); grad.addColorStop(.55, "#284393"); grad.addColorStop(1, "#ae75ae");
      g.fillStyle = grad; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 190; i++) {
        g.fillStyle = "rgba(255,246,221," + (0.35 + Math.random() * 0.65) + ")";
        var r = Math.random() < 0.08 ? 2.6 : 1.4;
        g.beginPath(); g.arc(Math.random() * w, Math.random() * h * .78, r, 0, 7); g.fill();
      }
      var mg = g.createRadialGradient(w * .374, h * .303, 8, w * .374, h * .303, 120);
      mg.addColorStop(0, "rgba(247,234,208,.85)"); mg.addColorStop(1, "rgba(247,234,208,0)");
      g.fillStyle = mg; g.fillRect(0, 0, w, h * .45);
      g.fillStyle = "#f7ead0"; g.beginPath(); g.ellipse(w*.374,h*.303,innerWidth/innerHeight<.87?41:30,42,0,0,7); g.fill();
      g.fillStyle = "rgba(214,196,160,.55)";
      [[.337, .272, 9], [.414, .33, 7], [.364, .343, 5]].forEach(function (c) {
        g.beginPath(); g.arc(w * c[0], h * c[1], c[2], 0, 7); g.fill();
      });
      let seed=7,rand=()=>((seed=seed*16807%2147483647)/2147483647);
      for(let l=0;l<3;l++)for(let x=-8;x<w;){
        let bw=26+rand()*46, y=495+l*80+rand()*112;
        g.fillStyle=['#303260','#1b2149','#0b102c'][l];
        g.fillRect(x,y,bw,h-y); g.fillRect(x+bw*.65,y-25,7,27);
        g.beginPath();g.moveTo(x-3,y);g.lineTo(x+bw*.52,y-rand()*49);g.lineTo(x+bw+3,y);g.fill();
        for(let xx=x+6;xx<x+bw-7;xx+=12)for(let yy=y+10;yy<h;yy+=20)if(rand()<.56){
          g.fillStyle=rand()>.33?'#ffcc8a':'#788aca';g.globalAlpha=.38+rand()*.62;g.fillRect(xx,yy,5,9);
        }
        g.globalAlpha=1;x+=bw;
      }
    });
    var signTex = canvasTex(720, 200, function (g, w, h) {
      g.fillStyle = "#1f383a"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(255,205,140,.5)"; g.lineWidth = 3; g.strokeRect(12, 12, w - 24, h - 24);
      g.fillStyle = "#ffd9a0"; g.textAlign = "center";
      g.font = "600 74px Georgia, 'Songti SC', serif";
      g.shadowColor = "rgba(255,190,100,.8)"; g.shadowBlur = 22;
      g.fillText("星 光 咖 啡 馆", w / 2, 102);
      g.shadowBlur = 0; g.fillStyle = "rgba(255,217,160,.62)";
      g.font = "26px Georgia, serif"; g.fillText("S T A R L I G H T   C A F E", w / 2, 156);
    });
    var clockTex = canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = "#f7ecd4"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
      g.strokeStyle = "#c9b995"; g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
      g.fillStyle = "#5a3a24"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "600 30px Georgia, serif";
      g.fillText("XII", 128, 36); g.fillText("III", 222, 128);
      g.fillText("VI", 128, 222); g.fillText("IX", 34, 128);
      for (var i = 0; i < 12; i++) {
        var a = i * Math.PI / 6;
        g.save(); g.translate(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96);
        g.rotate(a); g.fillRect(-2, -8, 4, 16); g.restore();
      }
    });
    var artTex = canvasTex(256, 320, function (g, w, h) {
      var grad = g.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#2c2140"); grad.addColorStop(1, "#4a2c44");
      g.fillStyle = grad; g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(255,246,221,.9)";
      for (var i = 0; i < 40; i++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1.6, 0, 7); g.fill(); }
      g.fillStyle = "rgba(255,183,213,.85)";
      g.beginPath(); g.ellipse(92, 140, 52, 78, -0.6, 0, 7); g.fill();
      g.beginPath(); g.ellipse(164, 140, 52, 78, 0.6, 0, 7); g.fill();
      g.fillStyle = "rgba(201,139,216,.8)";
      g.beginPath(); g.ellipse(100, 216, 38, 52, 0.5, 0, 7); g.fill();
      g.beginPath(); g.ellipse(156, 216, 38, 52, -0.5, 0, 7); g.fill();
      g.strokeStyle = "#2a1a2e"; g.lineWidth = 7; g.lineCap = "round";
      g.beginPath(); g.moveTo(128, 96); g.lineTo(128, 238); g.stroke();
    });
    function radialTex(inner, outer) {
      return canvasTex(128, 128, function (g) {
        var grad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
        grad.addColorStop(0, inner); grad.addColorStop(1, outer);
        g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
      });
    }
    var spriteTex = radialTex("rgba(255,240,214,1)", "rgba(255,240,214,0)");
    var shadowTex = radialTex("rgba(0,0,0,.62)", "rgba(0,0,0,0)");

    function mat(color, rough, extra) {
      var m = new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? 0.82 : rough, metalness: 0.04 });
      if (extra) for (var k in extra) m[k]?.isColor ? m[k].set(extra[k]) : m[k] = extra[k];
      return m;
    }
    function box(parent, w, h, d, material, x, y, z, shadow) {
      var mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = shadow !== false; mesh.receiveShadow = true;
      parent.add(mesh); return mesh;
    }
    function cyl(parent, rt, rb, h, material, x, y, z, seg) {
      var mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 20), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true; mesh.receiveShadow = true;
      parent.add(mesh); return mesh;
    }
    var woodDark = mat(0x4a2e1e, 0.78), woodMid = mat(0x6e482a, 0.72), woodLight = mat(0x8a5f33, 0.7);
    var cream = mat(0xefe3cf, 0.5), brass = mat(0xb08a4a, 0.35, { metalness: 0.75 });

    /* 地板与地毯 */
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 7.6),
      new THREE.MeshStandardMaterial({ map: woodTex, color: 0xc5a68d, roughness: 0.62, metalness: 0.05 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0.4);
    floor.receiveShadow = true; scene.add(floor);
    /* 墙面与墙裙 */
    var wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.94 });
    var backWall = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 3.7), wallMat);
    backWall.position.set(0, 1.85, -3.2); backWall.receiveShadow = true; scene.add(backWall);
    [-4.2, 4.2].forEach(function (x) {
      var side = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.7), wallMat);
      side.position.set(x, 1.85, 0.4); side.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2;
      side.receiveShadow = true; scene.add(side);
    });
    var wainsMat = mat(0x2e1d33, 0.88);
    box(scene, 8.4, 0.92, 0.06, wainsMat, 0, 0.46, -3.16, false);
    box(scene, 8.4, 0.07, 0.09, woodLight, 0, 0.95, -3.15, false);
    box(scene, 0.06, 0.92, 7.6, wainsMat, -4.16, 0.46, 0.4, false);
    box(scene, 0.09, 0.07, 7.6, woodLight, -4.15, 0.95, 0.4, false);

    /* 拱形窗：星空月亮屋顶，窗帘轻轻飘 */
    var winGroup = new THREE.Group(); winGroup.position.set(2.12, 2.01, -3.14); scene.add(winGroup);
    function archShape(w, h) {
      let s=new THREE.Shape(),r=w/2,t=h/2;s.moveTo(-r,-t);s.lineTo(-r,t);s.lineTo(r,t);s.lineTo(r,-t);s.closePath();return s;
    }
    var skyShape = archShape(1.34, 2.18);
    var skyMat = new THREE.MeshBasicMaterial({ map: skyTex });
    skyTex.repeat.set(1 / 1.34, 1 / 2.18); skyTex.offset.set(0.5, 0.5);
    var sky = new THREE.Mesh(new THREE.ShapeGeometry(skyShape, 24), skyMat);
    sky.position.z = -0.02; winGroup.add(sky);
    var frameShape = archShape(1.56, 2.4);
    frameShape.holes.push(archShape(1.34, 2.18));
    var frame = new THREE.Mesh(
      new THREE.ExtrudeGeometry(frameShape, { depth: 0.1, bevelEnabled: false, curveSegments: 24 }),
      woodDark);
    frame.castShadow = true; winGroup.add(frame);
    box(winGroup, 0.055, 2.18, 0.05, woodDark, 0, 0, 0.05, false);
    box(winGroup, 1.34, 0.055, 0.05, woodDark, 0, 0.12, 0.05, false);
    box(winGroup, 1.8, 0.09, 0.24, woodMid, 0, -1.24, 0.08);
    var rod = cyl(winGroup, 0.028, 0.028, 2.15, brass, 0, 1.34, 0.16);
    rod.rotation.z = Math.PI / 2;
    [-1.08, 1.08].forEach(function (x) {
      var finial = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), brass);
      finial.position.set(x, 1.34, 0.16); winGroup.add(finial);
    });
    var curtainTex = canvasTex(128, 128, function (g, w, h) {
      for (var x = 0; x < w; x += 16) {
        g.fillStyle = "#fff3df"; g.fillRect(x, 0, 9, h);
        g.fillStyle = "#eadfc9"; g.fillRect(x + 9, 0, 7, h);
      }
    });
    curtainTex.wrapS = THREE.RepeatWrapping; curtainTex.repeat.set(2, 1);
    var curtains = [];
    [-0.82, 0.82].forEach(function (x, idx) {
      var geo = new THREE.PlaneGeometry(0.52, 2.5, 65, 38);
      var posAttr = geo.attributes.position;
      for (var i = 0; i < posAttr.count; i++) {
        var px = posAttr.getX(i), py = posAttr.getY(i);
        let k=Math.exp(-Math.pow((py+.25)/.57,2));
          posAttr.setX(i,px*(1.18-.65*k)+Math.sign(x)*.097*k);
          posAttr.setZ(i,Math.sin(px*56+.78*py)*(.051-.018*k));
      }
      geo.computeVertexNormals();
      var pivot = new THREE.Group(); pivot.position.set(x, 1.32, 0.17);
      var cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        map: curtainTex, roughness: 0.92, side: THREE.DoubleSide }));
      cloth.position.y = -1.25; cloth.castShadow = true;
      pivot.add(cloth); winGroup.add(pivot);
      curtains.push({ pivot: pivot, phase: idx * 2.1 });
    });
    var tailTex=canvasTex(128,16,(g,w,h)=>{let grad=g.createLinearGradient(0,0,127,0);grad.addColorStop(0,"#ffdcbf");grad.addColorStop(1,"#fff0");g.fillStyle=grad;g.beginPath();g.moveTo(0,0);g.lineTo(128,8);g.lineTo(0,16);g.fill()});
    var shooting = new THREE.Mesh(new THREE.PlaneGeometry(0.53, 0.017),
      new THREE.MeshBasicMaterial({ color: 0xfff6dd, map:tailTex, transparent: true, opacity: 0, depthWrite: false }));
    shooting.position.set(0.35, 0.75, 0.01); shooting.rotation.z = .42; winGroup.add(shooting);

    /* 招牌、挂画、挂钟 */
    box(scene, 1.53, 0.46, 0.06, woodDark, -2.14, 2.614, -2.78);
    var sign = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.405),
      new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(-2.14, 2.614, -2.737); scene.add(sign);
    [[-.065, 1.69]].forEach(function (p) {
      box(scene, 0.46, 0.58, 0.045, woodLight, p[0], p[1], -3.15);
      var art = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.5),
        new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.85 }));
      art.position.set(p[0], p[1], -3.12); scene.add(art);
    });
    var clockGroup = new THREE.Group(); clockGroup.position.set(-0.30, 2.48, -3.13); scene.add(clockGroup);
    var clockBody = cyl(clockGroup, 0.36, 0.36, 0.07, woodDark, 0, 0, 0, 36);
    clockBody.rotation.x = Math.PI / 2;
    var clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.325, 36),
      new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.6 }));
    clockFace.position.z = 0.04; clockGroup.add(clockFace);
    function clockHand(len, wid, color, z) {
      var pivot = new THREE.Group(); pivot.position.z = z;
      var hand = box(pivot, wid, len, 0.008, mat(color, 0.5), 0, len / 2 - 0.03, 0, false);
      hand.castShadow = false;
      clockGroup.add(pivot); return pivot;
    }
    var hourHand = clockHand(0.17, 0.028, 0x3c2513, 0.05);
    var minHand = clockHand(0.25, 0.02, 0x3c2513, 0.056);
    var secHand = clockHand(0.28, 0.008, 0xb04a5e, 0.062);
    var pin = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), brass);
    pin.position.z = 0.065; clockGroup.add(pin);

    /* 吧台、层架、杯子、蛋糕罩、蜡烛 */
    var counter = new THREE.Group(); counter.position.set(-2.26, 0, -2.62); scene.add(counter);
    box(counter, 2.7, 1.02, 0.85, woodDark, 0, 0.51, 0);
    box(counter, 2.9, 0.08, 1.0, woodMid, 0, 1.06, 0);
    [-0.88, 0, 0.88].forEach(function (x) {
      box(counter, 0.72, 0.72, 0.04, mat(0x673e37, 0.85), x, 0.5, 0.44, false);
      box(counter, 0.6, 0.6, 0.02, mat(0x885742, 0.85), x, 0.5, 0.46, false);
    });
    var domeBase = cyl(counter, 0.3, 0.34, 0.05, cream, -0.78, 1.13, 0, 26);
    cyl(counter, 0.2, 0.22, 0.16, mat(0xf3d9c8, 0.6), -0.78, 1.23, 0, 26);
    cyl(counter, 0.205, 0.205, 0.045, mat(0xe88ca0, 0.55), -0.78, 1.33, 0, 26);
    var dome = new THREE.Mesh(new THREE.SphereGeometry(0.29, 26, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xdfeaf2, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.26, depthWrite: false }));
    dome.position.set(-0.78, 1.15, 0); dome.renderOrder = 3; counter.add(dome);
    var flames = [];
    [[0.55, 0.2], [0.78, -0.12], [0.98, 0.16]].forEach(function (p, i) {
      var hgt = 0.16 + (i % 2) * 0.09;
      cyl(counter, 0.035, 0.04, hgt, cream, p[0], 1.1 + hgt / 2, p[1], 12);
      var flame = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffc46b }));
      flame.scale.set(0.75, 1.7, 0.75);
      flame.position.set(p[0], 1.16 + hgt, p[1]); counter.add(flame);
      var glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: spriteTex, color: 0xffb46b, transparent: true, opacity: 0.55, depthWrite: false }));
      glowSprite.scale.set(0.34, 0.34, 1);
      glowSprite.position.copy(flame.position); counter.add(glowSprite);
      flames.push({ flame: flame, glow: glowSprite, phase: i * 1.7 });
    });
    
    // 车削剖面采用半径与高度坐标，铜线和木材分离，曲线保持真实厚度
    const gold=mat(0xf3bf77,.29,{metalness:.54,emissive:0x774722}), teal=mat(0x28606c,.22,{metalness:.25}),wine=mat(0x87374e,.76);
    const grain=woodTex.clone();grain.repeat.set(.74,.65);grain.needsUpdate=true;
    [woodDark,woodMid,woodLight].forEach((m,i)=>{m.map=grain;m.color.setHex([0x936858,0xd19d7f,0xffedcf][i]);m.roughness=.44});
    const mesh=(parent,g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);parent.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
    function turn(p,x,y,z,m,profile,n=44){
      let pts=[];for(let i=0;i<profile.length;i+=2)pts.push(new THREE.Vector2(profile[i],profile[i+1]));
      return mesh(p,new THREE.LatheGeometry(pts,n),m,x,y,z);
    }
    function rail(p,x,y,z,r,t,m=gold){
      let o=mesh(p,new THREE.TorusGeometry(r,t,8,56),m,x,y,z);o.rotation.x=Math.PI/2;return o;
    }
    function sweep(p,pts,r,m=gold,n=28){
      let path=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v)));
      return mesh(p,new THREE.TubeGeometry(path,n,r,10,false),m,0,0,0)
    }
    function oval(p,x,y,z,rx,ry,rz,m){
      let o=mesh(p,new THREE.SphereGeometry(1,26,16),m,x,y,z);o.scale.set(rx,ry,rz);return o;
    }
    function spindle(p,x,y,z,h,r){
      let post=turn(p,x,y,z,woodMid,[0,0,.85,0,.91,.027,.83,.068,.57,.12,.56,.19,.87,.23,.95,.27,.83,.31,.66,.36,.62,.55,.76,.7,1,.755,.98,.82,.81,.84,.8,1,0,1],22);
      post.scale.set(r,h,r);rail(p,x,y+.81*h,z,r,.004);rail(p,x,y+.07*h,z,r*.78,.004);
    }
    function chairHD(c){
      let p=new THREE.Group(),velvet=mat(c,.83);
      for(let i of [-1,1]){
        for(let j of [-1,1])spindle(p,i*.216,0,j*.199,.554,.037);
        sweep(p,[[i*.216,.51,-.199],[i*.238,.75,-.245],[i*.245,1.03,-.302],[i*.237,1.166,-.30]],.032,woodMid);
        oval(p,i*.237,1.18,-.30,.042,.053,.042,gold);
        sweep(p,[[i*.216,.193,-.199],[i*.222,.18,0],[i*.216,.193,.199]],.013,woodLight);
      }
      let seat=turn(p,0,0,0,woodMid,[0,.504,.243,.504,.252,.513,.261,.52,.272,.54,.294,.546,.301,.558,.301,.57,.293,.581,0,.582]);seat.scale.z=.94;
      rail(p,0,.555,0,.3,.005).scale.y=.94;
      oval(p,0,.585,0,.286,.066,.262,velvet);
      rail(p,0,.594,0,.284,.004,woodLight).scale.y=.92;
      for(let i of [-1,0,1]){
        let x=.12*i;
        sweep(p,[[x,.56,-.23],[x*.91,.74,-.257],[x*1.04,.92,-.30],[x,1.09,-.314]],.015,woodLight);
      }
      for(let j of [0,.082])sweep(p,[[-.24,1.05+j,-.3],[-.13,1.113+j,-.326],[0,1.14+j,-.34],[.13,1.113+j,-.326],[.24,1.05+j,-.3]],.027,woodMid);
      oval(p,0,1.126,-.315,.219,.112,.038,velvet);
      for(let k=-5;k<=5;k++)oval(p,k*.036,1.142-.04*Math.pow(k/5,2),-.278,.006,.006,.006,gold);
      return p
    }
    function pedestal(p,x,z,s){
      let g=new THREE.Group();p.add(g);g.position.set(x,0,z);g.scale.set(s,1,s);
      turn(g,0,0,0,woodMid,[0,.006,.315,.006,.332,.014,.337,.034,.323,.05,.275,.06,.235,.08,.148,.102,.112,.138,.09,.181,.087,.226,.11,.248,.114,.268,.095,.293,.071,.308,.067,.455,.08,.52,.116,.538,.121,.561,.104,.582,.115,.603,.204,.637,0,.64]);
      for(let [y,r] of [[.038,.334],[.091,.187],[.268,.114],[.543,.12]])rail(g,0,y,0,r,.007);
      return g
    }
    function marbleTable(p){
      pedestal(p,0,0,1);
      turn(p,0,0,0,woodMid,[0,.616,.21,.616,.228,.64,.25,.678,.46,.691,.49,.698,.498,.718,.55,.721,.565,.728,.569,.754,.56,.773,.548,.777,0,.777],84);
      let disk=cyl(p,.547,.547,.006,woodLight,0,.777,0,84);
      for(let [y,r] of [[.745,.57],[.698,.48],[.78,.519],[.78,.497]])rail(p,0,y,0,r,.004);
      turn(p,.16,0,.1,cream,[0,.781,.08,.781,.13,.798,.13,.803,.095,.795,0,.795]);
      turn(p,.16,0,.1,cream,[0,.796,.045,.796,.04,.803,.052,.815,.069,.837,.078,.88,.072,.881,.063,.841,.042,.819,0,.814]);
      cyl(p,.069,.068,.006,mat(0x733516,.09),.16,.873,.1,48);rail(p,.16,.88,.1,.075,.003);rail(p,.16,.803,.1,.127,.0025);
      sweep(p,[[.225,.868,.1],[.269,.872,.1],[.272,.844,.1],[.214,.82,.1]],.008,cream);
    }
    function fixture(p,h){
      let m=teal.clone();m.side=THREE.DoubleSide;
      turn(p,0,-h,0,m,[.265,-.265,.272,-.256,.267,-.246,.24,-.23,.228,-.201,.2,-.143,.159,-.107,.094,-.086,.077,-.075,.066,-.044,.053,-.035,.046,-.007,.026,.012,.016,.066,0,.073],72);
      for(let [y,r] of [[-.255,.272],[-.225,.238],[-.082,.089],[-.04,.064],[.012,.035]])rail(p,0,-h+y,0,r,.006);
      let lit=new THREE.MeshBasicMaterial({color:0xffdd93});let lens=oval(p,0,-h-.254,0,.25,.046,.25,lit);lens.castShadow=false;
      return lens
    }
    // 铜条、护墙板、浮雕窗棂
    for(let j=-5;j<=5;j++){
      let x=j*.75;
      box(scene,.713,.74,.04,woodDark,x,.475,-3.10);
      box(scene,.65,.66,.04,woodMid,x,.475,-3.078);
      box(scene,.616,.615,.04,woodDark,x,.475,-3.057);
    }
    for(let y of [.06,.88,.968])box(scene,8.4,.022,.115,gold,0,y,-3.094);
    for(let [x,y] of [[-.335,.11],[.335,.11]])box(winGroup,.016,.94,.036,brass,x,-.35,.034);
    for(let y of [-.53])box(winGroup,1.31,.018,.038,brass,0,y,.046);
    for(let x of [-.337,.337])box(winGroup,.017,1.04,.04,woodMid,x,.601,.047);
    box(winGroup,1.32,.025,.045,woodMid,0,.594,.049);
    for(let c of curtains){
      let side=Math.sign(c.pivot.position.x);
      for(let y of [-1.48,-1.52])rail(c.pivot,side*.095,y,0,.157,.011).scale.y=.55;
      sweep(c.pivot,[[0,-1.48,.07],[side*.079,-1.6,.15],[side*.014,-1.84,.13]],.009);
      turn(c.pivot,side*.014,-1.88,.13,gold,[.038,-.09,.031,-.033,.014,0,.025,.019,.013,.045,0,.049],18);
    }
    for(let i of [-.88,0,.88]){
      for(let j of [-1,1])box(counter,.017,.685,.016,gold,i+j*.332,.5,.49);
      for(let j of [-1,1])box(counter,.68,.017,.016,gold,i,.5+j*.337,.49);
      let badge=mesh(counter,new THREE.TorusGeometry(.11,.009,8,36),gold,i,.5,.49);
      for(let k of [-1,1])oval(counter,i,.5,.49,.019,.084,.012,gold).rotation.z=k*.76;
    }
    box(counter,2.91,.026,.067,gold,0,1.032,.475);

    for(let z of [-.2,.2])for(let x of [-.14,.14])oval(counter,x-.78,1.368,z*.52,.041,.044,.041,mat(0xbf2948));
    rail(counter,-.78,1.15,0,.27,.008);
    oval(counter,-.78,1.432,0,.04,.032,.04,gold);

    [-0.75, 0.55].forEach(function (x) {
      pedestal(scene,x-2.26,-1.78,.71);
      oval(scene,x-2.26,.675,-1.78,.256,.065,.256,wine);
      rail(scene,x-2.26,.666,-1.78,.255,.006);
      rail(scene,x-2.26,.26,-1.78,.174,.012);
      for(let a=0;a<4;a++)sweep(scene,[[x-2.26,.26,-1.78],[x-2.26+Math.cos(a*1.571)*.174,.26,-1.78+Math.sin(a*1.571)*.174]],.007);
    });

    /* 圆桌、红茶、桌边椅 */
    var tableGroup = new THREE.Group(); tableGroup.position.set(1.85, 0, -0.85); scene.add(tableGroup);
    marbleTable(tableGroup);
    box(tableGroup, 0.3, 0.045, 0.22, mat(0x5e4468, 0.8), -0.22, 0.8, -0.12).rotation.y = 0.4;
    box(tableGroup, 0.26, 0.04, 0.19, mat(0x8e4457, 0.8), -0.22, 0.842, -0.12).rotation.y = 0.18;
    var herChair = chairHD(0x37645b);
    herChair.position.set(CHAIR_SEAT.x, 0, CHAIR_SEAT.z - 0.04);
    herChair.rotation.y = .58;
    scene.add(herChair);
    var sideChair = chairHD(0x37645b);
    sideChair.position.set(-2.85, 0, -0.8); sideChair.rotation.y = Math.PI / 2 - 0.25;
    scene.add(sideChair);
    var sideChair2 = chairHD(0x396955);
    sideChair2.position.set(-1.95, 0, -1.85); sideChair2.rotation.y = 0.15;
    scene.add(sideChair2);

    /* 绿植与落地灯 */
    var plant = new THREE.Group(); plant.position.set(2.43, 0, 0.52); scene.add(plant);
    var floorLamp = new THREE.Group(); floorLamp.position.set(2.34, 0, 0.29); scene.add(floorLamp);
    cyl(floorLamp, 0.2, 0.24, 0.04, woodDark, 0, 0.02, 0, 18);
    cyl(floorLamp, 0.025, 0.025, 1.5, brass, 0, 0.78, 0, 10);
    var lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.27, 0.34, 22, 1, true),
      mat(0xf3d9ae, 0.9, { side: THREE.DoubleSide, emissive: 0xffb46b, emissiveIntensity: 0.35 }));
    lampShade.position.y = 1.62; floorLamp.add(lampShade);

    /* 吊灯 */
    var pendants = [];
    [[-2.89, -1.65, 1.16], [0.58, -1.85, 1.00], [2.94, -1.8, 1.16]].forEach(function (p, i) {
      var pivot = new THREE.Group(); pivot.position.set(p[0], 3.7, p[1]); scene.add(pivot);
      cyl(pivot, 0.012, 0.012, p[2], mat(0x1c1218, 0.6), 0, -p[2] / 2, 0, 6).castShadow = false;
      let lens=fixture(pivot,p[2]);
      var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 14),
        new THREE.MeshBasicMaterial({ color: 0xffe2ae }));
      bulb.position.y = -p[2] - 0.3; pivot.add(bulb);
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: spriteTex, color: 0xffc46b, transparent: true, opacity: 0.5, depthWrite: false }));
      glow.scale.set(0.95, 0.95, 1); glow.position.copy(bulb.position); pivot.add(glow);
      pendants.push({ lens:lens, pivot: pivot, bulb: bulb, glow: glow, phase: i * 2.3 });
    });

    /* 灯光：暖吊灯主光带阴影，窗外月光补冷色 */
    var hemi = new THREE.HemisphereLight(0xffeadf, 0x897493, 0.55); scene.add(hemi);
    var ambient = new THREE.AmbientLight(0xffd9b0, 0.22); scene.add(ambient);
    var spot = new THREE.SpotLight(0xffc98a, 60, 14, 1.08, 0.9, 1.6);
    spot.position.set(-0.52, 3.47, 0.5);
    spot.castShadow = true;
    spot.shadow.mapSize.set(1536,1536);
    spot.shadow.bias = -0.0004;
    spot.target.position.set(0, 0, 0.25);
    scene.add(spot); scene.add(spot.target);
    var pointA = new THREE.PointLight(0xffb46b, 7, 9, 1.9); pointA.position.set(-1.7, 2.28, -1.7); scene.add(pointA);
    var pointB = new THREE.PointLight(0xffb46b, 7, 9, 1.9); pointB.position.set(2.05, 2.6, -1.8); scene.add(pointB);
    var moonLight = new THREE.DirectionalLight(0x8bb0ff, 0.55);
    moonLight.position.set(2.2, 2.7, -2.9);
    moonLight.target.position.set(0.6, 0, 1.2);
    scene.add(moonLight); scene.add(moonLight.target);

    /* 茶气与光尘粒子 */
    function makePoints(count, size, color, opacity, additive) {
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
      var material = new THREE.PointsMaterial({
        size: size, map: spriteTex, color: color, transparent: true, opacity: opacity,
        depthWrite: false, sizeAttenuation: true,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
      var points = new THREE.Points(geo, material);
      points.frustumCulled = false; scene.add(points);
      return points;
    }
    var steamCount = 34, steam = makePoints(steamCount, 0.1, 0xfff2dd, 0.34, false);
    var steamData = [];
    for (var si = 0; si < steamCount; si++) steamData.push({ t: Math.random(), sway: Math.random() * 7 });
    var dustCount = 130, dust = makePoints(dustCount, 0.035, 0xffe2ae, 0.5, true);
    var dustData = [];
    for (var di = 0; di < dustCount; di++) {
      dustData.push({
        x: -3.4 + Math.random() * 6.8, y: 0.3 + Math.random() * 2.7,
        z: -2.8 + Math.random() * 4.4, phase: Math.random() * 7, speed: 0.4 + Math.random() * 0.7 });
    }

    /* 夏目脚下的站位影 */
    var blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; blob.renderOrder = 2;
    scene.add(blob);

    function resize() {
      renderer.shadowMap.needsUpdate=true;var w = stage.clientWidth || 1, h = stage.clientHeight || 1;
      var aspect = w / h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, aspect < 0.8 ? 1.35 : 1.7));
      renderer.setSize(w, h);
      camera.aspect = aspect;
      camera.fov = aspect < .8 ? 52 : h<610 ? 49 : 42;
      var fitWidth = aspect >= 1 ? 5.4 : 3.3;
      camDist = (fitWidth / 2) / (Math.tan(camera.fov * Math.PI / 360) * aspect);
      camDist = aspect<.8 ? 4.25 : 4.68;
      petScale = aspect<.8?1.12:1.09;
      camTarget.y = aspect < .8 ? (h<680?.67:.87) : (h<610?.87:1.02);
      walkMaxZ = aspect < .8 ? .14 : .26;
      walkHalfX = Math.max(.24,Math.min(1.64, aspect*1.52-.48));
      herChair.scale.setScalar(petScale);
      var narrow=aspect<.87;
      CHAIR_SEAT.x=narrow?Math.min(.04,walkHalfX-.30):.78;
      CHAIR_FRONT.x=CHAIR_SEAT.x+.27;
      herChair.position.x=CHAIR_SEAT.x;
      winGroup.position.x=narrow?.76:2.12;winGroup.position.z=narrow?-2.846:-3.14;
      winGroup.scale.x=narrow?.87:1.53;
      clockGroup.scale.setScalar(narrow?.79:1);clockGroup.position.z=narrow?-2.90:-3.13;clockGroup.position.y=narrow?2.6:2.62;clockGroup.position.x=narrow?-.44:-.135;
      floorLamp.position.x=narrow?-.92:-2.36;
      floorLamp.position.z=narrow?-1.55:.14;
      tableGroup.position.x=narrow?1.42:1.85;
      pendants[0].pivot.position.x=narrow?-1.42:-1.02;
      pendants[1].pivot.position.x=narrow?1.42:.865;
      camera.updateProjectionMatrix();
    }
    resize();

    var projV = new THREE.Vector3();
    function project(x, y, z) {
      projV.set(x, y, z).project(camera);
      return {
        x: (projV.x * 0.5 + 0.5) * stage.clientWidth,
        y: (-projV.y * 0.5 + 0.5) * stage.clientHeight
      };
    }
    var raycaster = new THREE.Raycaster();
    var floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    var hitV = new THREE.Vector3();
    function floorHit(clientX, clientY) {
      var rect = stage.getBoundingClientRect();
      var ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(floorPlane, hitV)) return { x: hitV.x, z: hitV.z };
      return null;
    }

    /* 星窗与悬挂的黄铜星饰 */
    var twinkle = makePoints(42,.06,0xfff5d8,.95,true);
    winGroup.add(twinkle);
    twinkle.geometry.setAttribute('intensity',new THREE.BufferAttribute(new Float32Array(42),1));
    twinkle.material.onBeforeCompile=shader=>{
      shader.vertexShader='attribute float intensity;varying float vSpark;\n'+shader.vertexShader.replace('void main() {','void main() { vSpark=intensity;');
      shader.fragmentShader='varying float vSpark;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=vSpark;\n#include <opaque_fragment>')
    };
    var sparks=Array.from({length:42},()=>[Math.random()*1.14-.57,Math.random()*1.42-.61,Math.random()*7]);
    var warm=new THREE.PointLight(0xffb869,2,3.5);scene.add(warm);
    var halo=new THREE.Sprite(new THREE.SpriteMaterial({map:spriteTex,color:0xffac58,depthWrite:false,transparent:true,opacity:.58,blending:THREE.AdditiveBlending}));
    halo.position.set(0,1.58,.15);halo.scale.set(1.65,1.65,1);floorLamp.add(halo);
    let ring=(p,x,y,z,r,th,m)=>{let a=new THREE.Mesh(new THREE.TorusGeometry(r,th,6,24),m);a.position.set(x,y,z);p.add(a);return a;};
    
    ring(clockGroup,0,0,.047,.305,.012,brass);

    
    // Porcelain, thrown profiles and reliefs. Each blossom has its own curved petals.
    const leafMat=mat(0x417657,.58,{side:THREE.DoubleSide}),vein=mat(0x86a465,.68),
    jade=mat(0x224e58,.18,{metalness:.12}),milk=mat(0xfff2d9,.23),stem=mat(0x526534,.67);
    let roseTones=[0xb3234a,0xe94871,0xff92a2,0xffc4af,0xffe3bf,0xefad76].map(c=>mat(c,.55,{side:THREE.DoubleSide}));
    const floral=[leafMat,vein,jade,milk,stem,...roseTones];
    function patch(p,m,nu,nv,shape){
      let geo=new THREE.PlaneGeometry(1,1,nu,nv),v=geo.attributes.position;
      for(let i=0;i<v.count;i++)v.setXYZ(i,...shape((i%(nu+1))/nu,Math.floor(i/(nu+1))/nv));
      geo.computeVertexNormals();return mesh(p,geo,m,0,0,0)
    }
    function leaf(parent,at,a,length,width,rise,curve){
      let b=new THREE.Group();parent.add(b);b.position.set(...at);b.rotation.y=-a;
      let path=(u,v)=>[length*v,rise*v+curve*Math.sin(Math.PI*v)+Math.abs(u)*.15*width*Math.sin(Math.PI*v),width*u*Math.sin(Math.PI*v)**.8];
      patch(b,leafMat,6,12,(u,v)=>path(2*u-1,v));
      sweep(b,[0,.27,.56,.94].map(v=>path(0,v)),width*.032,vein,10);
    }
    function bloom(p,at,r,tint,tilt,az){
      let b=new THREE.Group();p.add(b);b.position.set(...at);b.rotation.set(tilt,az,.12*Math.cos(az));b.scale.setScalar(r);
      oval(b,0,-.24,0,.53,.31,.53,leafMat);
      for(let j=0;j<5;j++){
        let count=4+j,phase=j*2.399;
        for(let l=0;l<count;l++){
          let a=phase+Math.PI*2*l/count;
          patch(b,roseTones[tint+[0,0,1,1,2][j]],8,6,(u,v)=>{
            let q=2*u-1,f=a+q*4.63/count+.33*v,w=.105+j*.205;
            let R=w*(.27+v*.63+.25*v**5-.12*q*q*v);
            let Y=-.36+v*(1.19-.095*j)-q*q*v*.26+.04*Math.sin(f*6)*v**4+.15*Math.sin(v*Math.PI);
            return [R*Math.cos(f),Y,R*Math.sin(f)]
          })
        }
      }
    }
    function bouquet(p,x,y,z,size,dark,full){
      let b=new THREE.Group();p.add(b);b.scale.setScalar(size);b.position.set(x,y,z);
      turn(b,0,0,0,dark?jade:milk,[.001,.002,.076,.002,.084,.009,.082,.02,.068,.027,.07,.041,.088,.056,.106,.079,.116,.11,.117,.141,.107,.165,.091,.184,.062,.205,.047,.226,.045,.26,.057,.275,.055,.283,.045,.283,.039,.276,.036,.236,.001,.226],72);
      for(let [h,r] of [[.012,.085],[.039,.071],[.071,.103],[.188,.087],[.255,.045],[.28,.056]])rail(b,0,h,0,r,.0035);
      for(let j=0;j<16;j++){
        let a=2*Math.PI*j/16,pts=[];
        for(let i=0;i<=8;i++){
          let f=a+i*Math.PI/64,r=.1178-.005*Math.cos(i*Math.PI/4);
          pts.push([Math.sin(f)*r,.129+.023*Math.cos(i*Math.PI/4),Math.cos(f)*r])
        }
        sweep(b,pts,.0024,gold,10);
        oval(b,.117*Math.sin(a),.12,.117*Math.cos(a),.004,.011,.004,gold);
      }
      const roses=full?[[0,.56,-.044,.105,0],[-.14,.465,.05,.093,0],[.12,.474,.043,.098,3],[.015,.43,.123,.081,0],[-.105,.563,-.065,.061,3],[.188,.532,-.051,.054,0],[-.206,.523,-.051,.049,3]]:[[0,.493,0,.116,0],[.119,.407,.013,.063,3]];
      for(let [i,[X,Y,Z,r,t]] of roses.entries()){
        sweep(b,[[0,.256,0],[X*.45,.362,Z*.43],[X,Y,Z]],.005,stem,14);
        bloom(b,[X,Y,Z],r,t,.76+(i%4)*.24,i*2.4);
      }
      for(let j=0;j<(full?17:6);j++){
        let a=j*2.399;leaf(b,[.019*Math.cos(a),.304+j%3*.029,.019*Math.sin(a)],a,.154+.083*Math.sin(a*7),.042,.084+.105*Math.cos(a*4),.075)
      }
      if(full)for(let j=0;j<9;j++){
        let a=j*2.399,X=.231*Math.cos(a),Y=.51+.12*Math.sin(a*4),Z=.158*Math.sin(a);
        sweep(b,[[0,.275,0],[X*.72,Y-.128,Z*.54],[X,Y,Z]],.0028,stem,12);
        for(let k=0;k<3;k++)oval(b,X+.019*Math.sin(k*2),Y-.014*k,Z+.009*Math.cos(k),.012,.013,.012,milk);
      }
    }
    bouquet(counter,-.055,1.1,.11,1.14,true,true);
    bouquet(tableGroup,-.125,.782,.245,.71,false,false);
    turn(plant,0,0,0,jade,[0,0,.178,0,.19,.012,.19,.047,.174,.062,.207,.094,.235,.229,.246,.346,.242,.37,.267,.386,.268,.418,.257,.431,.222,.431,.217,.399,0,.39],64);
    for(let [h,r] of [[.041,.191],[.078,.19],[.372,.247],[.409,.269]])rail(plant,0,h,0,r,.009);
    cyl(plant,.223,.221,.012,woodDark,0,.409,0,48);
    for(let j=0;j<23;j++){
      let a=j*2.4,k=j/23,dx=.13*Math.cos(a),dz=.13*Math.sin(a),y=.51+k*.67;
      sweep(plant,[[dx*.23,.4,dz*.23],[dx*.47,.42+k*.42,dz*.47],[dx,y,dz]],.007,stem,11);
      leaf(plant,[dx,y,dz],a,.43-.17*k,.09,.41*k-.23,.14)
    }

    for(let j=0;j<32;j++){
      let a=j*Math.PI/16;
      sweep(floorLamp,[[.27*Math.cos(a),1.45,.27*Math.sin(a)],[.19*Math.cos(a),1.79,.19*Math.sin(a)]],.003,gold,2);
    }
    rail(floorLamp,0,1.45,0,.27,.011);rail(floorLamp,0,1.79,0,.19,.009);
    turn(floorLamp,0,0,0,woodMid,[0,0,.23,.015,.22,.045,.165,.072,.082,.091,.057,.145,.03,.159,0,.164]);

    
    // Timber frame, cream plaster, built-in crockery cupboard and window bench.
    const pine=mat(0x326059,.84),linen=mat(0xd8b782,.89);
    for(const x of [-3.69,-.77,.63,3.67]){
      box(scene,.125,3.58,.18,woodMid,x,1.81,-3.038);
      for(let h of [.19,.98,2.98,3.21])box(scene,.189,.079,.207,woodLight,x,h,-3.019)
    }
    for(let z of [-3.02,-1.1,1.1])box(scene,8.4,.184,.206,woodMid,0,3.22,z);
    for(let x of [-3.9,-2.26,0,2.26,3.9])box(scene,.15,.182,8,woodMid,x,3.31,.5);
    box(scene,8.4,.05,8,linen,0,3.43,.5);
    box(scene,8.4,.12,.13,woodLight,0,3.05,-3.1);
    box(scene,.075,.91,7.6,woodDark,4.14,.46,.4);
    box(scene,.105,.08,7.6,woodLight,4.13,.95,.4);
    for(let x of [-3.61,-2.285,-.965]){
      box(scene,.083,1.92,.33,woodMid,x,2.02,-2.962);
      box(scene,.116,1.93,.046,woodLight,x,2.02,-2.79)
    }
    for(let j=0;j<9;j++){
      let x=-3.435+j*.282+(j>3?.082:0);
      if(j===4)continue;
      turn(scene,x,2.07,-2.86,j%3===1?teal:cream,[0,0,.062,0,.068,.019,.068,.201,.073,.209,.075,.221,0,.221],30);
      rail(scene,x,2.277,-2.86,.072,.006);rail(scene,x,2.104,-2.86,.069,.004);
      oval(scene,x,2.30,-2.86,.023,.019,.023,gold);
      oval(scene,x,2.195,-2.803,.038,.047,.012,gold)
    }
    box(scene,2.7,1.94,.055,woodDark,-2.285,2.03,-3.133);
    for(let y of [1.58,2.035,2.40,2.93])box(scene,2.71,.066,.402,woodLight,-2.285,y,-2.96);
    for(let j=0;j<10;j++){
      let x=-3.43+j*.253+(j>=5?.052:0);
      if(j%3===0)turn(scene,x,1.62,-2.878,j%2?cream:teal,[0,0,.081,0,.086,.195,.052,.22,.047,.273,.059,.285,.04,.29,0,.259],28);
      if(j%3!==0)for(let c=0;c<2;c++){
        turn(scene,x,1.62+c*.128,-2.86,cream,[.001,0,.039,0,.05,.017,.079,.069,.082,.112,.074,.111,.062,.057,0,.018],26);
        rail(scene,x,1.732+c*.128,-2.86,.077,.003)
      }
    }
    // Upholstered banquette and square oak tables
    box(scene,2.92,.395,.55,woodMid,2.13,.23,-2.67);
    for(let j=0;j<6;j++){
      let x=.948+j*.474;
      box(scene,.468,.113,.51,pine,x,.48,-2.66);
      box(scene,.468,.56,.115,pine,x,.73,-2.888).rotation.x=-.085;
      oval(scene,x,.812,-2.817,.018,.018,.007,gold)
    }
    function squareTable(x,z){
      let b=new THREE.Group();b.position.set(x,0,z);scene.add(b);
      box(b,1.12,.069,.82,woodLight,0,.744,0);box(b,1.03,.095,.733,woodMid,0,.67,0);
      for(let i of [-1,1])for(let j of [-1,1])spindle(b,.455*i,0,.316*j,.666,.043);
      for(let i of [-1,1]){
        box(b,.346,.005,.243,linen,.29*i,.782,0);
        cyl(b,.084,.073,.018,cream,.29*i,.793,0,28);
        turn(b,.29*i,.804,0,cream,[0,0,.031,0,.055,.072,.046,.074,.042,.031,0,.024],28)
      }
      return b
    }
    let oakTable=squareTable(2.65,-1.94);
    sideChair.position.set(2.76,0,-1.12);sideChair.rotation.y=3.48;
    sideChair2.position.set(3.37,0,-1.98);sideChair2.rotation.y=-1.42;
    let lampOnTable=new THREE.PointLight(0xffc268,1,1.86,2);lampOnTable.position.set(-1.36,1.52,-2.43);scene.add(lampOnTable);
    const lightWash=new THREE.MeshBasicMaterial({map:spriteTex,color:0xffcb79,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false});
    for(let x of [-.94,1.37]){
      const wash=mesh(scene,new THREE.PlaneGeometry(3.3,2.6),lightWash,x,.017,-.68);
      wash.rotation.x=-Math.PI/2;wash.castShadow=false
    }
    let woodBounce=new THREE.PointLight(0xffbe91,1,5,1.9);woodBounce.position.set(-.2,.31,-.48);scene.add(woodBounce);
    const skyBounce=new THREE.PointLight(0x77b4ff,2,5,2);skyBounce.position.set(1.84,1.82,-2.21);scene.add(skyBounce);
    // Six diffuse patches, one reflection from the walls, oak and plaster ceiling.
    const reflectedColor=new THREE.Color();const patches=[[-3.95,1.9,-1,1,0,0,0xffc489],[3.95,1.9,-1,-1,0,0,0xc5cfff],[0,.015,-.4,0,1,0,0xc78e6d],[0,3.38,-.6,0,-1,0,0xffeaca],[-2,1.85,-3,0,0,1,0xc89e76],[2,1.85,-3,0,0,1,0xb2daf6]].map(([x,y,z,a,b,c,tint])=>({p:new THREE.Vector3(x,y,z),n:new THREE.Vector3(a,b,c),albedo:new THREE.Color(tint)}));
    let bounceProbe=new THREE.LightProbe(),vTemp=new THREE.Vector3(),basis=new Array(9),energy=new THREE.Color();scene.add(bounceProbe);
    const sources=[pointA,pointB,skyBounce,warm,lampOnTable];
    function radiosity(day){
      bounceProbe.sh.zero();
      for(let q of patches){
        energy.setRGB(0,0,0);
        for(let s of sources){
          vTemp.subVectors(s.position,q.p);let r2=vTemp.lengthSq();
          energy.add(reflectedColor.copy(s.color).multiplyScalar(s.intensity*Math.max(0,q.n.dot(vTemp.normalize()))/(1+r2)))
        }
        energy.multiply(q.albedo);
        THREE.SphericalHarmonics3.getBasisAt(vTemp.copy(q.n).negate(),basis);
        for(let i=0;i<9;i++)bounceProbe.sh.coefficients[i].addScaledVector(vTemp.set(energy.r,energy.g,energy.b),basis[i]*.68)
      }
    }
    const castMap=canvasTex(256,512,()=>{}),castPen=castMap.image.getContext('2d');
    const cast=new THREE.Mesh(new THREE.PlaneGeometry(1.18,1.8),new THREE.MeshBasicMaterial({map:castMap,transparent:true,color:0x180e24,depthWrite:false,opacity:.26}));
    cast.rotation.order='YXZ';cast.rotation.x=-Math.PI/2;cast.renderOrder=1;scene.add(cast);
    let shadowTime=-2;

    renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
    // Batch static parts per material, leaving all moving or resizable groups independent.
    function batch(root){
      root.updateMatrixWorld(true);
      const inv=root.matrixWorld.clone().invert(),bins=new Map();
      root.traverse(o=>{
        if(!o.isMesh||![gold,woodLight,woodMid,woodDark,cream,brass,...floral,wine].includes(o.material))return;
        if(root===scene && o.parent!==root)return;
        if(!bins.has(o.material))bins.set(o.material,[]);
        bins.get(o.material).push(o)
      });
      for(let [m,list] of bins){
        if(list.length<3)continue;
        let parts=list.map(o=>o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)));
        let g=new THREE.BufferGeometry(),index=[],offset=0;
        for(let name of ['position','normal','uv']){
          let buffers=parts.map(p=>p.attributes[name].array);
          let arr=new Float32Array(buffers.reduce((a,b)=>a+b.length,0)),i=0;
          for(let b of buffers){arr.set(b,i);i+=b.length}
          g.setAttribute(name,new THREE.BufferAttribute(arr,name==='uv'?2:3))
        }
        for(let p of parts){
          if(p.index)for(let i of p.index.array)index.push(offset+i);
          else for(let i=0;i<p.attributes.position.count;i++)index.push(offset+i);
          offset+=p.attributes.position.count;
        }
        g.setIndex(index);list.forEach(o=>o.parent.remove(o));mesh(root,g,m,0,0,0)
      }
    }
    [oakTable,herChair,sideChair,sideChair2,counter,tableGroup,plant,floorLamp,scene].forEach(batch);

    const dayUniform={value:1};
    const cellLight=`
      vec3 lighting = totalDiffuse / max(diffuseColor.rgb,vec3(.003));
      float lum = dot(lighting,vec3(.26,.59,.15));
      float aa = clamp(fwidth(lum)*.78,.008,.045);
      float band = .15 + .155*smoothstep(.235-aa,.235+aa,lum)
                       + .215*smoothstep(.48-aa,.48+aa,lum)
                       + .235*smoothstep(.77-aa,.77+aa,lum)
                       + .205*smoothstep(1.16-aa,1.16+aa,lum);
      vec3 chroma=mix(vec3(.59,.63,.91),vec3(1.08,.98,.84),smoothstep(.08,.91,lum));
      vec3 flatLight=band*chroma*(.44+.56*uDay);
      vec3 outgoingLight=diffuseColor.rgb*mix(flatLight,min(lighting,vec3(1.25)),.24) + totalEmissiveRadiance*.39;
      float contour = abs(dot(normal,normalize(vViewPosition)));
      outgoingLight*=mix(.59,1.,smoothstep(.045,.17,contour));
    `;
    function cel(shader){
      shader.uniforms.uDay=dayUniform;
      shader.fragmentShader='uniform float uDay;\n'+shader.fragmentShader.replace('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;',cellLight)
    }
    scene.traverse(o=>{
      if(!o.material?.isMeshStandardMaterial)return;
      o.material.roughness=1;o.material.metalness=0;o.material.onBeforeCompile=cel;
    });
    // Depth discontinuities give the same fine, warm ink contour to every visible surface.
    let bufferSize=new THREE.Vector2();renderer.getDrawingBufferSize(bufferSize);
    const paper=new THREE.WebGLRenderTarget(bufferSize.x,bufferSize.y,{depthTexture:new THREE.DepthTexture(bufferSize.x,bufferSize.y),samples:innerWidth<730?0:2});
    const pass=new THREE.Scene(),flatCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    const inkMat=new THREE.ShaderMaterial({
      depthTest:false,depthWrite:false,
      uniforms:{paint:{value:paper.texture},zMap:{value:paper.depthTexture},px:{value:new THREE.Vector2()},sun:dayUniform},
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`varying vec2 v;uniform sampler2D paint,zMap;uniform vec2 px;uniform float sun;
      float z(vec2 p){return .1/(1.-texture2D(zMap,p).r*.9975);}
      void main(){
        vec2 x=vec2(px.x,0.),y=vec2(0.,px.y);
        float center=z(v);
        float edge=max(abs(z(v+x)+z(v-x)-2.*center),abs(z(v+y)+z(v-y)-2.*center));
        vec3 col=texture2D(paint,v).rgb;
        float strength=smoothstep(.025,.14,edge);
        vec3 avg=(texture2D(paint,v+x).rgb+texture2D(paint,v-x).rgb+texture2D(paint,v+y).rgb+texture2D(paint,v-y).rgb)*.25;
        col=mix(col,avg,.17*strength);
        col=mix(col,vec3(.026,.014,.032)*(.35+.65*sun),strength*.57);
        col+=vec3(.008,.004,.012)*(.38+.62*sun);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
    });
    pass.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),inkMat));
    function inkRender(day){
      dayUniform.value=day;renderer.getDrawingBufferSize(bufferSize);
      if(bufferSize.x!==paper.width||bufferSize.y!==paper.height)paper.setSize(bufferSize.x,bufferSize.y);
      inkMat.uniforms.px.value.set(.74/innerWidth,.74/innerHeight);
      renderer.setRenderTarget(paper);renderer.render(scene,camera);
      renderer.setRenderTarget(null);renderer.render(pass,flatCam)
    }

    var meteorEnd=0;var startTime = performance.now(),prevFrame=startTime;
    function render(now) {
      var t = (now - startTime) / 1000, delta=Math.max(0,Math.min(.1,(now-prevFrame)*.001));prevFrame=now;
      gold.emissiveIntensity=1-.95*nightT;nightT += (nightGoal - nightT) * (1-Math.exp(-delta*1.62));
      var day = 1 - nightT;
      warm.position.copy(floorLamp.position);warm.position.y=1.48;warm.intensity=1.65-.9*nightT;
      sparks.forEach(([x,y,a],i)=>{twinkle.geometry.attributes.position.setXYZ(i,x,y,.003);twinkle.geometry.attributes.intensity.setX(i,.52+.48*Math.sin(t*2.1+a))});
      twinkle.geometry.attributes.intensity.needsUpdate=true;
      twinkle.geometry.attributes.position.needsUpdate=true;
      sign.material.color.setScalar(.12+.88*day);
      hemi.intensity = 0.10 + 0.34 * day;
      ambient.intensity = 0.025 + 0.09 * day;
      spot.intensity = 0.21 + 22 * day;
      pointA.intensity = pointB.intensity = 0.02 + 4.7 * day;
      moonLight.intensity = 0.52 + 0.5 * nightT;
      renderer.toneMappingExposure = 0.83 + 0.36 * day;
      curtains.forEach(function (c) {
        c.pivot.rotation.z = Math.sin(t * 0.9 + c.phase) * 0.035;
        c.pivot.rotation.x = Math.sin(t * 0.7 + c.phase) * 0.02;
      });
      pendants.forEach(function (p) {
        p.lens.material.color.setRGB(day,.75*day,.4*day);p.bulb.material.color.setRGB(day,day*.82,day*.54); p.pivot.rotation.z = Math.sin(t * 0.85 + p.phase) * 0.028;
        p.pivot.rotation.x = Math.cos(t * 0.7 + p.phase) * 0.02;
        p.glow.material.opacity = (0.66 * day) * (0.92 + Math.sin(t * 2.6 + p.phase) * 0.08);
      });
      flames.forEach(function (f) {
        var flick = 0.88 + Math.sin(t * 11 + f.phase) * 0.1 + Math.sin(t * 23 + f.phase * 2) * 0.06;
        f.flame.visible=day>.1; f.flame.scale.set(0.75 * flick, 1.7 * (2 - flick) * 0.62, 0.75 * flick);
        f.glow.material.opacity = (.45 + flick * .26)*day;
      });
      var nowDate = new Date();
      var sec = nowDate.getSeconds() + nowDate.getMilliseconds() / 1000;
      var min = nowDate.getMinutes() + sec / 60;
      var hour = (nowDate.getHours() % 12) + min / 60;
      secHand.rotation.z = -sec / 60 * Math.PI * 2;
      minHand.rotation.z = -min / 60 * Math.PI * 2;
      hourHand.rotation.z = -hour / 12 * Math.PI * 2;
      var sp = steam.geometry.attributes.position;
      for (var i = 0; i < steamCount; i++) {
        var sd = steamData[i];
        sd.t += delta*.29; if (sd.t > 1) sd.t -= 1;
        sp.setXYZ(i,
          tableGroup.position.x+.16 + Math.sin(sd.sway + sd.t * 9) * 0.045 * sd.t,
          0.9 + sd.t * 0.55,
          -0.75 + Math.cos(sd.sway + sd.t * 7) * 0.03 * sd.t);
      }
      sp.needsUpdate = true;
      var dp = dust.geometry.attributes.position;
      for (var j = 0; j < dustCount; j++) {
        var dd = dustData[j];
        dp.setXYZ(j,
          dd.x + Math.sin(t * 0.24 * dd.speed + dd.phase) * 0.22,
          dd.y + Math.sin(t * 0.17 * dd.speed + dd.phase * 2) * 0.14,
          dd.z + Math.cos(t * 0.2 * dd.speed + dd.phase) * 0.16);
      }
      dp.needsUpdate = true;
      var shootCycle = now<meteorEnd?.86+.08*(1-(meteorEnd-now)/1050):(t % 12) / 12;
      if (shootCycle > 0.86 && shootCycle < 0.94) {
        var st = (shootCycle - 0.86) / 0.08;
        shooting.position.set(0.42 - st * 0.85, 0.82 - st * 0.36, 0.01);
        shooting.material.opacity = Math.sin(st * Math.PI) * 0.9;
      } else shooting.material.opacity = 0;
      var idleSway = 0;
      var az = azimuth + idleSway;
      var dist = camDist * zoomScale;
      camera.position.set(
        camTarget.x + Math.sin(az) * Math.cos(elevation) * dist,
        camTarget.y + Math.sin(elevation) * dist,
        camTarget.z + Math.cos(az) * Math.cos(elevation) * dist);
      camera.lookAt(camTarget);
      skyBounce.position.x=winGroup.position.x;skyBounce.intensity=1.75+Math.sin(t*.41)*.08;
      pointA.position.x=-1.7+Math.sin(t*.85)*.048;
      pointB.position.x=1.8+.075*Math.sin(t*.85+2.3);
      woodBounce.intensity=day*.72;lampOnTable.intensity=day*(1.1+.13*Math.sin(t*11));lightWash.opacity=.15*day;
      radiosity(day);
      if(t-shadowTime>(innerWidth<730?.18:.11)){
        shadowTime=t;spot.position.x=-.62+Math.sin(.85*t)*.09;renderer.shadowMap.needsUpdate=true;
        castPen.clearRect(0,0,256,512);castPen.filter='blur(6px)';castPen.drawImage(live2d,0,0,256,541);castMap.needsUpdate=true
      }
      let tilt=Math.atan2(pos.x-spot.position.x,1.82);
      cast.rotation.y=-tilt;cast.position.set(pos.x+.9*Math.sin(tilt),.018,pos.z-.9*Math.cos(tilt));cast.material.opacity=day*(dragging?.085:.24);
      inkRender(day);
    }

    return {
      render: render, resize: resize, project: project, floorHit: floorHit,
      light:()=>nightT,wish:()=>{meteorEnd=performance.now()+1050},setNight: function (on) { nightGoal = on ? 1 : 0; },
      rotate: function (dAz, dEl) {
        azimuth = Math.max(-0.18, Math.min(0.18, azimuth + dAz));
        elevation = Math.max(0.115, Math.min(0.205, elevation + dEl));
      },
      zoom: function (factor) { zoomScale = Math.max(0.975, Math.min(1.12, zoomScale * factor)); },
      petScale: function () { return petScale; },
      walkHalfX: function () { return walkHalfX; },
      walkMaxZ: function () { return walkMaxZ; },
      updateBlob: function (x, z, sitting, draggingPet) {
        blob.position.x = x; blob.position.z = z - 0.035;
        var w = 0.71 * petScale * (draggingPet ? 0.8 : 1);
        blob.scale.set(w, w * 0.36, 1);
        blob.material.opacity = draggingPet ? 0.38 : 0.33;
      }
    };
  }
