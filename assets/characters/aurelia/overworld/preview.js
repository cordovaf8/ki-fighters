(() => {
  // src/overworld/JinMovement.js
  var OVERWORLD_DIRECTIONS = ["south", "southwest", "west", "northwest", "north", "northeast", "east", "southeast"];
  function movementDirection(x, y) {
    if (!x && !y) return null;
    const octant = Math.round(Math.atan2(-x, y) / (Math.PI / 4));
    return OVERWORLD_DIRECTIONS[(octant + 8) % 8];
  }
  var JinMovement = class {
    constructor({ x = 0, y = 0, speed = 96, facing = "south" } = {}) {
      Object.assign(this, { x, y, speed, facing, moving: false, cycleDistance: 0, frame: 0 });
    }
    update(inputX, inputY, deltaMs, bounds) {
      const magnitude = Math.hypot(inputX, inputY);
      const direction = movementDirection(inputX, inputY);
      const wasMoving = this.moving;
      const oldX = this.x, oldY = this.y;
      if (direction) {
        this.facing = direction;
        const travel = this.speed * Math.min(Math.max(deltaMs, 0), 50) / 1e3;
        const intensity = Math.min(1, magnitude);
        this.x += inputX / magnitude * travel * intensity;
        this.y += inputY / magnitude * travel * intensity;
      }
      if (bounds) {
        this.x = Math.max(bounds.left, Math.min(bounds.right, this.x));
        this.y = Math.max(bounds.top, Math.min(bounds.bottom, this.y));
      }
      const distance = Math.hypot(this.x - oldX, this.y - oldY);
      this.moving = distance > 1e-3;
      if (this.moving) {
        if (!wasMoving) this.cycleDistance = 0;
        this.cycleDistance = (this.cycleDistance + distance) % 48;
        this.frame = 1 + Math.floor(this.cycleDistance / 8);
      } else {
        this.frame = 0;
        this.cycleDistance = 0;
      }
      return this;
    }
    get atlasFrame() {
      return OVERWORLD_DIRECTIONS.indexOf(this.facing) * 7 + this.frame;
    }
  };

  // assets/characters/aurelia/overworld/preview-source.js
  var manifest = window.AURELIA_OVERWORLD;
  var image = new Image();
  image.src = "aurelia-overworld-atlas.png";
  var canvas = document.querySelector("#world");
  var ctx = canvas.getContext("2d");
  var actor = new JinMovement({ x: 480, y: 310 });
  var keys = /* @__PURE__ */ new Set();
  var touch = /* @__PURE__ */ new Map();
  var scale = 1.5;
  var showWalking = true;
  var last = 0;
  var clipCanvases = manifest.directions.map((direction, row) => {
    const div = document.createElement("div");
    div.className = "clip";
    const c = document.createElement("canvas");
    c.width = 120;
    c.height = 160;
    const label = document.createElement("span");
    label.textContent = direction;
    div.append(c, label);
    document.querySelector("#clips").append(div);
    return c;
  });
  function pose(context, frame, x, y, s = 1) {
    const f = manifest.frames[frame];
    context.imageSmoothingEnabled = false;
    context.drawImage(image, f.x, f.y, 96, 128, Math.round(x - 48 * s), Math.round(y - 120 * s), 96 * s, 128 * s);
  }
  function diamond(x, y, w, h, color, stroke) {
    ctx.beginPath();
    ctx.moveTo(x, y - h / 2);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x, y + h / 2);
    ctx.lineTo(x - w / 2, y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  function courtyard() {
    ctx.fillStyle = "#182f39";
    ctx.fillRect(0, 0, 960, 480);
    for (let r = -12; r < 20; r++) for (let c = -12; c < 20; c++) {
      const x = 480 + (c - r) * 48, y = 65 + (c + r) * 24;
      if (y < 70 || y > 485 || x < 0 || x > 960) continue;
      const paved = Math.abs(c - r) < 5 || Math.abs(c + r - 8) < 3;
      const shade2 = Math.abs(c * 13 + r * 7) % 4;
      diamond(x, y, 96, 48, paved ? ["#53636a", "#596970", "#506268", "#5c6c72"][shade2] : ["#294d48", "#2b5049", "#2b4b43", "#30544b"][shade2], paved ? "#46585e" : "#25473f");
    }
    ctx.fillStyle = "#243c49";
    ctx.fillRect(0, 0, 960, 72);
    ctx.fillStyle = "#61737a";
    ctx.fillRect(0, 66, 960, 7);
    for (let x = 40; x < 960; x += 96) {
      ctx.fillStyle = "#3b5360";
      ctx.fillRect(x, 18, 24, 48);
      ctx.fillStyle = "#7e9195";
      ctx.fillRect(x - 3, 14, 30, 9);
    }
    ctx.fillStyle = "#b9cddd";
    ctx.font = "11px system-ui";
    ctx.fillText("STORMBREAK / MOVEMENT TEST COURTYARD", 26, 39);
    ctx.globalAlpha = 0.35;
    diamond(480, 312, 240, 120, "#7f9292", "#a8bbba");
    ctx.globalAlpha = 1;
    for (const [x, y] of [[92, 152], [866, 154], [90, 405], [866, 402]]) {
      diamond(x, y, 62, 30, "#1e3439");
      ctx.fillStyle = "#6a7270";
      ctx.fillRect(x - 10, y - 27, 20, 26);
      diamond(x, y - 27, 32, 16, "#919590");
    }
    const shade = ctx.createLinearGradient(0, 0, 0, 150);
    shade.addColorStop(0, "#10233388");
    shade.addColorStop(1, "#10233300");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 72, 960, 130);
  }
  function clearInput() {
    keys.clear();
    touch.clear();
  }
  window.addEventListener("keydown", (e) => {
    if (e.target.matches("select,button")) return;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "w", "a", "s", "d", "W", "A", "S", "D"].includes(e.key)) {
      e.preventDefault();
      keys.add(e.key.toLowerCase());
    }
  });
  window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener("blur", clearInput);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearInput();
  });
  for (const [label, x, y] of [["\u2196", -1, -1], ["\u2191", 0, -1], ["\u2197", 1, -1], ["\u2190", -1, 0], ["\u2022", 0, 0], ["\u2192", 1, 0], ["\u2199", -1, 1], ["\u2193", 0, 1], ["\u2198", 1, 1]]) {
    const button = document.createElement("button");
    button.textContent = label;
    button.setAttribute("aria-label", label === "\u2022" ? "Stop" : `Move ${label}`);
    button.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      touch.set(e.pointerId, { x, y });
    });
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) button.addEventListener(event, (e) => touch.delete(e.pointerId));
    document.querySelector("#dpad").append(button);
  }
  document.querySelector("#scale").onchange = (e) => {
    scale = Number(e.target.value);
    canvas.focus();
  };
  document.querySelector("#reset").onclick = () => {
    actor.x = 480;
    actor.y = 310;
    clearInput();
    canvas.focus();
  };
  for (const [id, value] of [["walk", true], ["idle", false]]) document.querySelector("#" + id).onclick = () => {
    showWalking = value;
    document.querySelector("#walk").classList.toggle("active", value);
    document.querySelector("#idle").classList.toggle("active", !value);
  };
  function tick(now) {
    const delta = last ? now - last : 0;
    last = now;
    let x = Number(keys.has("arrowright") || keys.has("d")) - Number(keys.has("arrowleft") || keys.has("a"));
    let y = Number(keys.has("arrowdown") || keys.has("s")) - Number(keys.has("arrowup") || keys.has("w"));
    for (const v of touch.values()) {
      x += v.x;
      y += v.y;
    }
    actor.update(x, y, delta, { left: 135, right: 825, top: 206, bottom: 431 });
    courtyard();
    ctx.fillStyle = "#0a182955";
    ctx.beginPath();
    ctx.ellipse(actor.x, actor.y - 2, 21 * scale, 7 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    pose(ctx, actor.atlasFrame, actor.x, actor.y, scale);
    document.querySelector("#status").textContent = `${actor.moving ? "Walking" : "Standing"} \xB7 ${actor.facing}`;
    clipCanvases.forEach((c, row) => {
      const g = c.getContext("2d");
      g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = "#0c172533";
      g.beginPath();
      g.ellipse(60, 147, 30, 8, 0, 0, Math.PI * 2);
      g.fill();
      pose(g, row * 7 + (showWalking ? 1 + Math.floor(now / 83) % 6 : 0), 60, 148, 1.1);
    });
    requestAnimationFrame(tick);
  }
  image.onload = () => {
    window.AURELIA_PREVIEW = { actor, manifest, image };
    requestAnimationFrame(tick);
  };
  image.onerror = () => {
    document.querySelector("#status").textContent = "Sprite atlas could not load.";
  };
})();
