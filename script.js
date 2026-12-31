/* ============================================================
   YOUR FILES: photos live in the "images" folder beside index.html.
   Names must match exactly (including .jpg / .png).
   ============================================================ */
// The 4 photos in the photo booth strip. The number moves the crop:
// 0% shows the top of the photo, 100% shows the bottom.
const BOOTH_PHOTOS = [
  ["images/photobooth1.jpg", "29%"],
  ["images/photobooth2.jpg", "30%"],
  ["images/photobooth3.jpg", "27%"],
  ["images/photobooth4.jpg", "33%"],
];

// Heart collage: heart1.jpg is the big one in the middle, up to heart19.jpg.
// Each has a "-full" copy that opens when the photo is tapped.
const HEART_COUNT = 19;

// The photos above the countdown: ending1.jpg to ending4.jpg (same "-full" idea)
const ENDING_COUNT = 4;

// The two tilted polaroids: [photo, bigger copy]
const POLAROIDS = [
  ["images/heart2.jpg", "images/heart2-full.jpg"], // beside the photo booth strip
  ["images/letter.jpg", "images/letter-full.jpg"], // beside the letter
];
const VIDEO = "video.mp4";
const SONG = { file: "music.mp3", title: "Our Song", artist: "For you" };

const $ = (id) => document.getElementById(id);

/* ---------- Envelope ---------- */
$("seal").addEventListener("click", () => {
  $("envelope").classList.add("open");
  document.body.classList.remove("sealed");
  $("page").inert = false;
  setTimeout(watchSections, 900);
});

/* ---------- Fade sections in ---------- */
function watchSections() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

/* ---------- Photo booth: flash, then the strip slides down ---------- */
const booth = $("boothWrap");
let boothStarted = false;

function flash() {
  [$("flash"), booth].forEach((el, i) => {
    const name = i ? "shooting" : "fire";
    el.classList.remove(name);
    void el.offsetWidth; // restarts the animation
    el.classList.add(name);
  });
}

function startBooth() {
  if (boothStarted) return; // plays only once
  boothStarted = true;
  flash();
  setTimeout(flash, 1500);
  setTimeout(() => booth.classList.add("printed"), 2300);
}

$("openBooth").addEventListener("click", () => {
  startBooth();
  // change scenes while the screen is white
  setTimeout(() => $("booth").scrollIntoView({ behavior: "instant" }), 170);
});

// also works if she scrolls there without the button
new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) startBooth();
}, { threshold: 0.6 }).observe($("booth"));

/* ---------- Letter ---------- */
const letter = document.querySelector(".letter-scroll");
letter.addEventListener("scroll", () => {
  $("scrollHint").classList.toggle("gone", letter.scrollTop > 12);
});

/* ---------- Heart collage: each row lists the filled columns ---------- */
const heartRows = [
  [2, 3, 5, 6],
  [1, 2, 6, 7],
  [1, 2, 6, 7],
  [2, 6],
  [3, 4, 5],
  [4],
];

function addHeartPhoto(number, column, row, big) {
  const box = document.createElement("div");
  box.className = big ? "photo big" : "photo";
  box.dataset.heart = number;
  box.style.gridArea = big ? `${row} / ${column} / span 3 / span 3` : `${row} / ${column}`;
  $("heart").append(box);
}

addHeartPhoto(1, 3, 2, true);
let photoNumber = 2;
heartRows.forEach((columns, row) => {
  columns.forEach((column) => addHeartPhoto(photoNumber++, column, row + 1, false));
});

/* ---------- Load photos (a heart shows until the file exists) ---------- */
function loadPhoto(src, selector, { position, full = src } = {}) {
  const test = new Image();
  test.onload = () => {
    document.querySelectorAll(selector).forEach((box) => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "A photo of us";
      if (position) img.style.objectPosition = `50% ${position}`;
      img.addEventListener("click", () => {
        $("viewer").firstElementChild.src = full;
        $("viewer").showModal();
      });
      box.append(img);
    });
  };
  test.src = src;
}

BOOTH_PHOTOS.forEach(([src, position], i) => loadPhoto(src, `[data-booth="${i + 1}"]`, { position }));
POLAROIDS.forEach(([src, full], i) => loadPhoto(src, `[data-photo="${i + 1}"]`, { full }));
for (let i = 1; i <= ENDING_COUNT; i++) {
  loadPhoto(`images/ending${i}.jpg`, `[data-ending="${i}"]`, { full: `images/ending${i}-full.jpg` });
}
for (let i = 1; i <= HEART_COUNT; i++) {
  loadPhoto(`images/heart${i}.jpg`, `[data-heart="${i}"]`, { full: `images/heart${i}-full.jpg` });
}
$("viewer").addEventListener("click", () => $("viewer").close());

/* ---------- Video ---------- */
const clip = $("clip");
clip.addEventListener("loadedmetadata", () => { $("videoEmpty").hidden = true; });
clip.addEventListener("play", () => {
  stopMusic();
  $("stage").classList.add("playing"); // curtains move fully away
});
clip.addEventListener("ended", () => $("stage").classList.remove("playing"));
clip.src = VIDEO;

/* ---------- Music ----------
   Plays music.mp3 if it exists. If not, a small music box
   plays "Auld Lang Syne", the traditional New Year song. */
const audio = new Audio();
audio.loop = true;
let hasSong = false;
let playing = false;
let audioContext;
let noteTimer;

function showSong(title, artist) {
  $("songTitle").textContent = title;
  $("songArtist").textContent = artist;
}
showSong("Auld Lang Syne", "Music box");
audio.addEventListener("loadedmetadata", () => {
  hasSong = true;
  showSong(SONG.title, SONG.artist);
});
audio.src = SONG.file;

const PITCH = { C: 523.25, D: 587.33, F: 698.46, G: 783.99, A: 880, c: 1046.5, d: 1174.66 };
const MELODY = (
  "C1 F1.5 F.5 F1 A1 G1.5 F.5 G1 A1 F1.5 F.5 A1 c1 d3 " +
  "d1 c1.5 A.5 A1 F1 G1.5 F.5 G1 A1 F1.5 D.5 D1 C1 F3 " +
  "d1 c1.5 A.5 A1 F1 G1.5 F.5 G1 d1 c1.5 A.5 A1 c1 d3 " +
  "d1 c1.5 A.5 A1 F1 G1.5 F.5 G1 A1 F1.5 D.5 D1 C1 F4"
).split(" ");

function playNote(index) {
  const note = MELODY[index % MELODY.length];
  const beats = Number(note.slice(1));
  const now = audioContext.currentTime;
  [[1, 0.2], [2, 0.06]].forEach(([multiple, volume]) => {
    const tone = audioContext.createOscillator();
    const gain = audioContext.createGain();
    tone.frequency.value = PITCH[note[0]] * multiple;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
    tone.connect(gain).connect(audioContext.destination);
    tone.start(now);
    tone.stop(now + 1.6);
  });
  noteTimer = setTimeout(playNote, beats * 560, index + 1);
}

function setPlaying(value) {
  playing = value;
  $("player").classList.toggle("playing", value);
  $("play").setAttribute("aria-label", value ? "Pause music" : "Play music");
}

function stopMusic() {
  audio.pause();
  clearTimeout(noteTimer);
  setPlaying(false);
}

$("play").addEventListener("click", () => {
  if (playing) return stopMusic();
  clip.pause();
  setPlaying(true);
  if (hasSong) {
    audio.play().catch(stopMusic);
  } else {
    audioContext ||= new AudioContext();
    audioContext.resume();
    playNote(0);
  }
});

/* ---------- Countdown to the next January 1 ---------- */
let secondsLeft = null;

function tick() {
  const now = new Date();
  const isNewYearsDay = now.getMonth() === 0 && now.getDate() === 1;
  const target = isNewYearsDay ? now : new Date(now.getFullYear() + 1, 0, 1);
  const total = Math.ceil((target - now) / 1000);
  const two = (n) => String(n).padStart(2, "0");

  $("d").textContent = Math.floor(total / 86400);
  $("h").textContent = two(Math.floor(total / 3600) % 24);
  $("m").textContent = two(Math.floor(total / 60) % 60);
  $("s").textContent = two(total % 60);

  if (isNewYearsDay) {
    $("countText").textContent = `It's ${now.getFullYear()}! Happy New Year, my love. Here's to all our new memories.`;
    if (secondsLeft > 0) celebrate(40); // midnight just struck
  }
  secondsLeft = total;
}
tick();
setInterval(tick, 1000);

/* ---------- Fireworks ----------
   Rockets climb, burst into a 3D ball of sparks, then fall and fade.
   The canvas blends as light, so black areas are invisible. */
const show = $("countdown");
const canvas = $("fireworks");
const pen = canvas.getContext("2d");
const COLORS = [ // [red, green, blue]
  [255, 196, 92], [190, 120, 255], [255, 120, 205], [120, 170, 255], [255, 240, 215], [255, 95, 95],
];
let rockets = [];
let sparks = [];
let glows = [];
let waiting = 0;
let running = false;
let lastTime = 0;
let width, height;

const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

function resizeSky() {
  const ratio = Math.min(devicePixelRatio || 1, 1.5);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function launch() {
  const x = rand(0.1, 0.9) * width;
  const climb = rand(0.6, 0.88) * height;
  const gravity = 0.07;
  rockets.push({ x, y: height, vx: rand(-0.5, 0.5), vy: -Math.sqrt(2 * gravity * climb), gravity });
}

function addSpark(x, y, vx, vy, color, options) {
  sparks.push({ x, y, px: x, py: y, vx, vy, color, age: 0, drag: 0.968, fall: 0.035, size: 2, twinkle: false, ...options });
}

function explode(x, y) {
  const type = pick(["peony", "peony", "willow", "ring", "double"]);
  const color = pick(COLORS);
  const second = pick(COLORS);
  const power = rand(5.2, 7.6) * Math.min(1, 0.55 + width / 1800);
  const count = type === "ring" ? 70 : 170;
  const tilt = rand(0.25, 0.9);
  const turn = rand(0, Math.PI);

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    if (type === "ring") {
      const a = Math.cos(angle) * power;
      const b = Math.sin(angle) * power * tilt;
      addSpark(x, y, a * Math.cos(turn) - b * Math.sin(turn), a * Math.sin(turn) + b * Math.cos(turn), color, { life: rand(60, 80) });
      continue;
    }
    // an even spread over a sphere, seen from the front
    const depth = rand(-1, 1);
    const speed = Math.sqrt(1 - depth * depth) * power * rand(0.86, 1.04);
    const inner = type === "double" && i % 3 === 0;
    const scale = inner ? 0.5 : 1;
    addSpark(x, y, Math.cos(angle) * speed * scale, Math.sin(angle) * speed * scale, inner ? second : color,
      type === "willow"
        ? { color: [255, 186, 88], life: rand(120, 170), drag: 0.958, fall: 0.045, size: 1.6, twinkle: true }
        : { life: rand(62, 100), twinkle: Math.random() < 0.35 });
  }
  glows.push({ x, y, color: type === "willow" ? [255, 186, 88] : color, life: 1 });
}

function frame(time) {
  const step = Math.min((time - lastTime) / 16.7, 2.5) || 1; // same speed on every screen
  lastTime = time;

  // fading the old picture leaves glowing trails
  pen.globalCompositeOperation = "source-over";
  pen.fillStyle = `rgba(0,0,0,${1 - Math.pow(0.84, step)})`;
  pen.fillRect(0, 0, width, height);
  pen.globalCompositeOperation = "lighter";
  pen.lineCap = "round";

  rockets = rockets.filter((r) => {
    const oldX = r.x, oldY = r.y;
    r.x += r.vx * step;
    r.y += r.vy * step;
    r.vy += r.gravity * step;
    pen.strokeStyle = "rgba(255,214,150,.9)";
    pen.lineWidth = 2.2;
    pen.beginPath(); pen.moveTo(oldX, oldY); pen.lineTo(r.x, r.y); pen.stroke();
    if (Math.random() < 0.7) addSpark(r.x, r.y, rand(-0.4, 0.4), rand(0.2, 1), [255, 170, 80], { life: rand(14, 30), size: 1 });
    if (r.vy < -0.6) return true;
    explode(r.x, r.y);
    return false;
  });

  glows = glows.filter((g) => {
    const radius = Math.min(width, height) * 0.55;
    const light = pen.createRadialGradient(g.x, g.y, 0, g.x, g.y, radius);
    light.addColorStop(0, `rgba(255,250,240,${0.34 * g.life * g.life})`);
    light.addColorStop(0.08, rgba(g.color, 0.16 * g.life));
    light.addColorStop(1, rgba(g.color, 0));
    pen.fillStyle = light;
    pen.fillRect(0, 0, width, height);
    g.life -= 0.05 * step;
    return g.life > 0;
  });

  sparks = sparks.filter((s) => {
    s.age += step;
    const drag = Math.pow(s.drag, step);
    s.vx *= drag;
    s.vy = s.vy * drag + s.fall * step;
    s.px = s.x; s.py = s.y;
    s.x += s.vx * step;
    s.y += s.vy * step;
    const t = s.age / s.life;
    if (t >= 1) return false;
    let bright = 1 - t * t;
    if (s.twinkle && t > 0.5) bright *= Math.random() < 0.45 ? 1 : 0.15;
    const white = Math.max(0, 1 - t * 5); // white-hot at first, then its color
    pen.strokeStyle = rgba(s.color.map((v) => v + (255 - v) * white), bright);
    pen.lineWidth = s.size * (1 - t * 0.55);
    pen.beginPath(); pen.moveTo(s.px, s.py); pen.lineTo(s.x, s.y); pen.stroke();
    return true;
  });

  if (rockets.length || sparks.length || glows.length || waiting) {
    requestAnimationFrame(frame);
  } else {
    running = false;
    show.classList.remove("night");
    canvas.width = canvas.width; // wipe clean
  }
}

function celebrate(count) {
  if (!running) {
    running = true;
    resizeSky();
    show.classList.add("night");
    lastTime = performance.now();
    requestAnimationFrame(frame);
  }
  for (let i = 0; i < count; i++) {
    waiting++;
    setTimeout(() => { waiting--; launch(); }, 700 + i * 480 + rand(0, 300));
  }
}
$("celebrate").addEventListener("click", () => celebrate(12));
addEventListener("resize", () => { if (running) resizeSky(); });
