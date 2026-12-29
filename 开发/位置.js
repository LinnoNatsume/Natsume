  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pos = { x: 0, z: 0.12 }, target = null, pendingSit = null;
  var gliding = false, exiting = false;
  var dragging = false, dragMoved = false;
  var dragOffset = { x: 0, z: 0 }, dragStart = { x: 0, y: 0, px: 0, pz: 0 }, lastInteract = Date.now(), lastDragX = 0;
  var dock = document.querySelector(".dock");
  room = initRoom();
  var OBSTACLES = [
    { x: 1.85, z: -0.85, r: 0.82 },
    { x: CHAIR_SEAT.x, z: CHAIR_SEAT.z, r: 0.6 },
    { x: 2.76, z: -0.8, r: 0.45 },
    { x: 1.85, z: -1.85, r: 0.45 }
  ];
  function walkBounds() {
    var half = room ? room.walkHalfX() : 2.1;
    return { minX: -half, maxX: half, minZ: -.14, maxZ: room ? room.walkMaxZ() : 1.02 };
  }
  function clampPos() {
    var b = walkBounds();
    pos.x = Math.max(b.minX, Math.min(b.maxX, pos.x));
    pos.z = Math.max(b.minZ, Math.min(b.maxZ, pos.z));
  }
  function projectPet(at=pos) {
    var scale = room ? room.petScale() : 1;
    var planeH = 1.835 * scale;
    if (room) {
      var feet = room.project(at.x, 0, at.z);
      var head = room.project(at.x, planeH, at.z);
      return { x: feet.x, y: feet.y, h: Math.max(120, feet.y - head.y) };
    }
    var w = stage.clientWidth, h = stage.clientHeight;
    var hPx = Math.min(w*.97,580, h * 0.58) * (1.12 - (pos.z + 1.2) * 0.1);
    return { x: Math.max(hPx*.24,Math.min(w-hPx*.24,w/2+at.x*hPx*.4)), y: h * 0.78 - at.z * hPx * 0.17, h: hPx };
  }
  function home() { pos.x = 0; pos.z = 0.12; clampPos(); place(); }
  function wander() {
    if (target || seated>0 || dragging || sleeping || pose === "sitting" || pendingSit) return;
    var b = walkBounds();
    for (var i = 0; i < 14; i++) {
      var x = b.minX + Math.random() * (b.maxX - b.minX);
      var z = b.minZ + Math.random() * (b.maxZ - b.minZ);
      var blocked = false;
      for (var j = 0; j < OBSTACLES.length; j++) {
        var o = OBSTACLES[j];
        if (Math.hypot(x - o.x, z - o.z) < o.r) { blocked = true; break; }
      }
      if (!blocked && Math.hypot(x - pos.x, z - pos.z) > 0.55) { walkTo(x, z); return; }
    }
  }