(function () {
  "use strict";
  var stage = document.getElementById("stage");
  var pet = document.getElementById("pet");
  var bubble = document.getElementById("bubble");
  var statusLine = document.getElementById("statusLine");
  var moodFill = document.getElementById("moodFill");
  var loveFill = document.getElementById("loveFill");
  var moodOut = document.getElementById("moodOut");
  var loveOut = document.getElementById("loveOut");
  var soundBtn = document.getElementById("soundBtn");
  var sleepBtn = document.getElementById("sleepBtn");
  var sitBtn = document.getElementById("sitBtn");
  var live2d = document.getElementById("live2d");
  var chatRow = document.getElementById("chatRow");
  var chatInput = document.getElementById("chatInput");

  var mood = 62, love = 78, wins = 0, losses = 0;
  var soundOn = true, interacted = false, sleeping = false, greeted = false, lastVoiceKey = "";
  var pose = "standing", sitReason = null, lastTalk = 0, sleepTimer = null;
  var bubbleTimer = null, speakTimer = null, lastLine = "", gameToken = 0;

  /* ---------- 台词 ---------- */
  var LINES = {
    idle: [
      "你来了就坐近点",
      "我没在等你，只是刚好没打烊",
      "看什么看，脸上有东西吗",
      "今天也只对你开店",
      "靠过来一点，又不会吃了你",
      "你不说话的时候我也挺喜欢",
      "别光盯着我看，会脸红的",
      "店里就我们两个，安静点挺好",
      "你来了，今晚才算开始",
      "我泡了红茶，你的那杯没放糖",
      "哼，迟到的人没资格挑座位",
      "坐我旁边，这是命令"
    ],
    pat: [
      "……手拿开，我又不是猫",
      "再摸一下我就咬你了",
      "你就这么喜欢摸我头吗",
      "别用这种眼神看我，心跳会乱",
      "只准你摸，听见没有",
      "脸红是因为店里太热了",
      "摸够了就抱一下，快点",
      "你这人真是……拿你没办法"
    ],
    cake: [
      "草莓蛋糕吗，你倒是懂我",
      "第一口给你，别说我不疼你",
      "甜的，正好配你这张脸",
      "喂我的时候手别抖，笨蛋",
      "吃完这块，今晚陪我打游戏",
      "你买的甜点我都吃，不挑"
    ],
    tea: [
      "红茶温度刚好，你有进步",
      "你泡的茶我才喝，别人不行",
      "坐下陪我喝完，不许先走",
      "茶香里混着你的味道，讨厌",
      "再给我续一杯，今晚不想睡"
    ],
    poke: [
      "戳什么戳，手痒吗",
      "再戳我就把你关店里了",
      "你幼不幼稚啊",
      "戳一下亲一下，你自己选",
      "哼，我记仇的，你等着",
      "被你戳我都不生气，奇怪吧"
    ],
    gameWin: [
      "杂鱼，这就输了",
      "就这水平还敢挑战我",
      "输了的人今晚听我的",
      "你认真起来的样子还挺可爱",
      "再来一局，我还没玩够"
    ],
    gameLose: [
      "这次不算，我手滑了",
      "赢了就得意，杂鱼尾巴翘起来了",
      "你居然赢我，今晚不许走",
      "哼，奖品是我，你要不要",
      "再来，我不服"
    ],
    jealous: [
      "刚才在跟谁聊天，笑那么开心",
      "你只能看着我，听见没有",
      "别的女仆有我好看吗，说实话",
      "你要是敢冷落我，我就咬你",
      "我的位置不许让给别人"
    ],
    sleep: [
      "晚安，梦里也要来找我",
      "睡吧，我守着你",
      "明天睁眼第一个想我，记住了",
      "おやすみ",
      "不许熬夜了……我陪你一起睡"
    ],
    wake: [
      "吵醒我的人要负责到底",
      "你叫我我就醒，只对你这样",
      "还没睡够，靠你肩膀一会儿",
      "醒了，第一眼是你，还不错"
    ],
    sit: [
      "坐下了，你也坐我旁边",
      "站累了，陪你坐会儿",
      "旁边还空着呢",
      "坐着看你，角度刚好",
      "休息一下，不许趁机跑掉"
    ],
    stand: [
      "走吧，跟上",
      "哼，拉我起来要负责",
      "站着看你更清楚一点",
      "好了好了，我起来了"
    ],
    drag: [
      "放我下来，我自己会走",
      "你抱人的手法越来越熟练了",
      "就这么想把我带走吗",
      "轻点，我又不是抱枕……抱紧点也行"
    ],
    morning: [
      "早，昨晚梦到我了吗",
      "起这么早，是想我了吧",
      "早餐我做了，只有一份你的"
    ],
    afternoon: [
      "下午茶时间，坐我对面",
      "困了就靠着我睡会儿",
      "太阳这么好，你却只想宅着"
    ],
    evening: [
      "天黑了，店里只剩我们了",
      "今晚陪我久一点，不许拒绝",
      "晚饭吃了吗，没吃我做给你"
    ],
    late: [
      "怎么，舍不得跟我说晚安？",
      "我也睡不着，正好",
      "今晚的月亮真亮",
      "再陪我一会儿就睡，说好了",
      "深夜的你最黏人，我喜欢"
    ],
    jp: [
      { text: "こっち見て", sub: "看这边" },
      { text: "負けたら雑魚って呼ぶから", sub: "输了就叫你杂鱼" },
      { text: "べ、別にあんたのためじゃないから", sub: "才不是为了你呢" },
      { text: "そばにいて", sub: "待在我身边" },
      { text: "好きに決まってるでしょ", sub: "喜欢你是理所当然的吧" }
    ]
  };

  function pick(arr) {
    var line = arr[Math.floor(Math.random() * arr.length)];
    if (arr.length > 1 && line === lastLine) line = arr[(arr.indexOf(line) + 1) % arr.length];
    lastLine = line;
    return line;
  }
  function clamp(v) { return Math.max(0, Math.min(100, v)); }
  function renderMeters() {
    moodFill.style.width = mood + "%"; moodOut.textContent = mood;
    loveFill.style.width = love + "%"; loveOut.textContent = love;
  }
  function bump(dm, dl) { mood = clamp(mood + dm); love = clamp(love + dl); renderMeters();remember(); }

  /* ---------- 夏目的录音语音 ---------- */
  var VOICE = @VOICES@;
  var voiceAudio = new Audio();
  voiceAudio.preload = "auto";
  Object.keys(VOICE).forEach(function (k) { var a = new Audio(); a.preload = "auto"; a.src = VOICE[k].src; });
  function playVoice(key) {
    if (!soundOn || !interacted || !VOICE[key]) return false;
    try {
      voiceAudio.pause();
      voiceAudio.src = VOICE[key].src;
      voiceAudio.currentTime = 0;
      var pr = voiceAudio.play();
      if (pr && pr.catch) pr.catch(function () { /* 播放被拦时只显示气泡 */ });
      greeted = true; lastVoiceKey = key;
      return true;
    } catch (e) { return false; }
  }
  function stopVoice() { try { voiceAudio.pause(); } catch (e) {} }
  /* 录音与字幕使用同一个条目。 */
  function sayVoiceOrRandom(key, cat) {
    if (VOICE[key]) {
      var v = VOICE[key];
      say(v.sub ? { text: v.line, sub: v.sub } : v.line, { voice: key });
    } else {
      lastVoiceKey = "";
      sayRandom(cat);
    }
  }

  /* ---------- 说话 ---------- */
  function say(line, opts) {
    opts = opts || {};
    if (typeof line === "object") {
      bubble.innerHTML = "";
      bubble.appendChild(document.createTextNode(line.text));
      var sub = document.createElement("span");
      sub.className = "jp"; sub.textContent = line.sub;
      bubble.appendChild(sub);
    } else {
      bubble.textContent = line;
    }
    bubble.classList.add("show");
    var spoken = typeof line === "object" ? line.text : line;
    pet.classList.add("speaking");
    clearTimeout(speakTimer);
    var played = opts.voice ? playVoice(opts.voice) : false;
    if (!opts.voice) stopVoice();
    if (played) {
      voiceAudio.onended = function () { pet.classList.remove("speaking"); };
      speakTimer = setTimeout(function () { pet.classList.remove("speaking"); }, 6500);
    } else {
      speakTimer = setTimeout(function () { pet.classList.remove("speaking"); },
        Math.max(900, Math.min(3400, spoken.length * 190)));
    }
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { bubble.classList.remove("show"); }, played ? Math.max(3200,VOICE[opts.voice].env.length*1000/30+430) : (opts.hold||3400));
  }
  function sayRandom(cat, opts) {
    if (Math.random() < 0.04 && cat === "idle") { say(pick(LINES.jp), opts); return; }
    say(pick(LINES[cat]), opts);
  }
  function timeCat() {
    var h = new Date().getHours();
    if (h >= 23 || h < 5) return "late";
    if (h < 11) return "morning";
    if (h < 17) return "afternoon";
    return "evening";
  }

  /* ---------- 粒子与表情 ---------- */
  function burst(chars, count, color) {
    for (var i = 0; i < count; i++) {
      var s = document.createElement("span");
      s.className = "particle";
      s.textContent = chars[Math.floor(Math.random() * chars.length)];
      const side=i%2===0?1:-1; s.style.left=(side>0?73+Math.random()*13:6+Math.random()*13)+"%";
      s.style.top = (16 + Math.random() * 23) + "%";
      s.style.color = color;
      s.style.setProperty("--dx", (side*(11+Math.random()*26)) + "px");
      s.style.setProperty("--rot", (Math.random() * 70 - 35) + "deg");
      s.style.animationDelay = (Math.random() * 0.25) + "s";
      pet.appendChild(s);
      (function (el) { setTimeout(function () { el.remove(); }, 1900); })(s);
    }
  }