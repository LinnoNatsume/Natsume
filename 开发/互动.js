
  let gameStart=null,starPos=0,gameResult='',gameDelay;
  const gamePanel=document.getElementById('challenge'),star=document.getElementById('catchStar'),board=document.getElementById('score'),gameBtn=document.querySelector('[data-act="game"]');
  function score(){
    board.textContent='夏目 '+wins+'  ·  你 '+losses;
    gameBtn.title=board.textContent
  }
  function remember(){
    try{localStorage.setItem('starlight.natsume.2',JSON.stringify({mood,love,soundOn,wins,losses}))}catch(_){}
    score()
  }
  try{
    const prev=JSON.parse(localStorage.getItem('starlight.natsume.2'));
    if(prev){mood=clamp(prev.mood);love=clamp(prev.love);soundOn=prev.soundOn!==false;wins=prev.wins|0;losses=prev.losses|0}
  }catch(_){}
  score();soundBtn.setAttribute('aria-pressed',String(soundOn));
  function updateGame(now){
    if(gameStart===null)return;
    const elapsed=now-gameStart;
    starPos=.5-.47*Math.cos(elapsed*.0046);
    star.style.left=starPos*100+'%';
    if(elapsed>10500)finishGame(false)
  }
  function stopGame(){
    clearTimeout(gameDelay);gamePanel.hidden=true;gameStart=null;gameBtn.textContent='打游戏';delete gesture.gaming;
  }
  function finishGame(caught){
    if(gameStart===null)return;
    const played=performance.now()-gameStart;
    gameStart=null;gameBtn.textContent='再一局';
    if(caught){losses++;blush(2100);bump(3,5)}else{wins++;bump(6,2)}
    animate('gaming',870);burst(['✦','★'],7,'#ffd798');
    statusLine.textContent=board.textContent;
    document.getElementById('challengeText').textContent=caught?'接到了，你赢了！':'差一点，夏目赢了！';
    gameDelay=setTimeout(()=>{gamePanel.hidden=true;gameBtn.textContent='打游戏';sayRandom(caught?'gameLose':'gameWin')},Math.max(1650,(soundOn?4020:0)-played))
  }
  function playRound(){
    if(gameStart!==null){finishGame(Math.abs(starPos-.5)<=.137);return}
    stopGame();chatRow.classList.remove('open');gamePanel.hidden=false;
    document.getElementById('challengeText').textContent='星星进金框时点「接住」';
    gameBtn.textContent='接住';gameStart=performance.now();starPos=.03;lastInteract=Date.now();
    animate('gaming',10500);sayVoiceOrRandom('game','idle')
  }
  gamePanel.addEventListener('click',()=>{if(gameStart!==null)playRound()});
  /* 拖动房间转视角，滚轮轻微缩放 */
  var camDrag = null;
  stage.addEventListener("pointerdown", function (e) {
    if (!room) return;
    if (e.target.closest(".pet, .dock, .hud, button, input")) return;
    camDrag = { x: e.clientX, y: e.clientY, startX:e.clientX,startY:e.clientY };
  });
  window.addEventListener("pointermove", function (e) {
    if (!camDrag || !room) return;
    room.rotate(-(e.clientX - camDrag.x) * 0.0032, (e.clientY - camDrag.y) * 0.0016);
    camDrag = { x: e.clientX, y: e.clientY, startX:e.clientX,startY:e.clientY };
  }, { passive: true });
  window.addEventListener("pointerup",function(e){
    const a=camDrag;camDrag=null;
    if(!a||sleeping||dragging||pendingSit||pose==='sitting'||Math.hypot(e.clientX-a.startX,e.clientY-a.startY)>6||e.clientY<innerHeight*.59)return;
    const dest=room.floorHit(e.clientX,e.clientY),b=walkBounds();
    if(dest){lastInteract=Date.now();walkTo(Math.max(b.minX,Math.min(b.maxX,dest.x)),Math.max(b.minZ,Math.min(b.maxZ,dest.z)))}
  });
  window.addEventListener("pointercancel",()=>camDrag=null);
  stage.addEventListener("wheel", function (e) {
    if (!room || e.target.closest(".dock")) return;
    room.zoom(e.deltaY > 0 ? 1.05 : 0.95);
  }, { passive: true });
  setInterval(function () {
    if (sleeping || dragging || gameStart!==null || chatRow.classList.contains("open")) return;
    if (!idle.active && !standby.release && Date.now() - lastInteract > 25500 && Math.random() < .68) wander();
  }, 6000);
  setInterval(function () {
    if (sleeping || gameStart!==null || chatRow.classList.contains("open") || dragging || bubble.classList.contains("show")) return;
    if (Date.now() - lastInteract > 14000 && Date.now() - lastTalk > 17000) {
      var r = Math.random();
      if (r < 0.3) sayRandom(timeCat());
      else if (r < 0.42) sayRandom("jealous");
      else sayRandom("idle");
      lastTalk = Date.now();
    }
  }, 7000);
  /* 长时间没互动，她自己坐到椅子上休息 */
  setInterval(function () {
    if (sleeping || dragging || pose === "sitting" || gameStart!==null || chatRow.classList.contains("open")) return;
    if (Date.now() - lastInteract > 45000) {
      sitDown("idle");
      lastTalk = Date.now();
    }
  }, 5000);

  /* ---------- 拖动与点击：在地板上拖她走 ---------- */
  pet.addEventListener("pointerdown", function (e) {
    interacted = true; lastInteract = Date.now();
    nextGesture=null;dragging = true; dragMoved = false; target = null;
    cancelPendingSit();
    gliding = false; exiting = false;
    pet.classList.remove("walking"); pet.classList.add("dragging");
    dragStart = { x: e.clientX, y: e.clientY, px: pos.x, pz: pos.z };
    lastDragX = e.clientX;
    pet.style.setProperty("--drag-tilt", "0deg");
    pet.setPointerCapture(e.pointerId);
  });
  pet.addEventListener("pointermove", function (e) {
    if (!dragging || sleeping) return;
    if (Math.abs(e.clientX - dragStart.x) + Math.abs(e.clientY - dragStart.y) > 7) dragMoved = true;
    if(!dragMoved)return; if(pose==="sitting"){releasedFromSeat=true;standUp(true)} var tilt = Math.max(-8, Math.min(8, (e.clientX - lastDragX) * 0.55));
    lastDragX = e.clientX;
    pet.style.setProperty("--drag-tilt", tilt.toFixed(2) + "deg");
    let h=projectPet().h;
    pos.x=dragStart.px+(e.clientX-dragStart.x)*1.93/h;
    pos.z=dragStart.pz+(e.clientY-dragStart.y)*6.3/h;
    clampPos();place();
  });
  function endDrag() {
    if (!dragging) return;stopGame();
    dragging = false; pet.classList.remove("dragging");
    pet.style.setProperty("--drag-tilt", "0deg");
    lastInteract = Date.now();
    if (sleeping) { wake(); return; }
    if (pose === "sitting" && sitReason === "idle") standUp(true);
    if (dragMoved) { animate("landed", 620); sayRandom("drag"); blush(1800); bump(2, 2); }
    else {
      bump(1, 1);
      sayVoiceOrRandom("hello","idle");


    }
  }
  pet.addEventListener("pointerup", endDrag);
  pet.addEventListener("pointercancel", endDrag);
  pet.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault(); interacted = true; lastInteract = Date.now();
      if (sleeping) { wake(); return; }
      if (pose === "sitting" && sitReason === "idle") standUp(true);
      sayVoiceOrRandom("hello","idle");
    }
  });

  /* ---------- 睡眠 ---------- */
  function wake() {
    sleeping = false;
    clearTimeout(sleepTimer);
    pet.classList.remove("sleeping", "drowsy");
    stage.classList.remove("lights-off");
    if (room) room.setNight(false);
    sleepBtn.textContent = "晚安";
    animate("waking", 980);
    standUp(true);
    statusLine.textContent = "在咖啡馆等你";
    sayRandom("wake"); blush(2000); bump(3, 2);
  }
  function goSleep() {
    nextGesture=null;
    chatRow.classList.remove("open");sleeping = true;
    pet.classList.remove("walking");
    /* 先走去椅子坐下，关灯渐暗，眼睛慢慢闭上，再真正睡着 */
    sitDown("sleep", true);
    stage.classList.add("lights-off");
    if (room) room.setNight(true);
    if (pose === "sitting") pet.classList.add("drowsy");
    sleepBtn.textContent = "叫醒";
    statusLine.textContent = "困了，陪我一会儿";
    say(VOICE.night.line, { voice: "night", hold: 4600 });
    bump(4, 3);
    clearTimeout(sleepTimer);
    (function sleepCheck() {
      sleepTimer = setTimeout(function () {
        if (!sleeping) return;
        if (pendingSit || gliding) { sleepCheck(); return; }
        pet.classList.remove("drowsy");
        pet.classList.add("sleeping");statusLine.textContent="睡着了";
      }, 1400);
    })();
  }

  /* ---------- 按钮互动 ---------- */
  var actions = {
    pat: function () {
      animate("patted", 1550); blush(3200);
      setTimeout(function () { burst(["♥", "♡"], 7, "#ff9db4"); }, 320);
      sayVoiceOrRandom("pat", "pat"); bump(5, 4);
    },
    cake: function () {
      startOffering("🍰"); blush(2400);
      setTimeout(function () { burst(["✦", "♥", "♡"], 7, "#ffd98a"); }, 850);
      sayVoiceOrRandom("feed", "cake"); bump(7, 3);
    },
    tea: function () {
      startOffering("☕");
      setTimeout(function () { burst(["∿", "✦", "♡"], 6, "#ffe9c4"); }, 850);
      sayVoiceOrRandom("tea", "tea"); bump(5, 3);
    },
    poke: function () { animate("poked", 680); blush(1800); burst(["!", "✦"], 4, "#ffb3c6"); sayVoiceOrRandom("poke", "poke"); bump(2, 2); },
    sit: function () {
      if (pose === "sitting") standUp();
      else if (pendingSit) { cancelPendingSit(); say("好，不坐了，陪你站着"); }
      else sitDown("manual");
      bump(2, 2);
    },
    game: playRound,
    helloJa: function () { animate("happy", 680); blush(2200); burst(["♡", "✦"], 5, "#ffb3c6"); sayVoiceOrRandom("helloJa", "idle"); bump(2, 3); },
    chat: function () {
      chatRow.classList.toggle("open");
      if (chatRow.classList.contains("open")) {
        chatInput.focus(); if(!memory.last&&!bubble.classList.contains("show"))say("嗯，想聊什么？");
      }
    },
    sleep: function () { if (sleeping) wake(); else goSleep(); },
    sound: function () {
      soundOn = !soundOn;remember();
      soundBtn.title = soundOn ? "声音开" : "声音关";
      soundBtn.setAttribute("aria-pressed", String(soundOn));
      if (!soundOn) {stopVoice();pet.classList.remove("speaking")}
      if(sleeping)return; if (soundOn) sayVoiceOrRandom("hello", "idle");
      else bubble.textContent = "好，安静陪你", bubble.classList.add("show"),
        setTimeout(function () { bubble.classList.remove("show"); }, 2400);
    }
  };
  document.querySelectorAll("[data-act]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      interacted = true; lastInteract = Date.now();
      var act = btn.getAttribute("data-act"); if(act!=="game"&&act!=="sound")stopGame(); if(act!=="chat")chatRow.classList.remove("open");
      if (sleeping && act !== "sleep" && act !== "sound") {wake(); if(act==="sit")return;}
      /* 自己坐下休息时被互动就站起来；你让她坐的，她就坐着陪你 */
      if (pendingSit && pendingSit.reason === "idle" && act !== "sit" && act !== "sound") cancelPendingSit();
      if (pose === "sitting" && sitReason === "idle" && act !== "sit" && act !== "sound") standUp(true);
      if(['pat','cake','tea','poke'].includes(act)){
        requestGesture(()=>actions[act]())
      }else if(act==='game'&&motionBusy((performance.now()-epoch)*.001)){
        requestGesture(actions.game)
      }else{
        if(act!=='sound')nextGesture=null;
        actions[act]()
      }
    });
  });

  document.addEventListener("keydown",function(e){if(e.key==="Escape"){chatRow.classList.remove("open");chatInput.blur();stopGame()}else if(e.key==="Enter"&&document.activeElement===document.body&&!sleeping){e.preventDefault();actions.chat()}});
  chatRow.addEventListener("submit", function (e) {
    e.preventDefault();
    interacted = true; lastInteract = Date.now();
    var text = chatInput.value.trim();
    if (!text) return;if(innerWidth<740){chatRow.classList.remove("open");chatInput.blur()}
    chatInput.value = "";
    if (sleeping) { wake(); return; }
    if(/^(?:夏目)?(?:晚安|睡觉吧)[。！!~～]*$/.test(text)){goSleep();return} if(/战绩|比分/.test(text)){say(board.textContent);return} if(/过来|走走|走两步/.test(text)){standUp(true);walkTo(pos.x>0?-walkBounds().maxX*.77:walkBounds().maxX*.77,.11);say("好啊，往哪儿走？");return} if (text.indexOf("站起来") !== -1 || /^起来[吧呀]?$/.test(text)) {
      if (pose === "sitting") standUp(); else say("我站着呢，看我");
      bump(2, 2); return;
    }
    if (text.indexOf("坐下") !== -1 || text.indexOf("坐一会") !== -1 || /^休息(一下|吧)?$/.test(text)) {
      if (pose === "standing") sitDown("manual"); else say("已经坐着了，陪你");
      bump(2, 2); return;
    }
    if (pose === "sitting" && sitReason === "idle") standUp(true);
    replyTo(text);
  });

  /* ---------- 多层视差跟随 ---------- */
  var lastPointer = 0;
  function setParallax(nx, ny) {
    glance=nx; pet.style.setProperty("--px", nx.toFixed(3));
    pet.style.setProperty("--py", ny.toFixed(3));
  }
  window.addEventListener("pointermove", function (e) {
    if (sleeping) return;
    lastPointer = Date.now();
    var r = pet.getBoundingClientRect();
    var nx = (e.clientX - (r.left + r.width * 0.48)) / (stage.clientWidth * 0.5);
    var ny = (e.clientY - (r.top + r.height * (pose === "sitting" ? 0.21 : 0.15))) / (stage.clientHeight * 0.5);
    setParallax(Math.max(-1, Math.min(1, nx)), Math.max(-1, Math.min(1, ny)));
  }, { passive: true });
  document.addEventListener("pointerleave", function () { setParallax(0, 0); });


  window.addEventListener("resize", function () {
    if (room) room.resize(); if(pendingSit)walkTo(CHAIR_FRONT.x,CHAIR_FRONT.z);else if(target)cancelPendingSit();
    clampPos(); place();
  });

  /* ---------- 会动的房间：挂钟走真实时间，光尘与蝴蝶偶尔飘过 ---------- */
  (function roomLife() {
    if (room) return;
    var clock = document.getElementById("clock");
    if (clock) {
      for (var i = 0; i < 12; i++) {
        var tick = document.createElement("span");
        tick.className = "tick";
        var r = clock.offsetWidth / 2 - 9;
        tick.style.transform = "rotate(" + (i * 30) + "deg) translateY(" + (-r) + "px)";
        clock.insertBefore(tick, clock.firstChild);
      }
      var hourHand = document.getElementById("clockHour");
      var minHand = document.getElementById("clockMin");
      var secHand = document.getElementById("clockSec");
      function setClock() {
        var now = new Date();
        var s = now.getSeconds(), m = now.getMinutes(), h = now.getHours() % 12;
        secHand.style.setProperty("--sec0", (s * 6) + "deg");
        minHand.style.transform = "rotate(" + ((m + s / 60) * 6) + "deg)";
        hourHand.style.transform = "rotate(" + ((h + m / 60) * 30) + "deg)";
      }
      setClock();
      setInterval(setClock, 20000);
    }
    if (reducedMotion) return;
    function spawnDust() {
      var d = document.createElement("span");
      d.className = "dust";
      var size = 4 + Math.random() * 7;
      d.style.width = size + "px"; d.style.height = size + "px";
      d.style.left = (8 + Math.random() * 84) + "%";
      d.style.top = (38 + Math.random() * 44) + "%";
      d.style.setProperty("--dx", (Math.random() * 130 - 65) + "px");
      d.style.setProperty("--dy", (-70 - Math.random() * 110) + "px");
      d.style.animationDuration = (6 + Math.random() * 6) + "s";
      stage.appendChild(d);
      setTimeout(function () { d.remove(); }, 12500);
    }
    setInterval(function () { if (!document.hidden && Math.random() < 0.8) spawnDust(); }, 2600);
    spawnDust(); spawnDust();
    function spawnButterfly() {
      if (document.hidden || sleeping) return;
      var b = document.createElement("span");
      b.className = "butterfly";
      b.innerHTML = "<i></i><i></i>";
      b.style.left = "0";
      b.style.top = (26 + Math.random() * 26) + "%";
      stage.appendChild(b);
      setTimeout(function () { b.remove(); }, 15500);
    }
    setTimeout(spawnButterfly, 9000);
    setInterval(function () { if (Math.random() < 0.55) spawnButterfly(); }, 34000);
  })();

  renderMeters();
  home();
  window.addEventListener("load", function () { if (!interacted) home(); });
  setTimeout(function () { if (!interacted) home(); }, 450);
  setTimeout(function () { if(!interacted)say("给你留了靠窗的位置。",{hold:4500}); }, 650);
})();