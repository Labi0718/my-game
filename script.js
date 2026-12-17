// ===== 준비와 상태 변수 =====
// HTML에서 id가 "game"인 캔버스 도화지를 찾는다.
const canvas = document.getElementById("game");
// 2D 그림을 그리는 데 사용할 붓(ctx)을 가져온다.
const ctx = canvas.getContext("2d");
let showDebug = false;
let showHitbox = false;

// 화면에 놓을 요소의 좌표와 크기를 모아 두어 쉽게 바꿀 수 있게 한다.
const scene = {
  width: canvas.width, // 캔버스의 가로 픽셀 수
  height: canvas.height, // 캔버스의 세로 픽셀 수
  hills: { farY: 370, nearY: 440 }, // 먼 언덕과 가까운 언덕의 시작 높이
  sun: { x: 680, y: 115, radius: 43 }, // 태양의 중심 좌표와 반지름
  clouds: [], // 크기와 위치, 속도가 제각각인 이동 구름
  cumulonimbus: { baseY: 365 }, // 적란운 덩어리가 하늘 아래쪽에 닿는 높이
  stars: [], // 별의 좌표를 넣으면 하늘에 별을 그린다.
  shootingStars: [], // 밤하늘을 가로지르는 별똥별
  nextShootingStarAt: performance.now() + 700, // 다음 별똥별이 나타날 시각
  itemSize: 20, // 떨어지는 모든 아이템의 기준 크기
  items: [], // 각각 위치와 속도가 다른 낙하 아이템
  rainbowBubbles: [], // 스테이지 4부터 제한된 횟수만 등장하는 무적 아이템
  rainbowBubblesSpawned: 0, // 이번 스테이지에서 등장한 무지개 방울 수
  nextRainbowBubbleAt: Infinity, // 다음 무지개 방울이 등장할 시각
  wingedSneakers: [], // 스테이지 5부터 등장하는 이동 속도 증가 아이템
  wingedSneakersSpawned: 0, // 이번 스테이지에서 등장한 운동화 아이템 수
  nextWingedSneakerAt: Infinity, // 다음 운동화가 등장할 시각
  magnets: [], // 스테이지 6에서 등장하는 목표 아이템 유인 아이템
  magnetSpawned: false, // 이번 스테이지에서 자석이 등장했는지 나타낸다.
  nextMagnetAt: Infinity, // 자석 아이템이 등장할 시각
  invincibleStartedAt: 0, // 무적 효과가 시작된 시각
  invincibleUntil: 0, // 무적 효과가 끝나는 시각
  speedBoostUntil: 0, // 이동 속도 증가 효과가 끝나는 시각
  magnetUntil: 0, // 자석 효과가 끝나는 시각
  pendingStage: null, // 안내 화면을 확인한 뒤 시작할 스테이지
  conductor: { x: 400, y: 408, scale: 0.55, speed: 5, facing: 1 }, // 지휘자의 위치, 크기, 이동 속도와 바라보는 방향
  keys: { left: false, right: false }, // 현재 누르고 있는 좌우 방향키
  screen: "start", // 시작, 이야기, 홈, 스테이지 선택, 플레이, 일시정지, 조작법 화면 상태
  pausedAt: null,
  stageStartedAt: performance.now(),
  volume: 70, // 사운드 슬라이더 값
  previousVolume: 70,
  stage: 1, // 현재 진행 중인 스테이지
  retryStage: 1, // 실패 후 다시 시작할 스테이지
  meeting: false, // 게이지를 채우고 무지카를 만나는 화면인지 나타낸다.
  gameOver: false, // 라이프를 모두 잃으면 게임을 멈춘다.
  itemsStartAt: performance.now() + 2000, // 시작 후 아이템이 떨어지기 전까지 기다릴 시각
  // 각 UI 칸의 위치와 너비·높이
  hud: {
    song: { x: 24, y: 22, width: 245, height: 48 },
    stage: { x: 310, y: 20, width: 180, height: 34 },
    target: { x: 24, y: 245, width: 90, height: 82 },
    lives: { x: 615, y: 20, width: 160, height: 42, count: 3 },
  },
  // 지휘자 아래 게이지의 위치, 크기, 채워진 퍼센트
  gauge: {
    x: 320,
    y: 535,
    width: 160,
    height: 12,
    panelPadding: 9,
    percent: 0,
    gainPerItem: 5,
  },
};

const colors = {
  skyTop: "#58b9f5", // 하늘 위쪽의 파란색
  skyBottom: "#c9efff", // 하늘 아래쪽의 밝은 파란색
  farHill: "#8bd16b", // 먼 언덕의 초록색
  nearHill: "#4fae5b", // 가까운 언덕의 진한 초록색
  ground: "#338746", // 앞쪽 잔디의 색
  sun: "#ffd166", // 태양과 해바라기 꽃잎의 노란색
  text: "#ffffff", // UI 글자 색
  panel: "rgb(25 91 130 / 88%)", // 반투명 UI 배경색
  good: "#ddff9e", // 목표 아이템 안내 색
  bad: "#ffd1c9", // 목표가 아닌 아이템 안내 색
};

scene.clouds = Array.from({ length: 5 }, () => createDriftingCloud());
scene.stars = Array.from({ length: 55 }, () => ({
  x: Math.random() * scene.width,
  y: Math.random() * 285,
  radius: 0.7 + Math.random() * 1.5,
}));

const itemTypes = [
  "sunflower",
  "sunflower",
  "sunflower",
  "sunflower",
  "snowflake",
  "snowman",
  "glove",
  "swan",
  "moon",
  "redYarn",
  "flower",
  "leaf",
  "star",
  "bat",
  "walnut",
  "crown",
];

const gameAssetImages = {
  backgrounds: {},
  items: {},
  ui: {},
  uiExtra: {},
};

const backgroundAssetPaths = {
  1: "assets/backgrounds/stage01_summer.png",
  2: "assets/backgrounds/stage02_swan_lake.png",
  3: "assets/backgrounds/stage03_little_star.png",
  4: "assets/backgrounds/stage04_pomp.png",
  5: "assets/backgrounds/stage05_fate.png",
  6: "assets/backgrounds/stage06_fantaisie.png",
};

const itemAssetPaths = {
  sunflower: "assets/items/sunflower.png",
  swan: "assets/items/swan.png",
  star: "assets/items/star.png",
  crown: "assets/items/crown.png",
  redYarn: "assets/items/redYarn.png",
  flower: "assets/items/flower.png",
  snowflake: "assets/items/snowflake.png",
  snowman: "assets/items/snowman.png",
  glove: "assets/items/mitten.png",
  mitten: "assets/items/mitten.png",
  moon: "assets/items/moon.png",
  leaf: "assets/items/leaf.png",
  bat: "assets/items/bat.png",
  walnut: "assets/items/walnut.png",
  rainbowBubble: "assets/items/rainbow.png",
  wingedSneaker: "assets/items/sneaker.png",
  glowingMagnet: "assets/items/magnet.png",
};

const uiAssetPaths = {
  cream: "assets/ui/button_cream.png",
  pink: "assets/ui/button_pink.png",
  lavender: "assets/ui/button_lavender.png",
  card: "assets/ui/card_frame.png",
  dialog: "assets/ui/dialog_panel.png",
  progress: "assets/ui/progress_track.png",
  heartFull: "assets/ui/heart_full.png",
  heartEmpty: "assets/ui/heart_empty.png",
  treble: "assets/ui/treble_clef.png",
  pause: "assets/ui/pause.png",
  music: "assets/ui/music.png",
  home: "assets/ui/home.png",
};

const uiExtraAssetPaths = {
  menuNight: "assets/backgrounds/menu_night.png",
  introBanner: "assets/ui_extra/panels/intro_banner.png",
  storyPanel: "assets/ui_extra/panels/story_panel.png",
  controlsPanel: "assets/ui_extra/panels/controls_panel.png",
  pausePanel: "assets/ui_extra/panels/pause_panel.png",
  clearPanel: "assets/ui_extra/panels/clear_panel.png",
  gameoverPanel: "assets/ui_extra/panels/gameover_panel.png",
  powerupPanel: "assets/ui_extra/panels/powerup_panel.png",
  stageCardOpen: "assets/ui_extra/panels/stage_card_open.png",
  stageCardLocked: "assets/ui_extra/panels/stage_card_locked.png",
  hudStage: "assets/ui_extra/hud/hud_stage.png",
  hudSong: "assets/ui_extra/hud/hud_song.png",
  hudLife: "assets/ui_extra/hud/hud_life.png",
  hudTarget: "assets/ui_extra/hud/hud_target.png",
  hudEffect: "assets/ui_extra/hud/hud_effect.png",
  hudAlert: "assets/ui_extra/hud/hud_alert.png",
  progressFill: "assets/ui_extra/hud/progress_fill_gold.png",
  sliderTrack: "assets/ui_extra/hud/slider_track.png",
  sliderFill: "assets/ui_extra/hud/slider_fill_lavender.png",
  sliderKnob: "assets/ui_extra/hud/slider_knob.png",
  lock: "assets/ui_extra/hud/lock.png",
  musicNote: "assets/ui_extra/hud/music_note.png",
  volumeOn: "assets/ui_extra/hud/volume_on.png",
  volumeOff: "assets/ui_extra/hud/volume_off.png",
  retry: "assets/ui_extra/hud/retry.png",
  resume: "assets/ui_extra/hud/resume.png",
  invincibilityRing: "assets/ui_extra/effects/invincibility_ring.png",
  magnetField: "assets/ui_extra/effects/magnet_field.png",
  speedStreaks: "assets/ui_extra/effects/speed_streaks.png",
  rainbowAura: "assets/ui_extra/effects/rainbow_aura.png",
  itemGlow: "assets/ui_extra/effects/item_glow.png",
  goldSparkles: "assets/ui_extra/effects/gold_sparkles.png",
};

const bgmPaths = {
  1: "assets/bgm/stage01_summer.mp3",
  2: "assets/bgm/stage02_swan_lake.mp3",
  3: "assets/bgm/stage03_little_star.mp3",
  4: "assets/bgm/stage04_pomp.mp3",
  5: "assets/bgm/stage05_fate.mp3",
  6: "assets/bgm/stage06_fantaisie.mp3",
};

const bgmAudios = {};
let currentBgmStage = null;

Object.entries(bgmPaths).forEach(([stage, path]) => {
  const audio = new Audio(path);
  audio.loop = true;
  audio.preload = "auto";
  bgmAudios[stage] = audio;
});

function syncBgmVolume() {
  Object.values(bgmAudios).forEach((audio) => {
    audio.volume = scene.volume / 100;
  });
}

function playStageBgm(stage) {
  syncBgmVolume();
  if (currentBgmStage !== null && bgmAudios[currentBgmStage]) {
    bgmAudios[currentBgmStage].pause();
  }

  currentBgmStage = String(stage);
  const audio = bgmAudios[currentBgmStage];
  if (!audio) return;
  if (audio.currentTime === 0) audio.load();
  const playRequest = audio.play();
  if (playRequest && typeof playRequest.catch === "function") {
    playRequest.catch(() => {});
  }
}

function stopStageBgm() {
  if (currentBgmStage !== null && bgmAudios[currentBgmStage]) {
    bgmAudios[currentBgmStage].pause();
  }
  currentBgmStage = null;
}

function pauseStageBgm() {
  if (currentBgmStage !== null && bgmAudios[currentBgmStage]) {
    bgmAudios[currentBgmStage].pause();
  }
}

function resumeStageBgm() {
  if (scene.screen !== "playing" || scene.gameOver || scene.meeting) return;
  syncBgmVolume();
  const audio = bgmAudios[currentBgmStage];
  if (!audio) return;
  const playRequest = audio.play();
  if (playRequest && typeof playRequest.catch === "function") {
    playRequest.catch(() => {});
  }
}

function createPreloadImage(path) {
  const image = new Image();
  image.src = path;
  return image;
}

Object.entries(backgroundAssetPaths).forEach(([stage, path]) => {
  gameAssetImages.backgrounds[stage] = createPreloadImage(path);
});
Object.entries(itemAssetPaths).forEach(([id, path]) => {
  gameAssetImages.items[id] = createPreloadImage(path);
});
Object.entries(uiAssetPaths).forEach(([id, path]) => {
  gameAssetImages.ui[id] = createPreloadImage(path);
});
Object.entries(uiExtraAssetPaths).forEach(([id, path]) => {
  gameAssetImages.uiExtra[id] = createPreloadImage(path);
});

function isAssetReady(image) {
  return image && image.complete && image.naturalWidth > 0;
}

function drawAssetContained(image, x, y, width, height) {
  if (!isAssetReady(image)) return false;
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
  const drawnWidth = image.naturalWidth * scale;
  const drawnHeight = image.naturalHeight * scale;
  ctx.drawImage(
    image,
    x + (width - drawnWidth) / 2,
    y + (height - drawnHeight) / 2,
    drawnWidth,
    drawnHeight,
  );
  return true;
}

function drawAssetCentered(image, x, y, size) {
  if (!isAssetReady(image)) return false;
  ctx.drawImage(image, x - size / 2, y - size / 2, size, size);
  return true;
}

function getDrawnAssetRect(image, x, y, width, height) {
  if (!isAssetReady(image)) return null;
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
  const drawnWidth = image.naturalWidth * scale;
  const drawnHeight = image.naturalHeight * scale;
  return {
    x: x + (width - drawnWidth) / 2,
    y: y + (height - drawnHeight) / 2,
    width: drawnWidth,
    height: drawnHeight,
  };
}

function getWrappedTextLines(text, maxWidth, font) {
  ctx.save();
  ctx.font = font;
  const sourceLines = String(text).split("\n");
  const output = [];
  sourceLines.forEach((sourceLine) => {
    const words = sourceLine.trim().split(/\s+/);
    let line = "";
    words.forEach((word) => {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= maxWidth) {
        line = next;
      } else {
        if (line) output.push(line);
        line = word;
      }
    });
    if (line) output.push(line);
  });
  ctx.restore();
  return output;
}

function drawWrappedTextLines(lines, centerX, topY, lineHeight) {
  lines.forEach((line, index) => {
    ctx.fillText(line, centerX, topY + index * lineHeight);
  });
}
const itemSpeedLevels = [
  { name: "느리게", min: 1, max: 1.4 },
  { name: "중간", min: 1.4, max: 1.9 },
  { name: "빠르게", min: 2.4, max: 3.2 },
];
const timedDifficulty = {
  firstStage: 4,
  gracePeriod: 10000,
  interval: 10000,
  speedIncrease: 0.5,
  maxSpeed: 9,
  stageOverrides: {
    5: { speedIncrease: 0.3, maxSpeed: 7.5 },
    6: { speedIncrease: 0.3, maxSpeed: 7.5 },
  },
};
const allDecoyTypes = [...new Set(itemTypes)].filter(
  (type) => type !== "sunflower" && type !== "crown",
);
const itemLaneCount = 14;
const activeItemLanes = [0, 2, 4, 6, 8, 10, 12];
const rainbowBubbleSettings = {
  4: { count: 2, interval: 18000 },
  5: { count: 3, interval: 15000 },
  6: { count: 4, interval: 12000 },
};
const invincibilityDuration = 10000;
const speedBoostDuration = 10000;
const speedBoostMultiplier = 1.8;
const magnetDuration = 15000;
const magnetRange = 280;
const magnetPullSpeed = 5;
const rainbowColors = ["#ff4d6d", "#ff9f1c", "#ffe34d", "#4bd37b", "#37b9ff", "#9d70ff"];

const stages = {
  1: {
    song: "비발디 - 사계 중 여름",
    title: "여름",
    target: "sunflower",
    targetChance: 4 / 14,
    decoyTypes: ["snowflake", "snowman", "leaf", "star"],
    dialogue: [
      "만나서 반가워, 컨덕터.",
      "나는 비발디의 사계 중 여름.",
      "여름이라고 불러줘.",
      "날 깨워줘서 고마워!",
    ],
    speeds: itemSpeedLevels,
  },
  2: {
    song: "차이콥스키 - 백조의 호수",
    title: "백조",
    target: "swan",
    targetChance: 5 / 14,
    decoyTypes: allDecoyTypes.filter((type) => type !== "swan"),
    dialogue: [
      "…나를 깨운 건 너구나.",
      "나는 차이콥스키의 백조의 호수.",
      "백조라고 불러줘.",
      "이 고요한 밤, 함께 건너가자.",
    ],
    speeds: [
      { name: "느리게", min: 1.5, max: 2 },
      { name: "중간", min: 2.2, max: 2.8 },
      { name: "빠르게", min: 3.2, max: 4 },
    ],
  },
  3: {
    song: "모차르트 - 작은 별 변주곡",
    title: "별",
    target: "star",
    targetChance: 4 / 14,
    decoyTypes: allDecoyTypes.filter((type) => type !== "star"),
    dialogue: [
      "우와, 드디어 만났다!",
      "나는 모차르트의 작은 별 변주곡!",
      "그냥 별이라고 불러도 돼!",
      "나랑 같이 반짝반짝 모험하자!",
    ],
    speeds: [
      { name: "느리게", min: 2.2, max: 2.8 },
      { name: "중간", min: 3.1, max: 3.7 },
      { name: "빠르게", min: 4.2, max: 5 },
    ],
  },
  4: {
    song: "엘가 - 위풍당당 행진곡",
    title: "위풍당당",
    target: "crown",
    targetChance: 3 / 14,
    decoyTypes: allDecoyTypes,
    dialogue: [
      "흥, 내가 올 줄 알았지?",
      "엘가의 위풍당당 행진곡이야.",
      "이 무대에 어울리는 건 나뿐이지!",
      "자, 내 뒤를 따라오라고!",
    ],
    speeds: [
      { name: "느리게", min: 2.8, max: 3.4 },
      { name: "중간", min: 3.8, max: 4.5 },
      { name: "빠르게", min: 5, max: 6 },
    ],
  },
  5: {
    song: "베토벤 - 교향곡 5번 운명",
    title: "운명",
    target: "redYarn",
    targetChance: 2 / 14,
    decoyTypes: allDecoyTypes.filter((type) => type !== "redYarn"),
    dialogue: [
      "마침내 만났네, 나의 운명.",
      "베토벤 교향곡 5번, 운명이야.",
      "이 붉은 실이 우리를 이어 줬어.",
      "어떤 길을 가도, 난 널 찾아낼 거야.",
    ],
    speeds: [
      { name: "느리게", min: 3, max: 3.6 },
      { name: "중간", min: 3.8, max: 4.6 },
      { name: "빠르게", min: 5.2, max: 6.2 },
    ],
  },
  6: {
    song: "쇼팽 - 환상 즉흥곡",
    title: "환상 즉흥곡",
    target: "flower",
    targetChance: 2 / 10,
    decoyTypes: allDecoyTypes.filter((type) => type !== "flower"),
    dialogue: [
      "꽃향기를 따라 여기까지 왔구나!",
      "나는 쇼팽의 환상 즉흥곡이야.",
      "햇살 아래 피어난 꽃처럼 반짝이지?",
      "이 꽃밭에서 함께 춤춰 보자!",
    ],
    speeds: [
      { name: "느리게", min: 3, max: 3.6 },
      { name: "중간", min: 3.8, max: 4.6 },
      { name: "빠르게", min: 5.2, max: 6.2 },
    ],
  },
};

const meetingImages = {
  1: new Image(),
  2: new Image(),
  3: new Image(),
  4: new Image(),
  5: new Image(),
  6: new Image(),
};

meetingImages[1].src = "assets/musica-summer.png";
meetingImages[2].src = "assets/musica-swan.png";
meetingImages[3].src = "assets/musica-star.png";
meetingImages[4].src = "assets/musica-march.png";
meetingImages[5].src = "assets/musica-fate.png";
meetingImages[6].src = "assets/musica-fantasy.png";

const conductorSprites = {
  walk: [],
  conductLeft: [],
  conductRight: [],
};
for (let frame = 1; frame <= 4; frame += 1) {
  const walk = new Image();
  walk.src = `assets/conductor_sprites/frames/walk_0${frame}.png`;
  conductorSprites.walk.push(walk);

  const conductRight = new Image();
  conductRight.src = `assets/conductor_sprites/frames/conduct_0${frame}.png`;
  conductorSprites.conductRight.push(conductRight);

  const conductLeft = new Image();
  conductLeft.src = `assets/conductor_sprites/frames/conduct_0${frame + 4}.png`;
  conductorSprites.conductLeft.push(conductLeft);
}

// ===== 이벤트 =====
window.addEventListener("keydown", (event) => {
  if (scene.screen === "start") {
    scene.screen = "story";
    event.preventDefault();
    return;
  }
  if (scene.screen === "story") {
    startStage(1);
    event.preventDefault();
    return;
  }
  if (scene.gameOver && event.key.toLowerCase() === "r") {
    resetGame();
    event.preventDefault();
    return;
  }
  if (event.key.toLowerCase() === "p") {
    if (scene.screen === "playing") pauseGame();
    else if (scene.screen === "paused") resumeGame();
    event.preventDefault();
    return;
  }
  if (event.key.toLowerCase() === "m") {
    if (!event.repeat) {
      if (scene.volume > 0) {
        scene.previousVolume = scene.volume;
        scene.volume = 0;
      } else {
        scene.volume = scene.previousVolume || 70;
      }
      syncBgmVolume();
    }
    event.preventDefault();
    return;
  }
  if (event.key.toLowerCase() === "d") {
    if (!event.repeat) {
      showDebug = !showDebug;
      showHitbox = showDebug;
    }
    event.preventDefault();
    return;
  }
  if (event.key === "Escape") {
    if (scene.screen === "playing") pauseGame();
    else if (scene.screen === "paused") resumeGame();
    else if (scene.screen === "controls") scene.screen = "paused";
    scene.keys.left = false;
    scene.keys.right = false;
    event.preventDefault();
    return;
  }
  if (
    event.key === "ArrowUp" ||
    event.key === "ArrowDown" ||
    event.code === "Space"
  ) {
    event.preventDefault();
    return;
  }
  if (scene.screen !== "playing" || scene.gameOver || scene.meeting) return;
  if (event.key === "ArrowLeft") {
    scene.keys.left = true;
    event.preventDefault();
  }
  if (event.key === "ArrowRight") {
    scene.keys.right = true;
    event.preventDefault();
  }
});

window.addEventListener("keyup", (event) => {
  if (event.key === "ArrowLeft") scene.keys.left = false;
  if (event.key === "ArrowRight") scene.keys.right = false;
});

window.addEventListener("click", (event) => {
  const { x, y } = getCanvasPoint(event);
  if (scene.screen === "home") {
    if (isInsideButton(x, y, getHomeButtonBounds())) scene.screen = "levels";
    return;
  }
  if (scene.screen === "levels") {
    for (let stage = 1; stage <= 10; stage += 1) {
      if (stage <= 6 && isInsideButton(x, y, getLevelCardBounds(stage))) {
        prepareStage(stage);
        return;
      }
    }
    if (isInsideButton(x, y, getLevelHomeButtonBounds())) scene.screen = "home";
    return;
  }
  if (scene.screen === "stageIntro") {
    if (isInsideButton(x, y, getStageIntroButtonBounds())) {
      const stage = scene.pendingStage;
      scene.pendingStage = null;
      startStage(stage);
    }
    return;
  }
  if (scene.screen === "paused") {
    if (isInsideButton(x, y, getPauseButtonBounds("resume"))) {
      resumeGame();
    } else if (isInsideButton(x, y, getPauseButtonBounds("home"))) {
      scene.screen = "home";
    } else if (isInsideButton(x, y, getPauseButtonBounds("levels"))) {
      scene.screen = "levels";
    } else if (isInsideButton(x, y, getPauseButtonBounds("controls"))) {
      scene.screen = "controls";
    }
    return;
  }
  if (scene.screen === "controls") {
    if (isInsideButton(x, y, getPauseButtonBounds("controlsBack"))) {
      scene.screen = "paused";
    }
    return;
  }
  if (scene.meeting) {
    const button = getMeetingButtonBounds();
    if (isInsideButton(x, y, button)) {
      if (scene.stage < 6) prepareStage(scene.stage + 1);
      else scene.screen = "levels";
    }
  } else if (scene.gameOver) {
    const button = getRestartButtonBounds();
    if (isInsideButton(x, y, button)) resetGame();
  }
});

canvas.addEventListener("pointerdown", (event) => {
  if (scene.screen !== "paused") return;
  const { x, y } = getCanvasPoint(event);
  const slider = getVolumeSliderBounds();
  if (isInsideButton(x, y, slider)) {
    scene.draggingVolume = true;
    updateVolumeFromPointer(x);
    canvas.setPointerCapture(event.pointerId);
  }
});

canvas.addEventListener("pointermove", (event) => {
  if (!scene.draggingVolume) return;
  updateVolumeFromPointer(getCanvasPoint(event).x);
});

canvas.addEventListener("pointerup", () => {
  scene.draggingVolume = false;
});

canvas.addEventListener("pointercancel", () => {
  scene.draggingVolume = false;
});

window.addEventListener("blur", () => {
  scene.keys.left = false;
  scene.keys.right = false;
  scene.draggingVolume = false;
});

// ===== 함수: 아이템 생성과 배경 그리기 =====
// 태양 반지름을 기준으로 작은 구름과 큰 구름을 무작위로 만든다.
function createDriftingCloud(x = Math.random() * scene.width) {
  const sizeType = Math.floor(Math.random() * 3);
  const sizeMultiplier = [
    0.4 + Math.random() * 0.15,
    0.65,
    0.8 + Math.random() * 0.15,
  ][sizeType];

  return {
    x,
    y: 40 + Math.random() * 235,
    radius: scene.sun.radius * sizeMultiplier,
    speed: 0.35 + Math.random() * 0.45,
  };
}

// 아이템 하나의 종류, 위치, 낙하 속도를 각각 무작위로 정한다.
function createRandomItem(
  y = Math.random() * scene.height,
  lane = Math.floor(Math.random() * itemLaneCount),
) {
  const stage = stages[scene.stage];
  const targetType = Math.random() < stage.targetChance;
  const type = targetType
    ? stage.target
    : stage.decoyTypes[Math.floor(Math.random() * stage.decoyTypes.length)];
  const speedLevels = stage.speeds;
  const speedLevel = speedLevels[Math.floor(Math.random() * speedLevels.length)];
  const baseSpeed =
    speedLevel.min + Math.random() * (speedLevel.max - speedLevel.min);
  const margin = scene.itemSize * 2;
  const laneWidth = (scene.width - margin * 2) / itemLaneCount;

  return {
    type,
    x: margin + laneWidth * (lane + 0.5),
    lane,
    y,
    speed: baseSpeed,
    baseSpeed,
    speedLevel: speedLevel.name,
    collectible: type === stage.target,
  };
}

// 아이템은 화면 위쪽에 대기하고, 준비 시간이 지나면 떨어지기 시작한다.
scene.items = activeItemLanes.map((lane) =>
  createRandomItem(
    -Math.random() * (scene.height + scene.itemSize * 2),
    lane,
  ),
);

// 적란운이 넓게 발달한 하늘 배경과 햇빛을 그린다.
function drawSky() {
  // 위쪽에서 아래쪽으로 변하는 하늘색 그라데이션을 만든다.
  const sky = ctx.createLinearGradient(0, 0, 0, scene.height);
  // 그라데이션의 시작 지점에 하늘 위쪽 색을 넣는다.
  sky.addColorStop(0, colors.skyTop);
  // 그라데이션의 끝 지점에 하늘 아래쪽 색을 넣는다.
  sky.addColorStop(1, colors.skyBottom);
  // 만든 그라데이션을 채우기 색으로 선택한다.
  ctx.fillStyle = sky;
  // 캔버스 전체를 그라데이션으로 칠한다.
  ctx.fillRect(0, 0, scene.width, scene.height);

  // 화면 오른쪽 위에서 숨 쉬듯 빛나는 여름 햇살을 그린다.
  const sunPulse = 1 + Math.sin(performance.now() / 450) * 0.07;
  const rayInner = scene.sun.radius + 7;
  const rayOuter = scene.sun.radius + 13 + sunPulse * 5;
  // 현재 그리기 설정을 저장해 그림자 효과가 다른 그림에 번지지 않게 한다.
  ctx.save();
  ctx.translate(scene.sun.x, scene.sun.y);
  ctx.rotate(performance.now() / 9000);
  ctx.strokeStyle = "rgb(255 209 102 / 72%)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (let ray = 0; ray < 12; ray += 1) {
    const angle = (Math.PI * 2 * ray) / 12;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * rayInner, Math.sin(angle) * rayInner);
    ctx.lineTo(Math.cos(angle) * rayOuter, Math.sin(angle) * rayOuter);
    ctx.stroke();
  }
  ctx.translate(-scene.sun.x, -scene.sun.y);
  // 태양 주위에 번지는 빛의 색을 지정한다.
  ctx.shadowColor = "rgb(255 209 102 / 70%)";
  // 빛 번짐의 크기를 지정한다.
  ctx.shadowBlur = 24 + sunPulse * 18;
  // 태양을 칠할 색을 지정한다.
  ctx.fillStyle = colors.sun;
  // 태양 원을 그릴 경로를 시작한다.
  ctx.beginPath();
  // 설정한 중심 좌표와 반지름으로 태양 원을 만든다.
  ctx.arc(scene.sun.x, scene.sun.y, scene.sun.radius * sunPulse, 0, Math.PI * 2);
  // 태양 원을 색칠한다.
  ctx.fill();
  // 저장했던 기본 그리기 설정으로 되돌린다.
  ctx.restore();

  // 하늘 전체를 차지하는 크고 층진 적란운 덩어리를 그린다.
  drawCumulonimbusSky();
  drawDriftingClouds();
}

// 백조의 호수 스테이지에 별빛과 불빛이 비치는 밤 호수를 그린다.
function drawNightLake() {
  const sky = ctx.createLinearGradient(0, 0, 0, scene.height);
  sky.addColorStop(0, "#101b39");
  sky.addColorStop(0.52, "#293d63");
  sky.addColorStop(1, "#52627a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, scene.width, scene.height);

  scene.stars.forEach(({ x, y, radius }) => {
    ctx.fillStyle = "rgb(255 246 218 / 82%)";
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#f4e9c5";
  ctx.beginPath();
  ctx.arc(650, 96, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a2948";
  ctx.beginPath();
  ctx.arc(665, 83, 31, 0, Math.PI * 2);
  ctx.fill();

  const lake = ctx.createLinearGradient(0, 255, 0, 485);
  lake.addColorStop(0, "#344c70");
  lake.addColorStop(1, "#17263e");
  ctx.fillStyle = lake;
  ctx.fillRect(0, 255, scene.width, 230);

  ctx.save();
  ctx.globalAlpha = 0.78;
  for (let reflection = 0; reflection < 29; reflection += 1) {
    const y = 282 + reflection * 6.1;
    const width = 13 + Math.sin(performance.now() / 220 + reflection) * 7;
    const x = 398 + Math.sin(reflection * 2.3) * (18 + reflection * 1.2);
    ctx.strokeStyle = reflection % 3 === 0 ? "#ffc16b" : "#f08c54";
    ctx.lineWidth = 2 + (reflection % 3);
    ctx.beginPath();
    ctx.moveTo(x - width, y);
    ctx.quadraticCurveTo(x, y + Math.sin(performance.now() / 280 + reflection) * 3, x + width, y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = "#302a2b";
  ctx.beginPath();
  ctx.moveTo(0, 442);
  ctx.quadraticCurveTo(150, 425, 300, 447);
  ctx.quadraticCurveTo(470, 463, 620, 438);
  ctx.quadraticCurveTo(720, 425, scene.width, 444);
  ctx.lineTo(scene.width, scene.height);
  ctx.lineTo(0, scene.height);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgb(194 205 198 / 45%)";
  ctx.lineWidth = 2;
  for (let glint = 0; glint < 24; glint += 1) {
    const x = (glint * 53 + 17) % scene.width;
    const y = 466 + (glint * 19) % 118;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 10 + (glint % 5) * 3, y - 2);
    ctx.stroke();
  }
}

// 위풍당당 행진곡에 어울리는 붉은 융단과 황금빛 왕실 홀을 그린다.
function drawRoyalHall() {
  const wall = ctx.createLinearGradient(0, 0, 0, 460);
  wall.addColorStop(0, "#381b35");
  wall.addColorStop(0.58, "#713346");
  wall.addColorStop(1, "#b36b42");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, scene.width, scene.height);

  const glow = ctx.createRadialGradient(400, 180, 12, 400, 180, 330);
  glow.addColorStop(0, "rgb(255 218 139 / 35%)");
  glow.addColorStop(1, "rgb(255 218 139 / 0%)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, scene.width, 420);

  ctx.fillStyle = "#39213b";
  ctx.beginPath();
  ctx.moveTo(238, 280);
  ctx.lineTo(238, 190);
  ctx.arc(400, 190, 162, Math.PI, 0);
  ctx.lineTo(562, 280);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#a85c4c";
  ctx.beginPath();
  ctx.moveTo(262, 278);
  ctx.lineTo(262, 190);
  ctx.arc(400, 190, 138, Math.PI, 0);
  ctx.lineTo(538, 278);
  ctx.closePath();
  ctx.fill();

  [42, 168, 618, 744].forEach((x) => {
    ctx.fillStyle = "#d3a753";
    ctx.fillRect(x, 90, 30, 365);
    ctx.fillStyle = "#f4d889";
    ctx.fillRect(x - 7, 85, 44, 13);
    ctx.fillRect(x - 5, 135, 40, 8);
    ctx.fillRect(x - 5, 426, 40, 13);
    ctx.fillStyle = "rgb(255 240 184 / 30%)";
    ctx.fillRect(x + 6, 148, 5, 267);
    ctx.fillStyle = "#713346";
    ctx.fillRect(x + 13, 155, 4, 245);
  });

  ctx.fillStyle = "#d8b15c";
  ctx.fillRect(312, 289, 176, 5);
  ctx.fillRect(332, 316, 136, 4);
  ctx.fillStyle = "#f2dfad";
  ctx.font = "bold 18px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("✦", 400, 278);

  const floor = ctx.createLinearGradient(0, 438, 0, scene.height);
  floor.addColorStop(0, "#5c2940");
  floor.addColorStop(1, "#251d32");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 438, scene.width, scene.height - 438);

  ctx.fillStyle = "#8b263f";
  ctx.beginPath();
  ctx.moveTo(240, 438);
  ctx.lineTo(560, 438);
  ctx.lineTo(690, scene.height);
  ctx.lineTo(110, scene.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgb(248 214 139 / 58%)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(240, 438);
  ctx.lineTo(110, scene.height);
  ctx.moveTo(560, 438);
  ctx.lineTo(690, scene.height);
  ctx.stroke();
  ctx.textAlign = "start";
}

// 운명의 붉은 실과 거대한 시계가 드리운 황혼의 무대를 그린다.
function drawFateStage() {
  const sky = ctx.createLinearGradient(0, 0, 0, scene.height);
  sky.addColorStop(0, "#211c35");
  sky.addColorStop(0.52, "#573149");
  sky.addColorStop(1, "#bd6654");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, scene.width, scene.height);

  const glow = ctx.createRadialGradient(400, 210, 10, 400, 210, 260);
  glow.addColorStop(0, "rgb(255 190 139 / 24%)");
  glow.addColorStop(1, "rgb(255 190 139 / 0%)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, scene.width, 470);

  ctx.save();
  ctx.globalAlpha = 0.62;
  ctx.strokeStyle = "#e7cda9";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(400, 207, 116, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(400, 207, 99, Math.PI, Math.PI * 2);
  ctx.stroke();
  for (let mark = 0; mark <= 8; mark += 1) {
    const angle = Math.PI + (mark * Math.PI) / 8;
    const inner = 101;
    const outer = mark % 2 === 0 ? 116 : 110;
    ctx.beginPath();
    ctx.moveTo(400 + Math.cos(angle) * inner, 207 + Math.sin(angle) * inner);
    ctx.lineTo(400 + Math.cos(angle) * outer, 207 + Math.sin(angle) * outer);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = "#30243a";
  ctx.beginPath();
  ctx.moveTo(0, 408);
  ctx.quadraticCurveTo(170, 375, 330, 416);
  ctx.quadraticCurveTo(520, 378, 690, 411);
  ctx.quadraticCurveTo(750, 395, scene.width, 410);
  ctx.lineTo(scene.width, scene.height);
  ctx.lineTo(0, scene.height);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#433444";
  ctx.beginPath();
  ctx.moveTo(0, 455);
  ctx.quadraticCurveTo(170, 430, 330, 462);
  ctx.quadraticCurveTo(520, 432, 690, 455);
  ctx.quadraticCurveTo(750, 444, scene.width, 458);
  ctx.lineTo(scene.width, scene.height);
  ctx.lineTo(0, scene.height);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.globalAlpha = 0.72;
  ctx.strokeStyle = "#d94b62";
  ctx.lineWidth = 2;
  ctx.shadowColor = "#e7465f";
  ctx.shadowBlur = 9;
  [
    [-20, 294, 230, 316, 555, 394, 820, 454],
    [820, 332, 588, 356, 265, 420, -20, 448],
    [80, 238, 258, 294, 522, 351, 710, 455],
    [710, 232, 536, 291, 280, 353, 92, 454],
  ].forEach(([x1, y1, cx1, cy1, cx2, cy2, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x2, y2);
    ctx.stroke();
  });
  ctx.restore();

  ctx.strokeStyle = "rgb(235 213 181 / 55%)";
  ctx.lineWidth = 2;
  for (let grass = 0; grass < 34; grass += 1) {
    const x = (grass * 97 + 23) % scene.width;
    const y = 470 + (grass * 29) % 115;
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x - 3, y);
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x + 4, y - 2);
    ctx.stroke();
  }
}

// 시계와 붉은 실을 무대 장식으로 품은 대형 오케스트라 홀을 그린다.
function drawOrchestraHall() {
  const wall = ctx.createLinearGradient(0, 0, 0, 438);
  wall.addColorStop(0, "#191624");
  wall.addColorStop(0.55, "#382536");
  wall.addColorStop(1, "#76503f");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, scene.width, scene.height);

  const stageGlow = ctx.createRadialGradient(400, 300, 10, 400, 300, 390);
  stageGlow.addColorStop(0, "rgb(255 214 151 / 39%)");
  stageGlow.addColorStop(1, "rgb(255 214 151 / 0%)");
  ctx.fillStyle = stageGlow;
  ctx.fillRect(0, 0, scene.width, 450);

  ctx.fillStyle = "#251b2c";
  ctx.beginPath();
  ctx.moveTo(132, 335);
  ctx.lineTo(132, 147);
  ctx.quadraticCurveTo(400, -35, 668, 147);
  ctx.lineTo(668, 335);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#b68b56";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(133, 332);
  ctx.lineTo(133, 147);
  ctx.quadraticCurveTo(400, -29, 667, 147);
  ctx.lineTo(667, 332);
  ctx.stroke();
  ctx.strokeStyle = "rgb(235 205 151 / 54%)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(157, 325);
  ctx.lineTo(157, 157);
  ctx.quadraticCurveTo(400, 5, 643, 157);
  ctx.lineTo(643, 325);
  ctx.stroke();

  for (let balcony = 0; balcony < 2; balcony += 1) {
    const y = 206 + balcony * 80;
    ctx.fillStyle = balcony === 0 ? "#472836" : "#392333";
    ctx.fillRect(0, y, scene.width, 56);
    ctx.fillStyle = "#bd9257";
    ctx.fillRect(0, y + 51, scene.width, 6);
    for (let seat = 0; seat < 16; seat += 1) {
      const x = 14 + seat * 51;
      ctx.fillStyle = "rgb(236 200 135 / 35%)";
      ctx.fillRect(x, y + 11, 34, 30);
      ctx.fillStyle = "#8b3c48";
      ctx.fillRect(x + 4, y + 16, 26, 19);
    }
  }

  ctx.strokeStyle = "#d1a96b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(400, 0);
  ctx.lineTo(400, 31);
  ctx.stroke();
  ctx.fillStyle = "#e4c47d";
  ctx.beginPath();
  ctx.arc(400, 49, 12, 0, Math.PI * 2);
  ctx.fill();
  for (let ray = 0; ray < 12; ray += 1) {
    const angle = (ray * Math.PI * 2) / 12;
    const outer = ray % 2 === 0 ? 46 : 34;
    ctx.strokeStyle = ray % 2 === 0 ? "#e4c47d" : "#a9744e";
    ctx.lineWidth = ray % 2 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(400 + Math.cos(angle) * 15, 49 + Math.sin(angle) * 15);
    ctx.lineTo(400 + Math.cos(angle) * outer, 49 + Math.sin(angle) * outer);
    ctx.stroke();
    if (ray % 2 === 0) {
      ctx.fillStyle = "#ffe8a6";
      ctx.beginPath();
      ctx.arc(400 + Math.cos(angle) * outer, 49 + Math.sin(angle) * outer, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = "#762b42";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(168, 0);
  ctx.quadraticCurveTo(144, 146, 180, 328);
  ctx.lineTo(0, 350);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(scene.width, 0);
  ctx.lineTo(632, 0);
  ctx.quadraticCurveTo(656, 146, 620, 328);
  ctx.lineTo(scene.width, 350);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#d3a753";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(166, 0);
  ctx.quadraticCurveTo(148, 160, 174, 326);
  ctx.moveTo(634, 0);
  ctx.quadraticCurveTo(652, 160, 626, 326);
  ctx.stroke();

  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = "#e7cda9";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(400, 166, 66, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(400, 166, 54, Math.PI, Math.PI * 2);
  ctx.stroke();
  for (let mark = 0; mark <= 8; mark += 1) {
    const angle = Math.PI + (mark * Math.PI) / 8;
    const outer = mark % 2 === 0 ? 65 : 60;
    ctx.beginPath();
    ctx.moveTo(400 + Math.cos(angle) * 55, 166 + Math.sin(angle) * 55);
    ctx.lineTo(400 + Math.cos(angle) * outer, 166 + Math.sin(angle) * outer);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = "#211b27";
  ctx.fillRect(0, 329, scene.width, 117);
  for (let row = 0; row < 3; row += 1) {
    const y = 340 + row * 32;
    const inset = row * 35;
    for (let seat = 0; seat < 13; seat += 1) {
      const x = inset + seat * 69 - 12;
      ctx.fillStyle = "#612b3e";
      ctx.beginPath();
      ctx.roundRect(x, y, 45, 20, 5);
      ctx.fill();
      ctx.fillStyle = "#b58b58";
      ctx.fillRect(x - 2, y + 18, 49, 3);
    }
  }

  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = "#ef5268";
  ctx.lineWidth = 2;
  ctx.shadowColor = "#e7465f";
  ctx.shadowBlur = 8;
  [
    [35, 285, 203, 300, 584, 307, 766, 280],
    [766, 296, 596, 310, 226, 300, 35, 286],
  ].forEach(([x1, y1, cx1, cy1, cx2, cy2, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x2, y2);
    ctx.stroke();
  });
  ctx.restore();

  ctx.fillStyle = "#30243a";
  ctx.fillRect(0, 430, scene.width, scene.height - 430);
  ctx.fillStyle = "#782b43";
  ctx.beginPath();
  ctx.moveTo(250, 430);
  ctx.lineTo(550, 430);
  ctx.lineTo(700, scene.height);
  ctx.lineTo(100, scene.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgb(248 214 139 / 70%)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(250, 430);
  ctx.lineTo(100, scene.height);
  ctx.moveTo(550, 430);
  ctx.lineTo(700, scene.height);
  ctx.stroke();
  ctx.strokeStyle = "rgb(255 221 159 / 22%)";
  ctx.lineWidth = 2;
  for (let floorLine = 0; floorLine < 6; floorLine += 1) {
    const y = 460 + floorLine * 27;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(scene.width, y);
    ctx.stroke();
  }
  ctx.textAlign = "start";
}

// 별똥별이 흐르는 밤하늘과 어두운 들판을 그린다.
function drawShootingStarField() {
  const sky = ctx.createLinearGradient(0, 0, 0, scene.height);
  sky.addColorStop(0, "#11152f");
  sky.addColorStop(0.58, "#29284f");
  sky.addColorStop(1, "#574365");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, scene.width, scene.height);

  scene.stars.forEach(({ x, y, radius }, index) => {
    const twinkle = 0.65 + (Math.sin(performance.now() / 360 + index) + 1) * 0.17;
    ctx.fillStyle = `rgb(255 246 220 / ${twinkle})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  });

  scene.shootingStars.forEach((star) => {
    ctx.save();
    ctx.globalAlpha = Math.min(1, star.life / 12);
    ctx.strokeStyle = "#fff4c2";
    ctx.lineWidth = 2.5;
    ctx.shadowColor = "#ffe58a";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(star.x, star.y);
    ctx.lineTo(star.x + star.length, star.y - star.length * 0.46);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(star.x, star.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.fillStyle = "#262542";
  ctx.beginPath();
  ctx.moveTo(0, 411);
  ctx.quadraticCurveTo(155, 366, 310, 414);
  ctx.quadraticCurveTo(495, 365, 650, 405);
  ctx.quadraticCurveTo(735, 378, scene.width, 405);
  ctx.lineTo(scene.width, scene.height);
  ctx.lineTo(0, scene.height);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#304239";
  ctx.beginPath();
  ctx.moveTo(0, 454);
  ctx.quadraticCurveTo(160, 425, 315, 457);
  ctx.quadraticCurveTo(480, 430, 640, 454);
  ctx.quadraticCurveTo(720, 438, scene.width, 452);
  ctx.lineTo(scene.width, scene.height);
  ctx.lineTo(0, scene.height);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgb(170 202 133 / 72%)";
  ctx.lineWidth = 2;
  for (let grass = 0; grass < 55; grass += 1) {
    const x = (grass * 79 + 18) % scene.width;
    const y = 468 + (grass * 23) % 120;
    ctx.beginPath();
    ctx.moveTo(x, y + 5);
    ctx.lineTo(x - 2, y);
    ctx.moveTo(x, y + 5);
    ctx.lineTo(x + 3, y - 2);
    ctx.stroke();
  }
}

function drawFlowerField() {
  const sky = ctx.createLinearGradient(0, 0, 0, 460);
  sky.addColorStop(0, "#42b9ed");
  sky.addColorStop(0.55, "#8de1ff");
  sky.addColorStop(1, "#e4f8d2");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, scene.width, scene.height);

  const sunGlow = ctx.createRadialGradient(690, 92, 12, 690, 92, 190);
  sunGlow.addColorStop(0, "rgb(255 255 214 / 96%)");
  sunGlow.addColorStop(0.22, "rgb(255 244 145 / 62%)");
  sunGlow.addColorStop(1, "rgb(255 239 122 / 0%)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(470, 0, 330, 300);
  ctx.fillStyle = "#fff8b6";
  ctx.beginPath();
  ctx.arc(690, 92, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgb(255 255 255 / 82%)";
  [[126, 112, 52], [350, 78, 42], [521, 144, 34]].forEach(([x, y, radius]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * 0.28, 0, 0, Math.PI * 2);
    ctx.ellipse(x - radius * 0.34, y - 7, radius * 0.42, radius * 0.3, 0, 0, Math.PI * 2);
    ctx.ellipse(x + radius * 0.25, y - 9, radius * 0.5, radius * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#75cb78";
  ctx.beginPath();
  ctx.moveTo(0, 360);
  ctx.quadraticCurveTo(150, 296, 310, 354);
  ctx.quadraticCurveTo(510, 285, 800, 349);
  ctx.lineTo(800, 480);
  ctx.lineTo(0, 480);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#54b95f";
  ctx.beginPath();
  ctx.moveTo(0, 407);
  ctx.quadraticCurveTo(174, 346, 356, 400);
  ctx.quadraticCurveTo(578, 344, 800, 396);
  ctx.lineTo(800, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#397d43";
  ctx.lineWidth = 31;
  ctx.beginPath();
  ctx.moveTo(126, 433);
  ctx.quadraticCurveTo(135, 153, 400, 143);
  ctx.quadraticCurveTo(665, 153, 674, 433);
  ctx.stroke();
  ctx.strokeStyle = "#79bd5f";
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(126, 433);
  ctx.quadraticCurveTo(135, 153, 400, 143);
  ctx.quadraticCurveTo(665, 153, 674, 433);
  ctx.stroke();

  for (let vine = 0; vine < 17; vine += 1) {
    const side = vine % 2 === 0 ? 1 : -1;
    const t = Math.floor(vine / 2) / 8;
    const x = side === 1 ? 126 + 274 * t : 400 + 274 * t;
    const archT = (x - 126) / 548;
    const y = 143 + 290 * 4 * (archT - 0.5) ** 2;
    ctx.fillStyle = vine % 3 === 0 ? "#2f944b" : "#438f48";
    ctx.beginPath();
    ctx.ellipse(x + side * 13, y, 14, 6, side * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let bloom = 0; bloom < 27; bloom += 1) {
    const t = bloom / 26;
    const x = 126 + 548 * t;
    const y = 143 + 290 * 4 * (t - 0.5) ** 2;
    const size = 8 + (bloom % 3) * 2;
    ctx.fillStyle = "#ffd7a3";
    ctx.beginPath();
    ctx.arc(x, y, size + 3, 0, Math.PI * 2);
    ctx.fill();
    drawFlowerIcon(x, y, size);
  }
  ctx.restore();

  const fieldFlowerColors = ["#fff0a8", "#fff5f1", "#f7a4c4", "#c2a8ff"];
  for (let bloom = 0; bloom < 58; bloom += 1) {
    const x = (bloom * 137 + 19) % scene.width;
    const y = 421 + (bloom * 43) % 175;
    const size = 4 + (bloom % 4);
    ctx.strokeStyle = "#347f42";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + size * 2);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = fieldFlowerColors[bloom % fieldFlowerColors.length];
    for (let petal = 0; petal < 5; petal += 1) {
      const angle = (petal * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(x + Math.cos(angle) * size * 0.75, y + Math.sin(angle) * size * 0.75, size * 0.43, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#f2b83e";
    ctx.beginPath();
    ctx.arc(x, y, size * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
}

function updateShootingStars() {
  if (scene.stage !== 3) {
    scene.shootingStars = [];
    return;
  }

  const now = performance.now();
  if (now >= scene.nextShootingStarAt) {
    scene.shootingStars.push({
      x: 120 + Math.random() * (scene.width - 120),
      y: 25 + Math.random() * 175,
      length: 28 + Math.random() * 38,
      life: 24,
    });
    scene.nextShootingStarAt = now + 650 + Math.random() * 850;
  }

  scene.shootingStars.forEach((star) => {
    star.x -= 5.2;
    star.y += 2.8;
    star.life -= 1;
  });
  scene.shootingStars = scene.shootingStars.filter(
    (star) => star.life > 0 && star.x > -60,
  );
}

// 작은 구름들이 서로 다른 속도로 하늘을 지나가게 한다.
function drawDriftingClouds() {
  scene.clouds.forEach(({ x, y, radius }) => {
    ctx.save();
    ctx.fillStyle = "rgb(153 198 221 / 32%)";
    ctx.beginPath();
    ctx.ellipse(x, y + radius * 0.18, radius * 1.45, radius * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgb(222 242 252 / 48%)";
    ctx.beginPath();
    ctx.ellipse(x - radius * 0.8, y + radius * 0.12, radius * 0.72, radius * 0.48, 0, 0, Math.PI * 2);
    ctx.ellipse(x - radius * 0.2, y - radius * 0.12, radius * 0.82, radius * 0.72, 0, 0, Math.PI * 2);
    ctx.ellipse(x + radius * 0.58, y - radius * 0.02, radius * 0.78, radius * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function updateClouds() {
  scene.clouds.forEach((cloud) => {
    cloud.x += cloud.speed;
    if (cloud.x > scene.width + cloud.radius * 2.4) {
      Object.assign(
        cloud,
        createDriftingCloud(-cloud.radius * 2.4 - Math.random() * 180),
      );
    }
  });
}

// 화면 폭을 가로지르며 높이 솟은 적란운 하늘 배경을 그린다.
function drawCumulonimbusSky() {
  // 구름 배경을 그리기 전의 Canvas 설정을 저장한다.
  ctx.save();
  // 화면 아래를 가로지르고 여러 봉우리가 솟는 적란운 외곽선을 만든다.
  ctx.beginPath();
  ctx.moveTo(0, scene.cumulonimbus.baseY - 28);
  ctx.quadraticCurveTo(27, 278, 66, 261);
  ctx.quadraticCurveTo(34, 228, 77, 205);
  ctx.quadraticCurveTo(55, 166, 105, 151);
  ctx.quadraticCurveTo(120, 111, 160, 127);
  ctx.quadraticCurveTo(198, 81, 232, 112);
  ctx.quadraticCurveTo(269, 91, 297, 137);
  ctx.quadraticCurveTo(335, 139, 347, 179);
  ctx.quadraticCurveTo(374, 156, 389, 116);
  ctx.quadraticCurveTo(374, 72, 423, 52);
  ctx.quadraticCurveTo(458, 23, 493, 67);
  ctx.quadraticCurveTo(541, 39, 568, 88);
  ctx.quadraticCurveTo(602, 92, 613, 137);
  ctx.quadraticCurveTo(650, 124, 675, 166);
  ctx.quadraticCurveTo(725, 161, 741, 207);
  ctx.quadraticCurveTo(783, 216, scene.width, 269);
  ctx.lineTo(scene.width, scene.cumulonimbus.baseY);
  ctx.lineTo(0, scene.cumulonimbus.baseY);
  ctx.closePath();

  // 위쪽은 밝고 아래쪽은 푸른 회색인 구름 빛을 만든다.
  const cloudLight = ctx.createLinearGradient(0, 50, 0, scene.cumulonimbus.baseY);
  cloudLight.addColorStop(0, "#ffffff");
  cloudLight.addColorStop(0.48, "#eaf7ff");
  cloudLight.addColorStop(1, "#91b8d2");
  ctx.fillStyle = cloudLight;
  // 적란운 전체를 밝은 구름빛으로 채운다.
  ctx.fill();

  // 구름의 아래쪽을 잘라 음영이 윗부분을 덮지 않도록 한다.
  ctx.clip();
  const cloudShadow = ctx.createLinearGradient(0, 205, 0, scene.cumulonimbus.baseY);
  cloudShadow.addColorStop(0, "rgb(97 143 177 / 0%)");
  cloudShadow.addColorStop(1, "rgb(65 105 142 / 62%)");
  ctx.fillStyle = cloudShadow;
  // 적란운 밑면에 깊이감 있는 푸른 회색 그림자를 더한다.
  ctx.fillRect(0, 205, scene.width, scene.cumulonimbus.baseY - 205);

  // 구름 덩어리 아래쪽에 길게 이어지는 음영 층을 그린다.
  ctx.fillStyle = "rgb(77 121 157 / 28%)";
  ctx.beginPath();
  ctx.ellipse(410, scene.cumulonimbus.baseY - 7, 470, 43, 0, 0, Math.PI * 2);
  ctx.fill();
  // 저장했던 기본 Canvas 설정으로 되돌린다.
  ctx.restore();
}

// 푸릇푸릇한 여름 언덕과 잔디밭을 그린다.
function drawLandscape() {
  // 설정에 저장된 언덕의 높이를 각각 변수로 꺼낸다.
  const { farY, nearY } = scene.hills;

  // 먼 언덕의 색을 고른다.
  ctx.fillStyle = colors.farHill;
  // 먼 언덕의 외곽선을 그리기 시작한다.
  ctx.beginPath();
  // 언덕 왼쪽 끝에서 곡선 그리기를 시작한다.
  ctx.moveTo(0, farY);
  // 봉우리와 골짜기를 곡선으로 연결해 먼 언덕 모양을 만든다.
  ctx.quadraticCurveTo(130, farY - 105, 265, farY);
  ctx.quadraticCurveTo(410, farY - 115, 555, farY - 4);
  ctx.quadraticCurveTo(690, farY - 90, scene.width, farY - 14);
  // 언덕의 오른쪽과 아래쪽을 캔버스 모서리까지 이어 닫힌 모양으로 만든다.
  ctx.lineTo(scene.width, scene.height);
  ctx.lineTo(0, scene.height);
  // 시작점과 끝점을 연결해 도형 경로를 닫는다.
  ctx.closePath();
  // 먼 언덕 안쪽을 초록색으로 칠한다.
  ctx.fill();

  // 가까운 언덕의 색을 고른다.
  ctx.fillStyle = colors.nearHill;
  // 가까운 언덕의 외곽선을 새로 그리기 시작한다.
  ctx.beginPath();
  // 가까운 언덕의 왼쪽 끝에서 곡선 그리기를 시작한다.
  ctx.moveTo(0, nearY);
  // 여러 곡선을 이어 가까운 언덕의 둥근 능선을 만든다.
  ctx.quadraticCurveTo(155, nearY - 95, 320, nearY - 5);
  ctx.quadraticCurveTo(485, nearY - 88, 645, nearY - 8);
  ctx.quadraticCurveTo(735, nearY - 55, scene.width, nearY - 18);
  // 언덕을 화면 아래까지 이어 닫힌 도형으로 만든다.
  ctx.lineTo(scene.width, scene.height);
  ctx.lineTo(0, scene.height);
  // 언덕 외곽 경로를 닫는다.
  ctx.closePath();
  // 가까운 언덕 안쪽을 진한 초록색으로 칠한다.
  ctx.fill();

  // 앞쪽 잔디밭의 색을 고른다.
  ctx.fillStyle = colors.ground;
  // 언덕 아래쪽을 잔디밭 사각형으로 칠한다.
  ctx.fillRect(0, nearY + 30, scene.width, scene.height - nearY - 30);

  // 잔디밭에 작은 풀잎을 흩어 그린다.
  // 풀잎의 선 색과 굵기를 정한다.
  ctx.strokeStyle = "#8bd16b";
  ctx.lineWidth = 2;
  // x 좌표를 일정 간격으로 옮기며 여러 풀잎을 반복해서 그린다.
  for (let x = 18; x < scene.width; x += 36) {
    // x 좌표를 이용해 풀잎의 높이를 번갈아 바꾼다.
    const y = nearY + 43 + ((x * 7) % 95);
    // 새 풀잎의 선 경로를 시작한다.
    ctx.beginPath();
    // 풀잎 밑동에서 왼쪽 잎 끝까지 선을 긋는다.
    ctx.moveTo(x, y + 9);
    ctx.lineTo(x - 3, y);
    // 밑동에서 오른쪽 잎 끝까지 선을 긋는다.
    ctx.moveTo(x, y + 9);
    ctx.lineTo(x + 4, y - 2);
    // 두 줄을 풀잎으로 화면에 그린다.
    ctx.stroke();
  }
}

// 이 스테이지에서 수집할 유일한 종류의 아이콘인 해바라기를 그린다.
// ===== 함수: 아이템과 캐릭터 그리기 =====
function drawSunflowerIcon(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.sunflower, x, y, size * 2)) return;
  // 해바라기 중심을 기준으로 회전해서 꽃잎을 배치할 준비를 한다.
  ctx.save();
  // 그림의 기준점을 해바라기 중심 좌표로 옮긴다.
  ctx.translate(x, y);
  // 꽃잎 색을 노란색으로 지정한다.
  ctx.fillStyle = "#ffd447";
  // 12개의 꽃잎을 일정한 각도로 돌려 가며 반복해서 그린다.
  for (let petal = 0; petal < 12; petal += 1) {
    // 좌표계를 30도 회전해 다음 꽃잎 자리를 만든다.
    ctx.rotate(Math.PI / 6);
    // 새 꽃잎의 도형 경로를 시작한다.
    ctx.beginPath();
    // 중심 위쪽에 길쭉한 타원 꽃잎 하나를 만든다.
    ctx.ellipse(0, -size * 0.68, size * 0.2, size * 0.38, 0, 0, Math.PI * 2);
    // 꽃잎을 노란색으로 칠한다.
    ctx.fill();
  }
  // 꽃 가운데 원의 색을 갈색으로 바꾼다.
  ctx.fillStyle = "#75451f";
  // 가운데 씨앗 부분의 원 경로를 시작한다.
  ctx.beginPath();
  // 해바라기 중심에 둥근 씨앗 부분을 만든다.
  ctx.arc(0, 0, size * 0.46, 0, Math.PI * 2);
  // 가운데 원을 갈색으로 칠한다.
  ctx.fill();
  // 씨앗 점을 더 어두운 색으로 바꾼다.
  ctx.fillStyle = "#3f2c1e";
  // 가운데에 씨앗 점 9개를 나선형으로 배치한다.
  for (let seed = 0; seed < 9; seed += 1) {
    // 씨앗마다 조금씩 다른 각도를 계산한다.
    const angle = seed * 2.4;
    // 계산한 각도와 중심에서의 거리를 사용해 씨앗의 x좌표를 구한다.
    const seedX = Math.cos(angle) * size * 0.25;
    // 계산한 각도와 중심에서의 거리를 사용해 씨앗의 y좌표를 구한다.
    const seedY = Math.sin(angle) * size * 0.25;
    // 새 씨앗 점의 원 경로를 시작한다.
    ctx.beginPath();
    // 해바라기 중심 기준 위치에 작은 씨앗 원을 만든다.
    ctx.arc(seedX, seedY, Math.max(1, size * 0.045), 0, Math.PI * 2);
    // 씨앗 점을 어두운 색으로 칠한다.
    ctx.fill();
  }
  // 원래 좌표계와 그리기 설정을 복원한다.
  ctx.restore();
}

function drawFlowerIcon(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.flower, x, y, size * 2)) return;
  const petalColors = ["#ff82a8", "#ffb0ca", "#d9a1ff", "#ff9d86"];
  ctx.save();
  ctx.translate(x, y);
  for (let petal = 0; petal < 8; petal += 1) {
    ctx.fillStyle = petalColors[petal % petalColors.length];
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.53, size * 0.25, size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(Math.PI / 4);
  }
  ctx.fillStyle = "#ffd447";
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// 여름 아이템이 아닌 눈송이 아이콘을 그린다.
function drawSnowflakeIcon(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.snowflake, x, y, size * 2)) return;
  // 눈송이를 중심에서 그리도록 좌표와 설정을 저장한다.
  ctx.save();
  // 눈송이 중심을 현재 좌표 원점으로 옮긴다.
  ctx.translate(x, y);
  // 눈송이 선을 연한 파란색으로 지정한다.
  ctx.strokeStyle = "#d8efff";
  // 눈송이 크기에 맞춰 선 굵기를 정한다.
  ctx.lineWidth = Math.max(2, size * 0.11);
  // 선 끝을 둥글게 만든다.
  ctx.lineCap = "round";
  // 6개의 가지를 60도씩 회전하며 그린다.
  for (let arm = 0; arm < 6; arm += 1) {
    // 다음 가지를 그릴 수 있도록 좌표계를 60도 돌린다.
    ctx.rotate(Math.PI / 3);
    // 눈송이 가지의 선 경로를 시작한다.
    ctx.beginPath();
    // 중심에서 바깥쪽 끝까지 주 가지를 그린다.
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -size);
    // 주 가지 중간에서 한쪽으로 갈라지는 작은 가지를 그린다.
    ctx.moveTo(0, -size * 0.58);
    ctx.lineTo(-size * 0.22, -size * 0.8);
    // 같은 지점에서 반대쪽으로 갈라지는 작은 가지를 그린다.
    ctx.moveTo(0, -size * 0.58);
    ctx.lineTo(size * 0.22, -size * 0.8);
    // 이번 방향의 눈송이 가지 선을 화면에 그린다.
    ctx.stroke();
  }
  // 눈송이만을 위한 좌표 회전과 색 설정을 복원한다.
  ctx.restore();
}

// 눈사람 아이콘을 그린다.
function drawSnowmanIcon(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.snowman, x, y, size * 2)) return;
  // 눈사람 몸통과 머리를 눈 색으로 그린다.
  ctx.fillStyle = "#f4fbff";
  ctx.beginPath();
  ctx.arc(x, y + size * 0.25, size * 0.38, 0, Math.PI * 2);
  ctx.arc(x, y - size * 0.28, size * 0.27, 0, Math.PI * 2);
  ctx.fill();
  // 모자와 당근 코를 어두운색과 주황색으로 그린다.
  ctx.fillStyle = "#43536b";
  ctx.fillRect(x - size * 0.3, y - size * 0.62, size * 0.6, size * 0.12);
  ctx.fillRect(x - size * 0.18, y - size * 0.9, size * 0.36, size * 0.3);
  ctx.fillStyle = "#e58a53";
  ctx.beginPath();
  ctx.moveTo(x, y - size * 0.28);
  ctx.lineTo(x + size * 0.34, y - size * 0.2);
  ctx.lineTo(x, y - size * 0.12);
  ctx.fill();
}

// 장갑 아이콘을 그린다.
function drawGloveIcon(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.glove, x, y, size * 2)) return;
  // 장갑을 비스듬히 그릴 수 있도록 현재 설정을 저장한다.
  ctx.save();
  // 장갑 도형의 기준점을 아이템 좌표로 옮긴다.
  ctx.translate(x, y);
  // 장갑을 약간 기울인다.
  ctx.rotate(-0.35);
  // 장갑을 빨간색으로 칠하도록 지정한다.
  ctx.fillStyle = "#d96667";
  // 손바닥과 엄지 부분의 둥근 외곽선을 시작한다.
  ctx.beginPath();
  // 장갑의 손바닥과 엄지를 둥근 사각형으로 그린다.
  ctx.roundRect(-size * 0.3, -size * 0.46, size * 0.58, size * 0.84, size * 0.18);
  ctx.roundRect(size * 0.16, -size * 0.02, size * 0.32, size * 0.26, size * 0.12);
  // 두 부분을 빨간 장갑으로 칠한다.
  ctx.fill();
  // 다음 아이콘에는 회전 전 설정을 사용한다.
  ctx.restore();
}

// 백조 아이콘을 작게 그린다.
function drawSwanIcon(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.swan, x, y, size * 2)) return;
  // 백조를 지정된 중심에 그리고 크기를 공통 기준에 맞춘다.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 30, size / 30);
  // 백조의 몸통과 긴 목을 흰색 도형으로 만든다.
  ctx.fillStyle = "#f8fbff";
  ctx.beginPath();
  ctx.ellipse(-1, 6, 13, 5, -0.12, 0, Math.PI * 2);
  ctx.moveTo(7, 7);
  ctx.quadraticCurveTo(17, -2, 10, -11);
  ctx.quadraticCurveTo(7, -17, 14, -17);
  ctx.quadraticCurveTo(22, -14, 16, -8);
  ctx.quadraticCurveTo(25, 5, 7, 10);
  // 몸통과 목을 흰색으로 칠한다.
  ctx.fill();
  // 부리를 주황색 삼각형으로 붙인다.
  ctx.fillStyle = "#ed9b69";
  ctx.beginPath();
  ctx.moveTo(15, -16);
  ctx.lineTo(24, -13);
  ctx.lineTo(15, -11);
  ctx.fill();
  // 백조에 적용했던 좌표 이동과 크기 설정을 복구한다.
  ctx.restore();
}

// 초승달 아이콘을 그린다.
function drawMoonIcon(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.moon, x, y, size * 2)) return;
  // 먼저 둥근 노란 달을 그린다.
  ctx.fillStyle = "#f7d875";
  ctx.beginPath();
  ctx.arc(x, y, size * 0.48, 0, Math.PI * 2);
  ctx.fill();
  // 배경색 원을 겹쳐 초승달 모양으로 깎는다.
  ctx.fillStyle = colors.skyBottom;
  ctx.beginPath();
  ctx.arc(x + size * 0.3, y - size * 0.2, size * 0.43, 0, Math.PI * 2);
  ctx.fill();
}

// 빨간 실타래와 풀린 실 아이콘을 그린다.
function drawRedYarnIcon(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.redYarn, x, y, size * 2)) return;
  // 빨간 실타래를 선으로 그리도록 선 색과 굵기를 지정한다.
  ctx.strokeStyle = "#d94b54";
  ctx.lineWidth = Math.max(1.5, size * 0.12);
  // 동그란 실타래와 바깥으로 풀린 실의 경로를 만든다.
  ctx.beginPath();
  ctx.arc(x - 2, y, size * 0.38, 0, Math.PI * 2);
  ctx.moveTo(x - size * 0.25, y - size * 0.18);
  ctx.quadraticCurveTo(x + size * 0.15, y, x - size * 0.2, y + size * 0.22);
  ctx.moveTo(x - size * 0.25, y + size * 0.1);
  ctx.quadraticCurveTo(x + size * 0.2, y + size * 0.32, x + size * 0.48, y + size * 0.46);
  // 실타래와 풀린 실 경로를 빨간 선으로 그린다.
  ctx.stroke();
}

// 낙엽 아이콘을 그린다.
function drawLeafIcon(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.leaf, x, y, size * 2)) return;
  // 낙엽을 기울여 그릴 준비를 한다.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.55);
  // 잎의 바깥 모양을 주황색으로 만든다.
  ctx.fillStyle = "#dc8b3f";
  ctx.beginPath();
  ctx.moveTo(0, size * 0.52);
  ctx.quadraticCurveTo(-size * 0.75, 0, 0, -size * 0.55);
  ctx.quadraticCurveTo(size * 0.75, 0, 0, size * 0.52);
  ctx.fill();
  // 잎 가운데에 노란색 잎맥을 그린다.
  ctx.strokeStyle = "#f4c16e";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.4);
  ctx.lineTo(0, -size * 0.38);
  ctx.stroke();
  // 회전한 좌표계를 복구한다.
  ctx.restore();
}

// 별 아이콘을 그린다.
function drawStarIcon(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.star, x, y, size * 2)) return;
  // 별을 노란색으로 칠하도록 지정한다.
  ctx.fillStyle = "#fff0a8";
  // 별 외곽선을 그릴 경로를 시작한다.
  ctx.beginPath();
  // 뾰족한 점 10개를 안쪽·바깥쪽 반지름을 바꾸며 교차해서 만든다.
  for (let point = 0; point < 10; point += 1) {
    // 짝수 점은 바깥 꼭짓점, 홀수 점은 안쪽 골짜기로 둔다.
    const radius = point % 2 === 0 ? size * 0.52 : size * 0.23;
    // 각 꼭짓점이 놓일 각도를 계산한다.
    const angle = -Math.PI / 2 + (point * Math.PI) / 5;
    // 극좌표의 각도와 거리를 캔버스 x좌표로 바꾼다.
    const pointX = x + Math.cos(angle) * radius;
    // 극좌표의 각도와 거리를 캔버스 y좌표로 바꾼다.
    const pointY = y + Math.sin(angle) * radius;
    // 첫 점은 경로의 시작점으로 지정한다.
    if (point === 0) ctx.moveTo(pointX, pointY);
    // 나머지 점들은 앞 점과 이어 별 모양을 만든다.
    else ctx.lineTo(pointX, pointY);
  }
  // 마지막 꼭짓점을 시작점에 이어 별 모양을 닫는다.
  ctx.closePath();
  // 별 안쪽을 노란색으로 칠한다.
  ctx.fill();
}

function drawCrownIcon(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.crown, x, y, size * 2)) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 32, size / 32);
  ctx.fillStyle = "#f4c542";
  ctx.strokeStyle = "#fff0a8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, -8);
  ctx.lineTo(-11, 0);
  ctx.lineTo(-7, -17);
  ctx.lineTo(0, -5);
  ctx.lineTo(8, -18);
  ctx.lineTo(12, 0);
  ctx.lineTo(21, -8);
  ctx.lineTo(17, 15);
  ctx.lineTo(-16, 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#b73e4e";
  ctx.beginPath();
  ctx.arc(-7, -12, 2.5, 0, Math.PI * 2);
  ctx.arc(8, -13, 2.5, 0, Math.PI * 2);
  ctx.arc(0, -1, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffe28a";
  ctx.fillRect(-16, 15, 33, 5);
  ctx.restore();
}

// 박쥐 아이콘을 그린다.
function drawBatIcon(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.bat, x, y, size * 2)) return;
  // 박쥐 몸통과 양쪽 날개를 진한 보라색 경로로 그린다.
  ctx.fillStyle = "#46506d";
  ctx.beginPath();
  ctx.moveTo(x, y - size * 0.25);
  ctx.lineTo(x - size * 0.18, y - size * 0.52);
  ctx.lineTo(x - size * 0.28, y - size * 0.16);
  ctx.quadraticCurveTo(x - size * 0.75, y - size * 0.5, x - size * 0.52, y + size * 0.3);
  ctx.quadraticCurveTo(x - size * 0.22, y + size * 0.16, x, y + size * 0.45);
  ctx.quadraticCurveTo(x + size * 0.22, y + size * 0.16, x + size * 0.52, y + size * 0.3);
  ctx.quadraticCurveTo(x + size * 0.75, y - size * 0.5, x + size * 0.28, y - size * 0.16);
  ctx.lineTo(x + size * 0.18, y - size * 0.52);
  ctx.closePath();
  // 닫힌 날개 모양 안쪽을 진한색으로 칠한다.
  ctx.fill();
}

// 호두 아이콘을 그린다.
function drawWalnutIcon(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.walnut, x, y, size * 2)) return;
  // 호두의 둥근 껍데기를 갈색 타원으로 그린다.
  ctx.fillStyle = "#91603b";
  ctx.beginPath();
  ctx.ellipse(x, y, size * 0.48, size * 0.36, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // 껍데기 가운데 굴곡을 밝은 갈색 선으로 그린다.
  ctx.strokeStyle = "#c18b58";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - size * 0.3);
  ctx.quadraticCurveTo(x - size * 0.2, y, x, y + size * 0.3);
  ctx.quadraticCurveTo(x + size * 0.2, y, x, y - size * 0.3);
  ctx.stroke();
}

// 아이템 종류에 맞는 작은 그림을 그린다.
function drawItem(item) {
  // 아이템 설정에서 위치와 아이콘 종류를 꺼낸다.
  const { x, y, type } = item;
  if (
    type === "rainbowBubble" ||
    type === "wingedSneaker" ||
    type === "glowingMagnet"
  ) {
    const glow = gameAssetImages.uiExtra.itemGlow;
    if (isAssetReady(glow)) {
      ctx.save();
      ctx.globalAlpha = 0.42 + (Math.sin(performance.now() / 170) + 1) * 0.12;
      ctx.drawImage(glow, x - 28, y - 28, 56, 56);
      ctx.restore();
    }
  }
  if (type === "rainbowBubble") {
    drawRainbowBubble(x, y, scene.itemSize * 1.25);
    return;
  }
  if (type === "wingedSneaker") {
    drawWingedSneaker(x, y, scene.itemSize * 1.8);
    return;
  }
  if (type === "glowingMagnet") {
    drawGlowingMagnet(x, y, scene.itemSize * 1.7);
    return;
  }
  // 각 아이콘은 같은 기준 크기에서 그리기 시작한다.
  const size = scene.itemSize;
  // 작은 모양의 방해 아이콘은 해바라기와 비슷하게 보이도록 확대한다.
  const iconScale = {
    sunflower: 1,
    flower: 1,
    crown: 1.5,
    snowflake: 1,
    snowman: 1.5,
    glove: 1.6,
    swan: 1.4,
    moon: 1.7,
    redYarn: 1.2,
    leaf: 1.4,
    star: 1.8,
    bat: 1.35,
    walnut: 1.6,
  }[type] ?? 1;
  // 아이콘 종류별 배율을 반영한 실제 그리기 크기를 계산한다.
  const iconSize = size * iconScale;

  // 아이템 종류에 맞는 그리기 함수를 골라 해당 좌표에 그린다.
  if (type === "sunflower") drawSunflowerIcon(x, y, iconSize);
  if (type === "flower") drawFlowerIcon(x, y, iconSize);
  if (type === "snowflake") drawSnowflakeIcon(x, y, iconSize);
  if (type === "snowman") drawSnowmanIcon(x, y, iconSize);
  if (type === "glove") drawGloveIcon(x, y, iconSize);
  if (type === "swan") drawSwanIcon(x, y, iconSize);
  if (type === "moon") drawMoonIcon(x, y, iconSize);
  if (type === "redYarn") drawRedYarnIcon(x, y, iconSize);
  if (type === "leaf") drawLeafIcon(x, y, iconSize);
  if (type === "star") drawStarIcon(x, y, iconSize);
  if (type === "crown") drawCrownIcon(x, y, iconSize);
  if (type === "bat") drawBatIcon(x, y, iconSize);
  if (type === "walnut") drawWalnutIcon(x, y, iconSize);
}

// 빛나는 무지개 방울을 그린다.
function drawRainbowBubble(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.rainbowBubble, x, y, size * 2.4)) return;
  const pulse = 1 + Math.sin(performance.now() / 120) * 0.08;
  drawPowerUpAura(x, y, size * 0.9, "rgb(255 205 45 / 68%)");
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = "#ffd42a";
  ctx.shadowBlur = 30 + pulse * 18;
  ctx.fillStyle = "rgb(214 250 255 / 62%)";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.72);
  ctx.bezierCurveTo(size * 0.2, -size * 0.45, size * 0.58, -size * 0.05, size * 0.5, size * 0.28);
  ctx.bezierCurveTo(size * 0.42, size * 0.82, -size * 0.42, size * 0.82, -size * 0.5, size * 0.28);
  ctx.bezierCurveTo(-size * 0.58, -size * 0.05, -size * 0.2, -size * 0.45, 0, -size * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.clip();
  ctx.shadowBlur = 0;
  rainbowColors.forEach((color, index) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, size * 0.38, size * (0.48 - index * 0.065), Math.PI, Math.PI * 2);
    ctx.stroke();
  });
  ctx.fillStyle = "rgb(255 255 255 / 88%)";
  ctx.beginPath();
  ctx.ellipse(-size * 0.18, -size * 0.2, size * 0.09, size * 0.17, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWingedSneaker(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.wingedSneaker, x, y, size * 2.4)) return;
  const pulse = 1 + Math.sin(performance.now() / 150) * 0.06;
  drawPowerUpAura(x, y, size * 0.85, "rgb(105 255 185 / 36%)");
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.15);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = "#8fffe0";
  ctx.shadowBlur = 12 + pulse * 8;
  ctx.fillStyle = "#fff3cf";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-size * 0.48, size * 0.06);
  ctx.lineTo(-size * 0.2, size * 0.02);
  ctx.lineTo(-size * 0.02, -size * 0.28);
  ctx.lineTo(size * 0.12, -size * 0.12);
  ctx.lineTo(size * 0.42, -size * 0.08);
  ctx.quadraticCurveTo(size * 0.55, -size * 0.02, size * 0.48, size * 0.16);
  ctx.lineTo(size * 0.35, size * 0.28);
  ctx.lineTo(-size * 0.35, size * 0.28);
  ctx.quadraticCurveTo(-size * 0.52, size * 0.25, -size * 0.48, size * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#4fc3b2";
  ctx.lineWidth = size * 0.07;
  ctx.beginPath();
  ctx.moveTo(-size * 0.28, size * 0.03);
  ctx.lineTo(-size * 0.08, size * 0.08);
  ctx.moveTo(-size * 0.2, -size * 0.06);
  ctx.lineTo(-size * 0.04, size * 0.01);
  ctx.moveTo(size * 0.18, size * 0.2);
  ctx.lineTo(size * 0.4, size * 0.2);
  ctx.stroke();
  ctx.fillStyle = "#dffcff";
  ctx.beginPath();
  ctx.moveTo(-size * 0.26, -size * 0.16);
  ctx.quadraticCurveTo(-size * 0.55, -size * 0.36, -size * 0.56, -size * 0.06);
  ctx.quadraticCurveTo(-size * 0.42, -size * 0.12, -size * 0.35, size * 0.02);
  ctx.quadraticCurveTo(-size * 0.56, size * 0.05, -size * 0.58, size * 0.3);
  ctx.quadraticCurveTo(-size * 0.3, size * 0.21, -size * 0.2, size * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawGlowingMagnet(x, y, size) {
  if (drawAssetCentered(gameAssetImages.items.glowingMagnet, x, y, size * 2.4)) return;
  const pulse = 1 + Math.sin(performance.now() / 130) * 0.07;
  drawPowerUpAura(x, y, size * 0.85, "rgb(100 220 255 / 38%)");
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = "#8ff6ff";
  ctx.shadowBlur = 14 + pulse * 8;
  ctx.strokeStyle = "#ff557a";
  ctx.lineWidth = size * 0.28;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-size * 0.38, -size * 0.18);
  ctx.lineTo(-size * 0.38, size * 0.2);
  ctx.quadraticCurveTo(-size * 0.38, size * 0.48, 0, size * 0.48);
  ctx.quadraticCurveTo(size * 0.38, size * 0.48, size * 0.38, size * 0.2);
  ctx.lineTo(size * 0.38, -size * 0.18);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#e9faff";
  ctx.lineWidth = size * 0.13;
  ctx.beginPath();
  ctx.moveTo(-size * 0.38, -size * 0.18);
  ctx.lineTo(-size * 0.38, size * 0.2);
  ctx.quadraticCurveTo(-size * 0.38, size * 0.48, 0, size * 0.48);
  ctx.quadraticCurveTo(size * 0.38, size * 0.48, size * 0.38, size * 0.2);
  ctx.lineTo(size * 0.38, -size * 0.18);
  ctx.stroke();
  ctx.fillStyle = "#6be7ff";
  ctx.beginPath();
  ctx.roundRect(-size * 0.56, -size * 0.34, size * 0.36, size * 0.36, 4);
  ctx.roundRect(size * 0.2, -size * 0.34, size * 0.36, size * 0.36, 4);
  ctx.fill();
  ctx.restore();
}

function drawPowerUpAura(x, y, radius, color) {
  const pulse = 1 + Math.sin(performance.now() / 170) * 0.12;
  const aura = ctx.createRadialGradient(x, y, radius * 0.08, x, y, radius * 1.35 * pulse);
  aura.addColorStop(0, color);
  aura.addColorStop(0.55, color);
  aura.addColorStop(1, "rgb(255 255 255 / 0%)");
  ctx.save();
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.35 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = color;
  ctx.shadowBlur = 17;
  ctx.strokeStyle = "rgb(255 255 255 / 78%)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, radius * (0.95 + pulse * 0.08), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// 지휘봉과 연미복을 갖춘 사람 모습의 지휘자를 그린다.
function drawLegacyConductor() {
  // 설정 목록에서 지휘자 위치와 확대·축소 배율을 꺼낸다.
  const { x, y, scale } = scene.conductor;
  const isWalking =
    scene.keys.left !== scene.keys.right && !scene.gameOver && !scene.meeting;
  const direction = scene.keys.right ? 1 : -1;
  const stride = isWalking ? Math.sin(performance.now() / 90) * direction : 0;
  // 지휘자만 따로 이동·축소할 수 있도록 현재 설정을 저장한다.
  ctx.save();
  // 이후 지휘자 도형들이 그려질 중심점을 이동한다.
  ctx.translate(x, y);
  // 지휘자 도형 전체의 크기를 배율만큼 조정한다.
  ctx.scale(scale, scale);
  // 이동 방향으로 몸 전체를 좌우 반전해 바라보게 한다.
  ctx.scale(scene.conductor.facing, 1);

  if (performance.now() < scene.invincibleUntil) {
    const time = performance.now();
    const elapsed = time - scene.invincibleStartedAt;
    const flash = Math.min(1, Math.max(0, 1 - elapsed / 750));
    const pulse = 1 + Math.sin(time / 260) * 0.04;
    const glow = ctx.createRadialGradient(0, 42, 4, 0, 42, (112 + flash * 32) * pulse);
    glow.addColorStop(0, `rgb(255 255 220 / ${0.7 + flash * 0.3})`);
    glow.addColorStop(0.45, `rgb(255 220 65 / ${0.46 + flash * 0.4})`);
    glow.addColorStop(1, "rgb(255 190 0 / 0%)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(0, 42, (88 + flash * 18) * pulse, (112 + flash * 22) * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = "#ffcf00";
    ctx.shadowBlur = 36 + flash * 30;
    ctx.strokeStyle = `rgb(255 238 120 / ${0.9 + flash * 0.1})`;
    ctx.lineWidth = 5 + flash * 2;
    ctx.beginPath();
    ctx.ellipse(0, 42, 70 * pulse, 92 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let sparkle = 0; sparkle < 6; sparkle += 1) {
      const phase = time / 260 + sparkle * 2.4;
      const twinkle = (Math.sin(phase) + 1) / 2;
      const angle = sparkle * 2.399 + time / 3200;
      const radius = 72 + (sparkle % 2) * 16 + flash * 10;
      const x = Math.cos(angle) * radius;
      const y = 42 + Math.sin(angle) * (radius * 1.25);
      const size = 2 + twinkle * 4 + flash * 2;
      ctx.globalAlpha = 0.42 + twinkle * 0.38;
      ctx.fillStyle = sparkle % 2 === 0 ? "#fffde0" : "#ffe333";
      ctx.shadowColor = "#ffc800";
      ctx.shadowBlur = 14 + twinkle * 12 + flash * 12;
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.lineTo(x + size * 0.38, y - size * 0.38);
      ctx.lineTo(x + size, y);
      ctx.lineTo(x + size * 0.38, y + size * 0.38);
      ctx.lineTo(x, y + size);
      ctx.lineTo(x - size * 0.38, y + size * 0.38);
      ctx.lineTo(x - size, y);
      ctx.lineTo(x - size * 0.38, y - size * 0.38);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }

  if (performance.now() < scene.magnetUntil) {
    const time = performance.now() / 180;
    ctx.save();
    ctx.translate(0, 42);
    ctx.shadowColor = "#65eaff";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 3;
    for (let band = 0; band < 3; band += 1) {
      ctx.strokeStyle = band % 2 === 0 ? "#72eaff" : "#c8faff";
      ctx.beginPath();
      ctx.ellipse(
        0,
        0,
        80 + band * 11,
        106 + band * 9,
        time * (band % 2 === 0 ? 1 : -1),
        time + band * 1.8,
        time + band * 1.8 + Math.PI * 1.25,
      );
      ctx.stroke();
    }
    for (let bolt = 0; bolt < 4; bolt += 1) {
      const angle = time * (bolt % 2 === 0 ? 1 : -1) + (bolt * Math.PI) / 2;
      const startX = Math.cos(angle) * 88;
      const startY = Math.sin(angle) * 113;
      const endX = Math.cos(angle + 0.24) * 105;
      const endY = Math.sin(angle + 0.24) * 132;
      ctx.strokeStyle = bolt % 2 === 0 ? "#d9ffff" : "#58dfff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(startX + (endX - startX) * 0.35 + 7, startY + (endY - startY) * 0.35 - 5);
      ctx.lineTo(startX + (endX - startX) * 0.62 - 6, startY + (endY - startY) * 0.62 + 5);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (performance.now() < scene.speedBoostUntil) {
    const trailDirection = -1;
    const flicker = Math.sin(performance.now() / 55) * 4;
    ctx.save();
    ctx.lineCap = "round";
    ctx.shadowColor = "#7dff16";
    ctx.shadowBlur = 15;
    for (let streak = 0; streak < 4; streak += 1) {
      const y = 105 + streak * 8 + flicker;
      const length = 28 + (streak % 2) * 13;
      ctx.strokeStyle = streak % 2 === 0 ? "#b8ff35" : "#60ff19";
      ctx.lineWidth = 3 - (streak % 2);
      ctx.beginPath();
      ctx.moveTo(trailDirection * 30, y);
      ctx.lineTo(trailDirection * (30 + length), y - 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 걷는 중에는 양쪽 다리의 무릎과 발을 번갈아 움직인다.
  [-1, 1].forEach((side) => {
    const legSwing = stride * side;
    const hipAngle = legSwing * 0.48;
    const kneeAngle = isWalking ? Math.max(0, -legSwing) * 0.75 : 0;
    const hipX = side * 15;
    const kneeX = hipX + Math.sin(hipAngle) * 21;
    const kneeY = 88 + Math.cos(hipAngle) * 21;
    const lowerAngle = hipAngle + kneeAngle;
    const ankleX = kneeX + Math.sin(lowerAngle) * 19;
    const ankleY = kneeY + Math.cos(lowerAngle) * 19;

    ctx.strokeStyle = "#202a40";
    ctx.lineWidth = 15;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hipX, 88);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(ankleX, ankleY);
    ctx.stroke();

    ctx.fillStyle = "#20202a";
    ctx.beginPath();
    ctx.ellipse(ankleX + 5, ankleY + 2, 13, 4.5, lowerAngle * 0.65, 0, Math.PI * 2);
    ctx.fill();
  });

  // 연미복 몸통과 흰 셔츠
  // 연미복의 몸통 외곽선을 그린다.
  ctx.fillStyle = "#202a40";
  ctx.beginPath();
  ctx.moveTo(-38, 25);
  ctx.lineTo(-28, 12);
  ctx.lineTo(28, 12);
  ctx.lineTo(38, 25);
  ctx.lineTo(30, 94);
  ctx.lineTo(-30, 94);
  ctx.closePath();
  // 연미복 몸통을 진한색으로 채운다.
  ctx.fill();
  // 몸통 가운데에 흰 셔츠 모양을 만든다.
  ctx.fillStyle = "#fff5dc";
  ctx.beginPath();
  ctx.moveTo(-13, 16);
  ctx.lineTo(0, 31);
  ctx.lineTo(13, 16);
  ctx.lineTo(8, 76);
  ctx.lineTo(-8, 76);
  ctx.closePath();
  // 셔츠를 흰색으로 채운다.
  ctx.fill();

  // 오른쪽을 향한 얼굴 옆모습을 그린다. 몸 반전으로 왼쪽도 표현한다.
  ctx.fillStyle = "#f2c7a5";
  ctx.beginPath();
  ctx.moveTo(-20, -23);
  ctx.quadraticCurveTo(-13, -34, 4, -31);
  ctx.quadraticCurveTo(20, -27, 21, -14);
  ctx.lineTo(29, -7);
  ctx.quadraticCurveTo(30, -3, 21, 0);
  ctx.quadraticCurveTo(20, 13, 10, 16);
  ctx.quadraticCurveTo(-7, 19, -20, 7);
  ctx.closePath();
  ctx.fill();
  // 뒤쪽 머리와 앞머리 윤곽을 만든다.
  ctx.fillStyle = "#49372f";
  ctx.beginPath();
  ctx.moveTo(-22, 8);
  ctx.lineTo(-23, -18);
  ctx.quadraticCurveTo(-16, -39, 5, -34);
  ctx.quadraticCurveTo(20, -30, 22, -15);
  ctx.quadraticCurveTo(11, -21, 4, -15);
  ctx.quadraticCurveTo(-4, -9, -13, -13);
  ctx.lineTo(-18, 1);
  ctx.closePath();
  ctx.fill();
  // 진행 방향 쪽 눈 하나와 옆얼굴의 입선을 그린다.
  ctx.fillStyle = "#303044";
  ctx.beginPath();
  ctx.arc(11, -12, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#9a5960";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(15, 6);
  ctx.lineTo(21, 5);
  ctx.stroke();

  // 양팔을 벌려 지휘하는 자세와 오른손의 지휘봉
  // 연미복 소매 색과 굵은 선으로 양팔을 뻗어 그린다.
  ctx.strokeStyle = "#202a40";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-27, 32);
  ctx.lineTo(-58, 57);
  ctx.lineTo(-69, 44);
  ctx.moveTo(27, 32);
  ctx.lineTo(53, 16);
  ctx.stroke();
  // 손 색으로 바꾸어 각 팔 끝에 손을 붙인다.
  ctx.strokeStyle = "#f2c7a5";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-69, 44);
  ctx.lineTo(-76, 37);
  ctx.moveTo(53, 16);
  ctx.lineTo(61, 9);
  ctx.stroke();
  // 오른손에서 대각선 위로 뻗는 흰 지휘봉을 그린다.
  ctx.strokeStyle = "#fff2ce";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(61, 9);
  ctx.lineTo(85, -34);
  ctx.stroke();

  // 연미복의 나비넥타이와 단추
  // 셔츠 목 아래에 붉은 나비넥타이를 그린다.
  ctx.fillStyle = "#d87d72";
  ctx.beginPath();
  ctx.moveTo(-10, 23);
  ctx.lineTo(-2, 19);
  ctx.lineTo(0, 25);
  ctx.lineTo(2, 19);
  ctx.lineTo(10, 23);
  ctx.lineTo(2, 30);
  ctx.lineTo(0, 26);
  ctx.lineTo(-2, 30);
  ctx.closePath();
  ctx.fill();
  // 연미복에 작은 금색 단추 두 개를 붙인다.
  ctx.fillStyle = "#d7bd80";
  ctx.beginPath();
  ctx.arc(0, 43, 2, 0, Math.PI * 2);
  ctx.arc(0, 56, 2, 0, Math.PI * 2);
  ctx.fill();

  // 지휘자를 그릴 때 적용한 이동과 크기 배율을 원래대로 돌린다.
  ctx.restore();
}

function drawConductor() {
  const { x, y } = scene.conductor;
  const isWalking =
    scene.keys.left !== scene.keys.right &&
    !scene.gameOver &&
    !scene.meeting &&
    scene.screen === "playing";
  const direction = scene.keys.left ? -1 : 1;
  const frameIndex = Math.floor(performance.now() / 125) % 4;

  if (performance.now() < scene.invincibleUntil) {
    const pulse = 1 + Math.sin(performance.now() / 260) * 0.04;
    const ring = gameAssetImages.uiExtra.invincibilityRing;
    if (isAssetReady(ring)) {
      ctx.save();
      ctx.globalAlpha = 0.82 + pulse * 0.12;
      ctx.drawImage(ring, x - 96 * pulse, y - 62 * pulse, 192 * pulse, 184 * pulse);
      ctx.restore();
      const rainbow = gameAssetImages.uiExtra.rainbowAura;
      if (isAssetReady(rainbow)) {
        ctx.save();
        ctx.globalAlpha = 0.28 + pulse * 0.12;
        ctx.drawImage(rainbow, x - 118, y - 78, 236, 227);
        ctx.restore();
      }
      const sparkles = gameAssetImages.uiExtra.goldSparkles;
      if (isAssetReady(sparkles)) {
        ctx.save();
        ctx.globalAlpha = 0.55 + (Math.sin(performance.now() / 260) + 1) * 0.18;
        ctx.drawImage(sparkles, x - 82, y - 75, 164, 154);
        ctx.restore();
      }
    } else {
    ctx.save();
    ctx.translate(x, y + 42);
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 112 * pulse);
    glow.addColorStop(0, "rgb(255 255 220 / 76%)");
    glow.addColorStop(0.45, "rgb(255 220 65 / 48%)");
    glow.addColorStop(1, "rgb(255 190 0 / 0%)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 112 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    }
  }

  if (performance.now() < scene.magnetUntil) {
    const field = gameAssetImages.uiExtra.magnetField;
    if (isAssetReady(field)) {
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.drawImage(field, x - 110, y - 82, 220, 151);
      ctx.restore();
    } else {
    ctx.save();
    ctx.translate(x, y + 42);
    ctx.strokeStyle = "#72eaff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 88, 118, performance.now() / 900, 0, Math.PI * 1.25);
    ctx.stroke();
    ctx.restore();
    }
  }

  if (performance.now() < scene.speedBoostUntil) {
    const streaks = gameAssetImages.uiExtra.speedStreaks;
    if (isAssetReady(streaks)) {
      ctx.save();
      ctx.translate(x - 58, y + 78);
      ctx.scale(direction === -1 ? -1 : 1, 1);
      ctx.globalAlpha = 0.72;
      ctx.drawImage(streaks, -70, -36, 140, 63);
      ctx.restore();
    } else {
    ctx.save();
    ctx.strokeStyle = "#60ff19";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (let streak = 0; streak < 4; streak += 1) {
      const streakY = y + 105 + streak * 8;
      ctx.beginPath();
      ctx.moveTo(x - 30, streakY);
      ctx.lineTo(x - (58 + streak * 10), streakY - 3);
      ctx.stroke();
    }
    ctx.restore();
    }
  }

  let image;
  if (scene.meeting) {
    const conductFrames =
      direction < 0
        ? conductorSprites.conductLeft
        : conductorSprites.conductRight;
    image = conductFrames[frameIndex];
  } else if (isWalking) {
    const walkIndex = 1 + (Math.floor(performance.now() / 125) % 3);
    image = conductorSprites.walk[walkIndex];
  } else {
    image = conductorSprites.walk[0];
  }

  if (!image || !image.complete || image.naturalWidth === 0) return;

  ctx.save();
  ctx.translate(x, y);

  const isLeftWalking = isWalking && scene.keys.left;
  if (isLeftWalking) ctx.scale(-1, 1);

  const targetHeight = 155;
  const targetWidth = targetHeight * (image.naturalWidth / image.naturalHeight);
  const frameBottom = y + 120 * scene.conductor.scale;
  ctx.drawImage(
    image,
    -targetWidth / 2,
    frameBottom - y - targetHeight,
    targetWidth,
    targetHeight,
  );
  ctx.restore();
}

// ===== 함수: 화면 UI와 게임 상태 갱신 =====
// 곡 정보와 스테이지 번호, 남은 라이프를 화면 위쪽에 표시한다.
function drawHud() {
  if (isAssetReady(gameAssetImages.uiExtra.hudStage)) {
    const extraSong = scene.hud.song;
    const extraStage = scene.hud.stage;
    const extraLives = scene.hud.lives;
    const extraStageInfo = stages[scene.stage];
    drawAssetContained(gameAssetImages.uiExtra.hudStage, extraStage.x - 10, extraStage.y - 9, extraStage.width + 20, 48);
    ctx.fillStyle = colors.text;
    ctx.textAlign = "center";
    ctx.font = "bold 16px Arial, sans-serif";
    ctx.fillText(`STAGE ${scene.stage}`, extraStage.x + extraStage.width / 2, extraStage.y + 22);
    ctx.textAlign = "start";

    drawAssetContained(gameAssetImages.uiExtra.hudSong, extraSong.x - 8, extraSong.y - 8, extraSong.width + 16, 64);
    drawAssetContained(gameAssetImages.uiExtra.musicNote, extraSong.x + 8, extraSong.y + 7, 27, 31);
    ctx.font = "13px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillStyle = colors.text;
    ctx.fillText(extraStageInfo.song, extraSong.x + 43, extraSong.y + 29);

    drawAssetContained(gameAssetImages.uiExtra.hudLife, extraLives.x - 8, extraLives.y - 8, extraLives.width + 16, 58);
    for (let heart = 0; heart < 3; heart += 1) {
      drawHeart(extraLives.x + 34 + heart * 43, extraLives.y + 21, 15, heart < extraLives.count);
    }

    const invincibilityRemaining = (scene.invincibleUntil - performance.now()) / 1000;
    if (invincibilityRemaining > 0) {
      drawAssetContained(gameAssetImages.uiExtra.hudEffect, extraLives.x - 2, extraLives.y + 48, extraLives.width + 4, 31);
      ctx.fillStyle = "#fff3cf";
      ctx.textAlign = "center";
      ctx.font = "bold 13px Arial, 'Malgun Gothic', sans-serif";
      ctx.fillText(`무적 ${invincibilityRemaining.toFixed(1)}초`, extraLives.x + extraLives.width / 2, extraLives.y + 70);
      ctx.textAlign = "start";
    }

    const speedBoostRemaining = (scene.speedBoostUntil - performance.now()) / 1000;
    if (speedBoostRemaining > 0) {
      const indicatorY = invincibilityRemaining > 0 ? extraLives.y + 82 : extraLives.y + 51;
      drawAssetContained(gameAssetImages.uiExtra.hudEffect, extraLives.x - 2, indicatorY - 4, extraLives.width + 4, 31);
      ctx.fillStyle = "#dffcff";
      ctx.textAlign = "center";
      ctx.font = "bold 13px Arial, 'Malgun Gothic', sans-serif";
      ctx.fillText(`속도 증가 ${speedBoostRemaining.toFixed(1)}초`, extraLives.x + extraLives.width / 2, indicatorY + 19);
      ctx.textAlign = "start";
    }

    const magnetRemaining = (scene.magnetUntil - performance.now()) / 1000;
    if (magnetRemaining > 0) {
      const activeEffects =
        Number(invincibilityRemaining > 0) + Number(speedBoostRemaining > 0);
      const indicatorY = extraLives.y + 51 + activeEffects * 31;
      drawAssetContained(gameAssetImages.uiExtra.hudEffect, extraLives.x - 2, indicatorY - 4, extraLives.width + 4, 31);
      ctx.fillStyle = "#dffcff";
      ctx.textAlign = "center";
      ctx.font = "bold 13px Arial, 'Malgun Gothic', sans-serif";
      ctx.fillText(`자석 ${magnetRemaining.toFixed(1)}초`, extraLives.x + extraLives.width / 2, indicatorY + 19);
      ctx.textAlign = "start";
    }
    return;
  }
  // 상단 UI 칸들의 좌표와 크기를 설정에서 꺼낸다.
  const { song, stage, lives } = scene.hud;
  const stageInfo = stages[scene.stage];

  // 스테이지 표시 칸의 배경색과 둥근 모서리를 정한다.
  ctx.fillStyle = colors.panel;
  ctx.beginPath();
  // 설정한 위치와 크기로 둥근 사각형 배경을 만든다.
  ctx.roundRect(stage.x, stage.y, stage.width, stage.height, 8);
  // 스테이지 배경을 칠한다.
  ctx.fill();
  // 스테이지 글자 색과 정렬 방식을 지정한다.
  ctx.fillStyle = colors.text;
  ctx.textAlign = "center";
  ctx.font = "bold 16px Arial, sans-serif";
  // 스테이지 칸의 가운데에 제목을 쓴다.
  ctx.fillText(`STAGE ${scene.stage}`, stage.x + stage.width / 2, stage.y + 22);
  // 이후 글자는 왼쪽 정렬로 쓴다.
  ctx.textAlign = "start";

  // 음표와 작곡가·곡 제목을 배경 칸 안에 표시한다.
  // 곡 정보 칸의 배경 모양을 만든다.
  ctx.fillStyle = colors.panel;
  ctx.beginPath();
  ctx.roundRect(song.x, song.y, song.width, song.height, 8);
  ctx.fill();
  // 음표 머리 부분을 흰색 타원으로 그린다.
  ctx.fillStyle = colors.text;
  ctx.beginPath();
  ctx.ellipse(song.x + 18, song.y + 27, 5, 3.5, -0.35, 0, Math.PI * 2);
  ctx.fill();
  // 음표의 세로 기둥과 위쪽 깃발을 그린다.
  ctx.fillRect(song.x + 21, song.y + 2, 2, 26);
  ctx.fillRect(song.x + 22, song.y + 2, 13, 3);
  // 음표 옆에 작곡가 이름과 현재 곡 제목을 쓴다.
  ctx.font = "13px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText(stageInfo.song, song.x + 43, song.y + 29);

  // 오른쪽 위에 라이프를 표시하는 배경 칸을 그린다.
  ctx.fillStyle = colors.panel;
  ctx.beginPath();
  ctx.roundRect(lives.x, lives.y, lives.width, lives.height, 8);
  ctx.fill();
  // 남은 라이프 개수만큼 하트를 일정한 간격으로 그린다.
  for (let heart = 0; heart < 3; heart += 1) {
    drawHeart(lives.x + 34 + heart * 43, lives.y + 21, 15, heart < lives.count);
  }

  const invincibilityRemaining = (scene.invincibleUntil - performance.now()) / 1000;
  if (invincibilityRemaining > 0) {
    ctx.fillStyle = "rgb(25 91 130 / 92%)";
    ctx.beginPath();
    ctx.roundRect(lives.x, lives.y + 51, lives.width, 27, 7);
    ctx.fill();
    ctx.fillStyle = "#fff3cf";
    ctx.textAlign = "center";
    ctx.font = "bold 13px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillText(`무적 ${invincibilityRemaining.toFixed(1)}초`, lives.x + lives.width / 2, lives.y + 70);
    ctx.textAlign = "start";
  }

  const speedBoostRemaining = (scene.speedBoostUntil - performance.now()) / 1000;
  if (speedBoostRemaining > 0) {
    const indicatorY = invincibilityRemaining > 0 ? lives.y + 82 : lives.y + 51;
    ctx.fillStyle = "rgb(25 91 130 / 92%)";
    ctx.beginPath();
    ctx.roundRect(lives.x, indicatorY, lives.width, 27, 7);
    ctx.fill();
    ctx.fillStyle = "#dffcff";
    ctx.textAlign = "center";
    ctx.font = "bold 13px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillText(`속도 증가 ${speedBoostRemaining.toFixed(1)}초`, lives.x + lives.width / 2, indicatorY + 19);
    ctx.textAlign = "start";
  }

  const magnetRemaining = (scene.magnetUntil - performance.now()) / 1000;
  if (magnetRemaining > 0) {
    const activeEffects =
      Number(invincibilityRemaining > 0) + Number(speedBoostRemaining > 0);
    const indicatorY = lives.y + 51 + activeEffects * 31;
    ctx.fillStyle = "rgb(25 91 130 / 92%)";
    ctx.beginPath();
    ctx.roundRect(lives.x, indicatorY, lives.width, 27, 7);
    ctx.fill();
    ctx.fillStyle = "#dffcff";
    ctx.textAlign = "center";
    ctx.font = "bold 13px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillText(`자석 ${magnetRemaining.toFixed(1)}초`, lives.x + lives.width / 2, indicatorY + 19);
    ctx.textAlign = "start";
  }
}

// 지정한 중심 좌표에 라이프를 나타내는 하트 하나를 그린다.
function drawHeart(x, y, size) {
  if (arguments.length >= 4) {
    const image = arguments[3] ? gameAssetImages.ui.heartFull : gameAssetImages.ui.heartEmpty;
    if (drawAssetCentered(image, x, y, size * 2.4)) return;
  } else if (drawAssetCentered(gameAssetImages.ui.heartFull, x, y, size * 2.4)) {
    return;
  }
  ctx.fillStyle = "#ff7185";
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.42);
  ctx.bezierCurveTo(x - size * 0.18, y + size * 0.22, x - size, y - size * 0.3, x - size * 0.72, y - size * 0.72);
  ctx.bezierCurveTo(x - size * 0.48, y - size * 1.08, x - size * 0.08, y - size * 0.88, x, y - size * 0.54);
  ctx.bezierCurveTo(x + size * 0.08, y - size * 0.88, x + size * 0.48, y - size * 1.08, x + size * 0.72, y - size * 0.72);
  ctx.bezierCurveTo(x + size, y - size * 0.3, x + size * 0.18, y + size * 0.22, x, y + size * 0.42);
  ctx.fill();
}

// 지휘자 발밑에 진행률 게이지와 현재 퍼센트를 표시한다.
function drawGauge() {
  const gaugeX = scene.gauge.x;
  const gaugeY = scene.gauge.y;
  const gaugeWidth = scene.gauge.width;
  const gaugeHeight = scene.gauge.height;
  const extraGaugePercent = Math.min(100, Math.max(0, scene.gauge.percent));
  if (isAssetReady(gameAssetImages.uiExtra.sliderTrack)) {
    const trackBox = getDrawnAssetRect(
      gameAssetImages.uiExtra.sliderTrack,
      gaugeX - scene.gauge.panelPadding,
      gaugeY - scene.gauge.panelPadding,
      gaugeWidth + scene.gauge.panelPadding * 2,
      gaugeHeight + scene.gauge.panelPadding * 2 + 22,
    );
    drawAssetContained(
      gameAssetImages.uiExtra.sliderTrack,
      gaugeX - scene.gauge.panelPadding,
      gaugeY - scene.gauge.panelPadding,
      gaugeWidth + scene.gauge.panelPadding * 2,
      gaugeHeight + scene.gauge.panelPadding * 2 + 22,
    );
    const barX = trackBox ? trackBox.x + trackBox.width * 0.08 : gaugeX;
    const barY = trackBox
      ? trackBox.y + trackBox.height * 0.40
      : gaugeY;
    const barWidth = trackBox ? trackBox.width * 0.84 : gaugeWidth;
    const barHeight = trackBox ? trackBox.height * 0.20 : gaugeHeight;
    if (extraGaugePercent > 0 && isAssetReady(gameAssetImages.uiExtra.progressFill)) {
      const fillWidth = barWidth * extraGaugePercent / 100;
      ctx.save();
      ctx.beginPath();
      ctx.rect(barX, barY, fillWidth, barHeight);
      ctx.clip();
      ctx.drawImage(
        gameAssetImages.uiExtra.progressFill,
        barX,
        barY,
        barWidth,
        barHeight,
      );
      ctx.restore();
    }
    ctx.fillStyle = colors.text;
    ctx.textAlign = "center";
    ctx.font = "bold 13px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillText(`선율 게이지 ${extraGaugePercent}%`, gaugeX + gaugeWidth / 2, gaugeY + gaugeHeight + 17);
    ctx.textAlign = "start";
    return;
  }
  // 게이지의 위치·크기·현재 채움 비율을 설정에서 꺼낸다.
  const { x, y, width, height, percent } = scene.gauge;
  // 게이지 값이 0%보다 작거나 100%보다 커지지 않게 제한한다.
  const clampedPercent = Math.min(100, Math.max(0, percent));

  drawAssetContained(
    gameAssetImages.ui.progress,
    x - scene.gauge.panelPadding,
    y - scene.gauge.panelPadding,
    width + scene.gauge.panelPadding * 2,
    height + scene.gauge.panelPadding * 2 + 22,
  );

  // 게이지 주변 배경 칸을 둥근 사각형으로 그린다.
  ctx.fillStyle = colors.panel;
  ctx.beginPath();
  ctx.roundRect(
    x - scene.gauge.panelPadding,
    y - scene.gauge.panelPadding,
    width + scene.gauge.panelPadding * 2,
    height + scene.gauge.panelPadding * 2 + 22,
    8,
  );
  ctx.fill();
  // 아직 채워지지 않은 게이지 바의 바탕을 반투명 흰색으로 그린다.
  ctx.fillStyle = "rgb(255 255 255 / 35%)";
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, height / 2);
  ctx.fill();
  // 채워지는 부분은 해바라기와 같은 노란색으로 표시한다.
  ctx.fillStyle = "#ffd447";
  // 게이지가 0보다 클 때만 채워진 막대를 그린다.
  if (clampedPercent > 0) {
    ctx.beginPath();
    ctx.roundRect(x, y, width * clampedPercent / 100, height, height / 2);
    ctx.fill();
  }

  // 막대 아래에 현재 진행률을 퍼센트로 표시한다.
  ctx.fillStyle = colors.text;
  ctx.textAlign = "center";
  ctx.font = "bold 13px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText(`선율 게이지 ${clampedPercent}%`, x + width / 2, y + height + 17);
  // 다음 글자를 그릴 때는 왼쪽 정렬로 되돌린다.
  ctx.textAlign = "start";
}

// 목표 아이템이라는 제목 아래에 현재 스테이지의 목표 표시를 둔다.
function drawLegend() {
  const extraTarget = scene.hud.target;
  const legendX = extraTarget.x;
  const legendY = extraTarget.y;
  const legendWidth = extraTarget.width;
  const legendHeight = extraTarget.height;
  if (isAssetReady(gameAssetImages.uiExtra.hudTarget)) {
    drawAssetContained(
      gameAssetImages.uiExtra.hudTarget,
      legendX - 8,
      legendY - 8,
      legendWidth + 16,
      legendHeight + 16,
    );
    ctx.fillStyle = colors.text;
    ctx.font = "14px Arial, 'Malgun Gothic', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("목표 아이템", legendX + legendWidth / 2, legendY + 23);
    const target = stages[scene.stage].target;
    if (target === "sunflower") drawSunflowerIcon(legendX + legendWidth / 2, legendY + 56, scene.itemSize * 0.65);
    else if (target === "swan") drawSwanIcon(legendX + legendWidth / 2, legendY + 56, scene.itemSize * 0.9);
    else if (target === "crown") drawCrownIcon(legendX + legendWidth / 2, legendY + 56, scene.itemSize * 0.9);
    else if (target === "redYarn") drawRedYarnIcon(legendX + legendWidth / 2, legendY + 56, scene.itemSize * 0.9);
    else if (target === "flower") drawFlowerIcon(legendX + legendWidth / 2, legendY + 56, scene.itemSize * 0.9);
    else drawStarIcon(legendX + legendWidth / 2, legendY + 56, scene.itemSize * 1.15);
    ctx.textAlign = "start";
    return;
  }
  // 화면 왼쪽 중간에 놓일 목표 아이템 안내 칸의 위치와 크기를 꺼낸다.
  const { x, y, width, height } = scene.hud.target;
  // 목표 아이템 안내 배경을 둥근 사각형으로 그린다.
  ctx.fillStyle = colors.panel;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 8);
  ctx.fill();
  // 안내 제목을 가운데 정렬로 쓸 준비를 한다.
  ctx.fillStyle = colors.text;
  ctx.font = "14px Arial, 'Malgun Gothic', sans-serif";
  ctx.textAlign = "center";
  // 배경 칸 위쪽에 "목표 아이템"이라고 쓴다.
  ctx.fillText("목표 아이템", x + width / 2, y + 23);
  // 제목 바로 아래에 현재 스테이지의 목표 아이콘을 그린다.
  const target = stages[scene.stage].target;
  if (target === "sunflower") drawSunflowerIcon(x + width / 2, y + 56, scene.itemSize * 0.65);
  else if (target === "swan") drawSwanIcon(x + width / 2, y + 56, scene.itemSize * 0.9);
  else if (target === "crown") drawCrownIcon(x + width / 2, y + 56, scene.itemSize * 0.9);
  else if (target === "redYarn") drawRedYarnIcon(x + width / 2, y + 56, scene.itemSize * 0.9);
  else if (target === "flower") drawFlowerIcon(x + width / 2, y + 56, scene.itemSize * 0.9);
  else drawStarIcon(x + width / 2, y + 56, scene.itemSize * 1.15);
  // 다음 Canvas 텍스트를 왼쪽 정렬로 되돌린다.
  ctx.textAlign = "start";
}

// 배경, 아이템, 지휘자와 지휘자 아래의 게이지를 차례로 그린다.
function drawFirstScreen() {
  const background = gameAssetImages.backgrounds[scene.stage];
  if (!drawAssetContained(background, 0, 0, scene.width, scene.height)) {
    if (scene.stage === 1) {
      drawSky();
      drawLandscape();
    } else if (scene.stage === 2) drawNightLake();
    else if (scene.stage === 3) drawShootingStarField();
    else if (scene.stage === 4) drawRoyalHall();
    else if (scene.stage === 5) drawOrchestraHall();
    else drawFlowerField();
  }
  // 설정에 등록된 해바라기와 방해 아이템을 모두 그린다.
  scene.items.forEach(drawItem);
  scene.rainbowBubbles.forEach(drawItem);
  scene.wingedSneakers.forEach(drawItem);
  scene.magnets.forEach(drawItem);
  // 아이템 앞쪽에 지휘자를 그린다.
  drawConductor();
  // 곡 제목, 스테이지 이름과 남은 라이프를 그린다.
  drawHud();
  // 왼쪽 위에 목표 아이템 안내를 그린다.
  drawLegend();
  // 지휘자 바로 아래에 현재 게이지를 그린다.
  drawGauge();
  if (scene.gameOver) drawGameOver();
  else if (scene.meeting) drawMusicaMeeting();
  else if (performance.now() < scene.itemsStartAt) drawStartNotice();
}

function prepareStage(stage) {
  if (stage === 4 || stage === 5 || stage === 6) {
    scene.pendingStage = stage;
    scene.screen = "stageIntro";
    scene.keys.left = false;
    scene.keys.right = false;
    return;
  }
  startStage(stage);
}

function getStageIntroButtonBounds() {
  return { x: scene.width / 2 - 115, y: 430, width: 230, height: 56 };
}

function drawStageIntro() {
  const extraSneakerIntro = scene.pendingStage === 5;
  const extraMagnetIntro = scene.pendingStage === 6;
  drawMenuBackdrop();
  if (isAssetReady(gameAssetImages.uiExtra.powerupPanel)) {
    ctx.fillStyle = "rgb(9 17 34 / 72%)";
    ctx.fillRect(0, 0, scene.width, scene.height);
    drawAssetContained(
      gameAssetImages.uiExtra.powerupPanel,
      202,
      130,
      395,
      340,
    );
    ctx.fillStyle = "#26364a";
    ctx.textAlign = "center";
    ctx.font = "bold 30px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillText("새로운 아이템 등장!", scene.width / 2, 184);
    const itemName = extraMagnetIntro
      ? "빛나는 자석"
      : extraSneakerIntro
        ? "날개 달린 운동화"
        : "무지개 방울";
    ctx.font = "bold 20px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillText(itemName, scene.width / 2, 218);
    if (extraSneakerIntro) drawAssetCentered(gameAssetImages.items.wingedSneaker, scene.width / 2, 278, 82);
    else if (extraMagnetIntro) drawAssetCentered(gameAssetImages.items.glowingMagnet, scene.width / 2, 278, 82);
    else drawAssetCentered(gameAssetImages.items.rainbowBubble, scene.width / 2, 278, 82);
    ctx.font = "15px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillStyle = "#26364a";
    if (extraMagnetIntro) {
      ctx.fillText("15초 동안 자석 효과가 지속됩니다.", scene.width / 2, 338);
      ctx.fillText("범위 안의 목표 아이템만 끌어옵니다.", scene.width / 2, 360);
    } else if (extraSneakerIntro) {
      ctx.fillText("10초 동안 지휘자 이동 속도가 빨라집니다.", scene.width / 2, 338);
      ctx.fillText("효과가 끝나면 원래 속도로 돌아옵니다.", scene.width / 2, 360);
    } else {
      ctx.fillText("10초 동안 방해 아이템에 의한 라이프 감소를 막습니다.", scene.width / 2, 338);
      ctx.fillText("지휘자 주변의 무지개 오라로 효과를 확인하세요.", scene.width / 2, 360);
    }
    const button = getStageIntroButtonBounds();
    drawMenuButton(button, "시작하기");
    ctx.textAlign = "start";
    return;
  }
  ctx.fillStyle = "rgb(9 17 34 / 72%)";
  ctx.fillRect(0, 0, scene.width, scene.height);
  drawAssetContained(gameAssetImages.ui.dialog, 145, 75, 510, 460);
  ctx.fillStyle = "rgb(255 255 255 / 13%)";
  ctx.beginPath();
  ctx.roundRect(145, 75, 510, 460, 20);
  ctx.fill();

  ctx.fillStyle = "#fff3cf";
  ctx.textAlign = "center";
  ctx.font = "bold 30px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("새로운 아이템 등장!", scene.width / 2, 125);
  const itemName = extraMagnetIntro
    ? "빛나는 자석"
    : extraSneakerIntro
      ? "날개 달린 운동화"
      : "무지개 방울";
  ctx.fillText(itemName, scene.width / 2, 174);
  if (extraSneakerIntro) {
    drawWingedSneaker(scene.width / 2, 260, 94);
  } else if (extraMagnetIntro) {
    drawGlowingMagnet(scene.width / 2, 260, 94);
  } else {
    drawRainbowBubble(scene.width / 2, 260, 48);
  }

  ctx.fillStyle = colors.text;
  ctx.font = "17px Arial, 'Malgun Gothic', sans-serif";
  if (extraMagnetIntro) {
    ctx.fillText("빛나는 자석을 먹으면 15초 동안 자석 효과가 지속됩니다.", scene.width / 2, 345);
    ctx.fillText("범위 안의 목표 아이템만 지휘자 쪽으로 끌려옵니다.", scene.width / 2, 378);
    ctx.fillText("방해 아이템은 자석의 영향을 받지 않습니다.", scene.width / 2, 411);
  } else if (extraSneakerIntro) {
    ctx.fillText("날개 달린 운동화를 먹으면 10초 동안 이동 속도가 빨라집니다.", scene.width / 2, 345);
    ctx.fillText("빠르게 이동해 목표 아이템을 모으고 방해 아이템을 피하세요.", scene.width / 2, 378);
    ctx.fillText("효과가 끝나면 지휘자의 이동 속도가 원래대로 돌아옵니다.", scene.width / 2, 411);
  } else {
    ctx.fillText("무지개 방울을 먹으면 10초 동안 무적이 됩니다.", scene.width / 2, 345);
    ctx.fillText("무적일 때는 방해 아이템에 닿아도 라이프가 줄지 않아요.", scene.width / 2, 378);
    ctx.fillText("지휘자 주변의 무지개빛 오라로 남은 시간을 확인하세요.", scene.width / 2, 411);
  }
  drawMenuButton(getStageIntroButtonBounds(), `스테이지 ${scene.pendingStage} 시작`);
  ctx.textAlign = "start";
}

// 지휘자를 방향키로 움직이고, 캔버스 가장자리 안에 머물게 한다.
function updateConductor() {
  if (scene.keys.left !== scene.keys.right) {
    scene.conductor.facing = scene.keys.right ? 1 : -1;
  }
  const speed =
    performance.now() < scene.speedBoostUntil
      ? scene.conductor.speed * speedBoostMultiplier
      : scene.conductor.speed;
  if (scene.keys.left) scene.conductor.x -= speed;
  if (scene.keys.right) scene.conductor.x += speed;

  const halfWidth = 85 * scene.conductor.scale;
  scene.conductor.x = Math.max(
    halfWidth,
    Math.min(scene.width - halfWidth, scene.conductor.x),
  );
}

// 다음 스테이지의 곡과 목표 아이템에 맞춰 게임을 준비한다.
function startStage(stage) {
  scene.stage = stage;
  scene.retryStage = stage;
  scene.screen = "playing";
  scene.meeting = false;
  scene.gameOver = false;
  scene.invincibleUntil = 0;
  scene.invincibleStartedAt = 0;
  scene.speedBoostUntil = 0;
  scene.magnetUntil = 0;
  scene.rainbowBubbles = [];
  scene.rainbowBubblesSpawned = 0;
  scene.wingedSneakers = [];
  scene.wingedSneakersSpawned = 0;
  scene.magnets = [];
  scene.magnetSpawned = false;
  scene.hud.lives.count = 3;
  scene.gauge.percent = 0;
  scene.conductor.x = scene.width / 2;
  scene.itemsStartAt = performance.now() + 2000;
  scene.stageStartedAt = scene.itemsStartAt;
  scene.pausedAt = null;
  scene.nextRainbowBubbleAt = rainbowBubbleSettings[stage]
    ? scene.itemsStartAt + 7000
    : Infinity;
  scene.nextWingedSneakerAt = rainbowBubbleSettings[stage]
    ? scene.itemsStartAt + 11000
    : Infinity;
  scene.nextMagnetAt = stage === 6 ? scene.itemsStartAt + 9000 : Infinity;
  scene.shootingStars = [];
  scene.nextShootingStarAt = performance.now() + 500;
  scene.keys.left = false;
  scene.keys.right = false;
  scene.items = activeItemLanes.map((lane) =>
    createRandomItem(
      -Math.random() * (scene.height + scene.itemSize * 2),
      lane,
    ),
  );
  playStageBgm(stage);
}

// 사용한 아이템을 새 무작위 아이템으로 바꾸어 화면 위쪽에서 다시 떨어뜨린다.
function resetItem(item) {
  Object.assign(
    item,
    createRandomItem(
      -Math.random() * scene.height - scene.itemSize * 2,
      item.lane,
    ),
  );
}

// 게임 오버 뒤 현재 스테이지를 다시 시작한다.
function resetGame() {
  startStage(scene.retryStage);
}

function pauseGame() {
  if (scene.gameOver || scene.meeting || scene.screen !== "playing") return;
  scene.screen = "paused";
  scene.pausedAt = performance.now();
  scene.keys.left = false;
  scene.keys.right = false;
  pauseStageBgm();
}

function resumeGame() {
  if (scene.screen !== "paused") return;
  if (scene.pausedAt !== null) {
    scene.stageStartedAt += performance.now() - scene.pausedAt;
  }
  scene.pausedAt = null;
  scene.screen = "playing";
  resumeStageBgm();
}

// 아이템마다 따로 떨어뜨리고, 잔디에 닿거나 지휘자와 부딪히면 처리한다.
function updateItems() {
  const now = performance.now();
  const difficultyBonus = getTimedDifficultyBonus(now);
  const bubbleSettings = rainbowBubbleSettings[scene.stage];
  if (
    bubbleSettings &&
    scene.rainbowBubblesSpawned < bubbleSettings.count &&
    now >= scene.nextRainbowBubbleAt
  ) {
    const lane = Math.floor(Math.random() * itemLaneCount);
    const margin = scene.itemSize * 2;
    const laneWidth = (scene.width - margin * 2) / itemLaneCount;
    scene.rainbowBubbles.push({
      type: "rainbowBubble",
      x: margin + laneWidth * (lane + 0.5),
      y: -scene.itemSize * 2,
      speed: 2.8 + Math.random() * 0.8,
    });
    scene.rainbowBubblesSpawned += 1;
    scene.nextRainbowBubbleAt =
      scene.rainbowBubblesSpawned < bubbleSettings.count
        ? now + bubbleSettings.interval
        : Infinity;
  }

  if (
    scene.stage === 6 &&
    !scene.magnetSpawned &&
    now >= scene.nextMagnetAt
  ) {
    const lane = Math.floor(Math.random() * itemLaneCount);
    const margin = scene.itemSize * 2;
    const laneWidth = (scene.width - margin * 2) / itemLaneCount;
    scene.magnets.push({
      type: "glowingMagnet",
      x: margin + laneWidth * (lane + 0.5),
      y: -scene.itemSize * 2,
      speed: 3.2,
    });
    scene.magnetSpawned = true;
  }

  if (
    scene.stage >= 5 &&
    bubbleSettings &&
    scene.wingedSneakersSpawned < bubbleSettings.count &&
    now >= scene.nextWingedSneakerAt
  ) {
    const lane = Math.floor(Math.random() * itemLaneCount);
    const margin = scene.itemSize * 2;
    const laneWidth = (scene.width - margin * 2) / itemLaneCount;
    scene.wingedSneakers.push({
      type: "wingedSneaker",
      x: margin + laneWidth * (lane + 0.5),
      y: -scene.itemSize * 2,
      speed: 3 + Math.random(),
    });
    scene.wingedSneakersSpawned += 1;
    scene.nextWingedSneakerAt =
      scene.wingedSneakersSpawned < bubbleSettings.count
        ? now + bubbleSettings.interval
        : Infinity;
  }

  for (let index = scene.rainbowBubbles.length - 1; index >= 0; index -= 1) {
    const bubble = scene.rainbowBubbles[index];
    bubble.y += bubble.speed;
    const bubbleRadius = scene.itemSize * 1.5;
    const grassFloor = scene.conductor.y + 131 * scene.conductor.scale;
    if (bubble.y + bubbleRadius >= grassFloor) {
      scene.rainbowBubbles.splice(index, 1);
      continue;
    }

    const touchesConductor = itemTouchesConductor(bubble, scene.itemSize * 0.8);
    if (touchesConductor) {
      scene.invincibleStartedAt = performance.now();
      scene.invincibleUntil = scene.invincibleStartedAt + invincibilityDuration;
      scene.rainbowBubbles.splice(index, 1);
    }
  }

  for (let index = scene.wingedSneakers.length - 1; index >= 0; index -= 1) {
    const sneaker = scene.wingedSneakers[index];
    sneaker.y += sneaker.speed;
    const sneakerRadius = scene.itemSize * 1.5;
    const grassFloor = scene.conductor.y + 131 * scene.conductor.scale;
    if (sneaker.y + sneakerRadius >= grassFloor) {
      scene.wingedSneakers.splice(index, 1);
      continue;
    }

    if (itemTouchesConductor(sneaker, scene.itemSize * 0.9)) {
      scene.speedBoostUntil = performance.now() + speedBoostDuration;
      scene.wingedSneakers.splice(index, 1);
    }
  }

  for (let index = scene.magnets.length - 1; index >= 0; index -= 1) {
    const magnet = scene.magnets[index];
    magnet.y += magnet.speed;
    const magnetRadius = scene.itemSize * 1.5;
    const grassFloor = scene.conductor.y + 131 * scene.conductor.scale;
    if (magnet.y + magnetRadius >= grassFloor) {
      scene.magnets.splice(index, 1);
      continue;
    }

    if (itemTouchesConductor(magnet, scene.itemSize * 0.85)) {
      scene.magnetUntil = performance.now() + magnetDuration;
      scene.magnets.splice(index, 1);
    }
  }

  const maxSpeed = getTimedDifficultySettings().maxSpeed;
  scene.items.forEach((item) => {
    if (scene.gameOver || scene.meeting) return;
    item.speed =
      scene.stage >= timedDifficulty.firstStage
        ? Math.min(maxSpeed, item.baseSpeed + difficultyBonus)
        : item.baseSpeed;
    item.y += item.speed;
    if (
      item.collectible &&
      performance.now() < scene.magnetUntil
    ) {
      const dx = scene.conductor.x - item.x;
      const dy = scene.conductor.y - item.y;
      if (Math.hypot(dx, dy) <= magnetRange) {
        item.x += Math.sign(dx) * Math.min(Math.abs(dx), magnetPullSpeed);
        item.y += Math.sign(dy) * Math.min(Math.abs(dy), magnetPullSpeed);
      }
    }

    const itemRadius = scene.itemSize * 1.5;
    const grassFloor = scene.conductor.y + 131 * scene.conductor.scale;
    if (item.y + itemRadius >= grassFloor) {
      resetItem(item);
      return;
    }

    const touchesConductor = itemTouchesConductor(item, scene.itemSize * 0.55);

    if (touchesConductor) {
      if (item.collectible) {
        scene.gauge.percent = Math.min(
          100,
          scene.gauge.percent + scene.gauge.gainPerItem,
        );
        if (scene.gauge.percent === 100) scene.meeting = true;
      } else if (performance.now() >= scene.invincibleUntil) {
        scene.hud.lives.count = Math.max(0, scene.hud.lives.count - 1);
        scene.gameOver = scene.hud.lives.count === 0;
      }
      resetItem(item);
      return;
    }

    if (item.y > scene.height + itemRadius) {
      resetItem(item);
    }
  });
}

function getTimedDifficultyBonus(now = performance.now()) {
  if (scene.stage < timedDifficulty.firstStage) return 0;
  const { maxSpeed, speedIncrease } = getTimedDifficultySettings();
  const elapsed = now - scene.stageStartedAt;
  if (elapsed < timedDifficulty.gracePeriod) return 0;
  const increases =
    1 + Math.floor((elapsed - timedDifficulty.gracePeriod) / timedDifficulty.interval);
  return Math.min(maxSpeed, increases * speedIncrease);
}

function getTimedDifficultySettings() {
  return timedDifficulty.stageOverrides[scene.stage] || timedDifficulty;
}

function itemTouchesConductor(item, hitRadius) {
  const conductor = scene.conductor;
  const conductorHalfWidth = 30 * conductor.scale;
  const conductorTop = conductor.y - 35 * conductor.scale;
  const conductorBottom = conductor.y + 120 * conductor.scale;
  return (
    item.x + hitRadius >= conductor.x - conductorHalfWidth &&
    item.x - hitRadius <= conductor.x + conductorHalfWidth &&
    item.y + hitRadius >= conductorTop &&
    item.y - hitRadius <= conductorBottom
  );
}

// 라이프를 모두 잃었을 때 화면 중앙에 종료 안내를 보여 준다.
function drawGameOver() {
  if (isAssetReady(gameAssetImages.uiExtra.gameoverPanel)) {
    ctx.fillStyle = "rgb(14 32 48 / 72%)";
    ctx.fillRect(0, 0, scene.width, scene.height);
    drawAssetContained(
      gameAssetImages.uiExtra.gameoverPanel,
      scene.width / 2 - 198,
      scene.height / 2 - 140,
      397,
      281,
    );
    ctx.fillStyle = "#26364a";
    ctx.textAlign = "center";
    ctx.font = "bold 38px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillText("게임 오버", scene.width / 2, scene.height / 2 - 15);
    ctx.font = "18px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillText("방해 아이템에 세 번 닿았습니다.", scene.width / 2, scene.height / 2 + 20);
    const extraGameoverButton = getRestartButtonBounds();
    drawMenuButton(extraGameoverButton, "다시하기");
    ctx.textAlign = "start";
    return;
  }
  ctx.fillStyle = "rgb(14 32 48 / 72%)";
  ctx.fillRect(0, 0, scene.width, scene.height);
  ctx.fillStyle = colors.text;
  ctx.textAlign = "center";
  ctx.font = "bold 38px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("게임 오버", scene.width / 2, scene.height / 2);
  ctx.font = "18px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("방해 아이템에 세 번 닿았습니다.", scene.width / 2, scene.height / 2 + 38);
  const button = getRestartButtonBounds();
  ctx.fillStyle = "#ffd447";
  ctx.beginPath();
  ctx.roundRect(button.x, button.y, button.width, button.height, 10);
  ctx.fill();
  ctx.fillStyle = "#26364a";
  ctx.font = "bold 18px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("다시하기", button.x + button.width / 2, button.y + 33);
  ctx.textAlign = "start";
}

function getRestartButtonBounds() {
  return { x: scene.width / 2 - 90, y: scene.height / 2 + 58, width: 180, height: 52 };
}

function getMeetingButtonBounds() {
  return { x: scene.width / 2 - 140, y: 492, width: 280, height: 54 };
}

function isInsideButton(x, y, button) {
  return (
    x >= button.x &&
    x <= button.x + button.width &&
    y >= button.y &&
    y <= button.y + button.height
  );
}

function getCanvasPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) * (canvas.width / bounds.width),
    y: (event.clientY - bounds.top) * (canvas.height / bounds.height),
  };
}

function getHomeButtonBounds() {
  return { x: 270, y: 392, width: 260, height: 72 };
}

function getLevelCardBounds(stage) {
  const index = stage - 1;
  const cardWidth = 120;
  const cardHeight = 165;
  const gapX = 28;
  const startX = (scene.width - (cardWidth * 5 + gapX * 4)) / 2;
  const startY = 150;
  return {
    x: startX + (index % 5) * (cardWidth + gapX),
    y: startY + Math.floor(index / 5) * 185,
    width: cardWidth,
    height: cardHeight,
  };
}

function getLevelHomeButtonBounds() {
  return { x: 325, y: 520, width: 150, height: 48 };
}

function getPauseButtonBounds(action) {
  const bounds = {
    resume: { x: 218, y: 246, width: 170, height: 52 },
    home: { x: 412, y: 246, width: 170, height: 52 },
    levels: { x: 218, y: 312, width: 170, height: 52 },
    controls: { x: 412, y: 312, width: 170, height: 52 },
    controlsBack: { x: 325, y: 468, width: 150, height: 48 },
  };
  return bounds[action];
}

function getVolumeSliderBounds() {
  return { x: 270, y: 206, width: 260, height: 28 };
}

function updateVolumeFromPointer(x) {
  const slider = getVolumeSliderBounds();
  scene.volume = Math.round(
    Math.min(1, Math.max(0, (x - slider.x) / slider.width)) * 100,
  );
  if (scene.volume > 0) scene.previousVolume = scene.volume;
  syncBgmVolume();
}

function drawMenuBackdrop() {
  const menuImage = gameAssetImages.uiExtra.menuNight;
  if (!drawAssetContained(menuImage, 0, 0, scene.width, scene.height)) {
    const sky = ctx.createLinearGradient(0, 0, 0, scene.height);
    sky.addColorStop(0, "#15203d");
    sky.addColorStop(0.7, "#344c70");
    sky.addColorStop(1, "#314536");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, scene.width, scene.height);
  }
}

function drawMenuButton(bounds, label, enabled = true) {
  const buttonImage = enabled
    ? gameAssetImages.ui.cream
    : gameAssetImages.ui.lavender;
  if (!drawAssetContained(buttonImage, bounds.x, bounds.y, bounds.width, bounds.height)) {
    ctx.fillStyle = enabled ? "#ffd447" : "rgb(116 127 146 / 72%)";
    ctx.beginPath();
    ctx.roundRect(bounds.x, bounds.y, bounds.width, bounds.height, 10);
    ctx.fill();
  }
  ctx.fillStyle = enabled ? "#26364a" : "#e0e3e9";
  ctx.textAlign = "center";
  let buttonFontSize = 17;
  ctx.font = `bold ${buttonFontSize}px Arial, 'Malgun Gothic', sans-serif`;
  while (
    buttonFontSize > 11 &&
    ctx.measureText(label).width > bounds.width - 24
  ) {
    buttonFontSize -= 1;
    ctx.font = `bold ${buttonFontSize}px Arial, 'Malgun Gothic', sans-serif`;
  }
  ctx.fillText(label, bounds.x + bounds.width / 2, bounds.y + bounds.height / 2 + buttonFontSize * 0.35);
  ctx.textAlign = "start";
}

function drawHomeScreen() {
  drawMenuBackdrop();
  ctx.fillStyle = "#fff3cf";
  ctx.textAlign = "center";
  ctx.font = "bold 46px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("선율 수집가", scene.width / 2, 220);
  ctx.fillStyle = "#fff3cf";
  ctx.font = "18px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("별빛과 선율을 모으러 떠나볼까요?", scene.width / 2, 272);
  drawMenuButton(getHomeButtonBounds(), "레벨 선택");
  ctx.fillStyle = "#fff3cf";
  ctx.textAlign = "center";
  ctx.font = "14px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("이동: ← →   |   일시정지: P / ESC", scene.width / 2, 502);
  ctx.textAlign = "start";
}

function drawStartScreen() {
  drawMenuBackdrop();
  const bannerRect = getDrawnAssetRect(
    gameAssetImages.uiExtra.introBanner,
    scene.width / 2 - 232,
    220,
    464,
    208,
  );
  drawAssetContained(gameAssetImages.uiExtra.introBanner, scene.width / 2 - 232, 220, 464, 208);
  if (bannerRect) {
    drawAssetContained(gameAssetImages.ui.treble, bannerRect.x + bannerRect.width / 2 - 24, bannerRect.y - 102, 48, 86);
  }
  ctx.textAlign = "center";
  ctx.fillStyle = "#26364a";
  ctx.font = "bold 40px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("선율 수집가", scene.width / 2, bannerRect ? bannerRect.y + bannerRect.height / 2 + 14 : 334);
  if (Math.floor(performance.now() / 550) % 2 === 0) {
    ctx.fillStyle = "#26364a";
    ctx.font = "bold 16px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillText("아무 키나 눌러 계속", scene.width / 2, 468);
  }
  ctx.textAlign = "start";
}

function drawStoryScreen() {
  drawMenuBackdrop();
  const storyX = 145;
  const storyY = 50;
  const storyWidth = 510;
  const storyHeight = 330;
  drawAssetContained(gameAssetImages.uiExtra.storyPanel, storyX, storyY, storyWidth, storyHeight);
  ctx.textAlign = "center";
  ctx.fillStyle = "#26364a";
  ctx.font = "bold 30px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("사라진 음악을 찾아서", scene.width / 2, storyY + 68);
  ctx.font = "18px Arial, 'Malgun Gothic', sans-serif";
  const storyLines = [
    "이 세상에서 음악이 사라졌습니다.",
    "흩어진 음악들을 찾아 동료로 만들고",
    "세상에 음악을 되찾아 주세요.",
  ];
  storyLines.forEach((line, index) => {
    ctx.fillText(line, scene.width / 2, storyY + 112 + index * 34);
  });
  ctx.fillStyle = colors.text;
  ctx.fillStyle = "#26364a";
  ctx.font = "bold 16px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("조작 설명", scene.width / 2, 414);
  ctx.font = "15px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("← / → 이동 · 목표 아이템을 모으고 방해 아이템은 피하세요.", scene.width / 2, 446);
  ctx.fillText("P / ESC 일시정지 · M 음소거 · R 다시 시작", scene.width / 2, 476);
  if (Math.floor(performance.now() / 550) % 2 === 0) {
    ctx.font = "bold 16px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillText("아무 키나 눌러 모험 시작", scene.width / 2, 532);
  }
  ctx.textAlign = "start";
}

function drawLevelSelectScreen() {
  drawMenuBackdrop();
  ctx.fillStyle = "#26364a";
  ctx.textAlign = "center";
  ctx.font = "bold 30px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("스테이지 선택", scene.width / 2, 72);
  ctx.fillStyle = "#26364a";
  ctx.font = "15px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("도전할 레벨을 골라 주세요", scene.width / 2, 102);

  for (let stage = 1; stage <= 10; stage += 1) {
    const bounds = getLevelCardBounds(stage);
    const unlocked = stage <= 6;
    const cardImage = unlocked
      ? gameAssetImages.uiExtra.stageCardOpen
      : gameAssetImages.uiExtra.stageCardLocked;
    drawAssetContained(cardImage, bounds.x, bounds.y, bounds.width, bounds.height);
    ctx.fillStyle = "#26364a";
    ctx.textAlign = "center";
    ctx.font = "bold 13px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillText(`STAGE ${stage}`, bounds.x + bounds.width / 2, bounds.y + 34);
    const title = unlocked ? stages[stage].title : "COMING SOON";
    ctx.font = unlocked ? "12px Arial, 'Malgun Gothic', sans-serif" : "bold 11px Arial, 'Malgun Gothic', sans-serif";
    const titleLines = getWrappedTextLines(title, bounds.width - 18, ctx.font).slice(0, 2);
    drawWrappedTextLines(titleLines, bounds.x + bounds.width / 2, bounds.y + 58, 14);
    if (unlocked) {
      ctx.font = "11px Arial, 'Malgun Gothic', sans-serif";
      ctx.fillStyle = "#26364a";
      const songLines = getWrappedTextLines(stages[stage].song, bounds.width - 18, ctx.font).slice(0, 2);
      drawWrappedTextLines(songLines, bounds.x + bounds.width / 2, bounds.y + 112, 13);
    } else {
      drawAssetCentered(gameAssetImages.uiExtra.lock, bounds.x + bounds.width / 2, bounds.y + 125, 24);
    }
  }
  drawMenuButton(getLevelHomeButtonBounds(), "홈으로");
  ctx.textAlign = "start";
}

function drawPauseMenu() {
  ctx.fillStyle = "rgb(9 17 34 / 80%)";
  ctx.fillRect(0, 0, scene.width, scene.height);
  drawAssetContained(gameAssetImages.uiExtra.pausePanel, 210, 57, 380, 486);
  drawAssetContained(
    scene.volume > 0
      ? gameAssetImages.uiExtra.volumeOn
      : gameAssetImages.uiExtra.volumeOff,
    420,
    76,
    42,
    38,
  );
  ctx.fillStyle = "#26364a";
  ctx.textAlign = "center";
  ctx.font = "bold 30px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("일시정지", scene.width / 2, 132);
  drawMenuButton(getPauseButtonBounds("resume"), "계속하기");
  drawMenuButton(getPauseButtonBounds("home"), "홈으로 돌아가기");

  ctx.font = "bold 15px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillStyle = "#26364a";
  ctx.fillText(
    `사운드 볼륨  ${scene.volume}%${scene.volume === 0 ? " (음소거)" : ""}`,
    scene.width / 2,
    190,
  );
  const slider = getVolumeSliderBounds();
  drawAssetContained(gameAssetImages.uiExtra.sliderTrack, slider.x, slider.y, slider.width, 28);
  const fillRatio = scene.volume / 100;
  if (fillRatio > 0) {
    const fillImage = gameAssetImages.uiExtra.sliderFill;
    if (isAssetReady(fillImage)) {
      const fillWidth = (slider.width - 6) * fillRatio;
      const fillHeight = 28;
      ctx.save();
      ctx.beginPath();
      ctx.rect(slider.x, slider.y, fillWidth, fillHeight);
      ctx.clip();
      ctx.drawImage(
        fillImage,
        slider.x,
        slider.y,
        slider.width - 6,
        fillHeight,
      );
      ctx.restore();
    }
  }
  const knobX = slider.x + slider.width * fillRatio;
  drawAssetContained(gameAssetImages.uiExtra.sliderKnob, knobX - 12, slider.y - 6, 24, 24);
  ctx.font = "12px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillStyle = "#26364a";
  ctx.fillText("M 키로 음소거/해제", scene.width / 2, 236);
  drawMenuButton(getPauseButtonBounds("levels"), "레벨 선택으로");
  drawMenuButton(getPauseButtonBounds("controls"), "조작법 보기");
  ctx.font = "13px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillStyle = "#26364a";
  ctx.fillText("P 또는 ESC를 눌러 계속하기", scene.width / 2, 390);
  ctx.textAlign = "start";
}

function drawControlsScreen() {
  ctx.fillStyle = "rgb(9 17 34 / 84%)";
  ctx.fillRect(0, 0, scene.width, scene.height);
  drawAssetContained(
    gameAssetImages.uiExtra.controlsPanel,
    154,
    72,
    492,
    456,
  );
  ctx.fillStyle = "#26364a";
  ctx.textAlign = "center";
  ctx.font = "bold 30px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("조작 방법", scene.width / 2, 145);
  ctx.font = "18px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("←  왼쪽으로 이동", scene.width / 2, 205);
  ctx.fillText("→  오른쪽으로 이동", scene.width / 2, 238);
  ctx.font = "15px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("P / ESC 일시정지 · M 음소거 · R 재시작", scene.width / 2, 278);
  ctx.font = "18px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("목표 아이템을 모아 선율 게이지를 채우세요.", scene.width / 2, 330);
  ctx.fillText("방해 아이템에 세 번 닿으면 게임 오버!", scene.width / 2, 360);
  ctx.font = "14px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("스테이지 4: 무지개 방울 — 10초간 무적", scene.width / 2, 400);
  ctx.fillText("스테이지 5: 날개 운동화 — 10초간 빠른 이동", scene.width / 2, 428);
  ctx.fillText("스테이지 6: 자석 — 목표 아이템 끌어오기", scene.width / 2, 456);
  drawMenuButton(getPauseButtonBounds("controlsBack"), "설정으로");
  ctx.textAlign = "start";
}

// 스테이지 클리어 뒤 곡의 성격에 맞는 무지카와 대사를 보여 준다.
function drawMusicaMeeting() {
  const extraMeetingStageInfo = stages[scene.stage];
  if (isAssetReady(gameAssetImages.uiExtra.clearPanel)) {
    ctx.fillStyle = "rgb(9 17 34 / 78%)";
    ctx.fillRect(0, 0, scene.width, scene.height);
    drawAssetContained(
      gameAssetImages.uiExtra.clearPanel,
      45,
      150,
      275,
      344,
    );
    ctx.fillStyle = "#26364a";
    ctx.textAlign = "left";
    ctx.font = "bold 21px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillText(extraMeetingStageInfo.title, 82, 226);
    ctx.font = "18px Arial, 'Malgun Gothic', sans-serif";
    extraMeetingStageInfo.dialogue.forEach((line, index) => {
      const lines = getWrappedTextLines(line, 210, ctx.font);
      lines.forEach((wrappedLine, wrappedIndex) => {
        ctx.fillText(wrappedLine, 82, 270 + index * 54 + wrappedIndex * 24);
      });
    });
    ctx.textAlign = "center";
    ctx.font = "bold 30px Arial, sans-serif";
    ctx.fillStyle = "#26364a";
    ctx.fillText("MUSICA CATCH!", scene.width / 2, 103);
    ctx.font = "15px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillStyle = "#26364a";
    ctx.fillText(extraMeetingStageInfo.song, scene.width / 2, 135);
    drawMusicaCharacter(scene.stage);
    ctx.font = "bold 18px Arial, 'Malgun Gothic', sans-serif";
    ctx.fillStyle = "#26364a";
    ctx.fillText(extraMeetingStageInfo.title, 634, 465);
    const button = getMeetingButtonBounds();
    drawMenuButton(
      button,
      scene.stage < 6 ? "다음 무지카를 만나러 가기" : "레벨 선택으로",
    );
    ctx.textAlign = "start";
    return;
  }
  const stageInfo = extraMeetingStageInfo;
  ctx.fillStyle = "rgb(9 17 34 / 78%)";
  ctx.fillRect(0, 0, scene.width, scene.height);

  ctx.fillStyle =
    scene.stage === 1
      ? "#fff3cf"
      : scene.stage === 2
        ? "#e4efff"
        : scene.stage === 3
          ? "#fff0a8"
          : scene.stage === 4
            ? "#f4d889"
            : scene.stage === 5
              ? "#f4a0aa"
              : "#fff3cf";
  ctx.textAlign = "center";
  ctx.font = "bold 30px Arial, sans-serif";
  ctx.fillText("MUSICA CATCH!", scene.width / 2, 103);
  ctx.font = "15px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText(stageInfo.song, scene.width / 2, 135);

  ctx.fillStyle = "rgb(255 255 255 / 13%)";
  ctx.beginPath();
  ctx.roundRect(72, 174, 424, 248, 16);
  ctx.fill();
  ctx.fillStyle = colors.text;
  ctx.textAlign = "left";
  ctx.font = "bold 23px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText(stageInfo.title, 104, 221);
  ctx.font = "18px Arial, 'Malgun Gothic', sans-serif";
  stageInfo.dialogue.forEach((line, index) => {
    ctx.fillText(line, 104, 267 + index * 36);
  });

  drawMusicaCharacter(scene.stage);
  ctx.fillStyle =
    scene.stage === 1
      ? "#ffe39b"
      : scene.stage === 2
        ? "#dce9ff"
        : scene.stage === 3
          ? "#fff0a8"
          : scene.stage === 4
            ? "#f4d889"
            : scene.stage === 5
              ? "#f4a0aa"
              : "#ffcf74";
  ctx.textAlign = "center";
  ctx.font = "bold 18px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText(stageInfo.title, 634, 465);

  const button = getMeetingButtonBounds();
  ctx.fillStyle =
    scene.stage === 1
      ? "#ffd447"
      : scene.stage === 2
        ? "#d9e7ff"
        : scene.stage === 3
          ? "#ffe27a"
          : scene.stage === 4
            ? "#f4d889"
            : scene.stage === 5
              ? "#f4a0aa"
              : "#ffd447";
  ctx.beginPath();
  ctx.roundRect(button.x, button.y, button.width, button.height, 12);
  ctx.fill();
  ctx.fillStyle = "#26364a";
  ctx.font = "bold 17px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText(
    scene.stage < 6 ? "다음 무지카를 만나러 가기" : "레벨 선택으로",
    button.x + button.width / 2,
    button.y + 34,
  );
  ctx.textAlign = "start";
}

function drawMusicaCharacter(stage) {
  const image = meetingImages[stage];
  if (!image || !image.complete || image.naturalWidth === 0) return;

  ctx.save();
  const box = { x: 500, y: 150, width: 280, height: 300 };
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.width, box.height, 16);
  ctx.clip();

  const scale = Math.min(
    box.width / image.naturalWidth,
    box.height / image.naturalHeight,
  );
  const drawnWidth = image.naturalWidth * scale;
  const drawnHeight = image.naturalHeight * scale;
  ctx.drawImage(
    image,
    box.x + (box.width - drawnWidth) / 2,
    box.y + (box.height - drawnHeight) / 2,
    drawnWidth,
    drawnHeight,
  );
  ctx.restore();
}

function drawStartNotice() {
  if (isAssetReady(gameAssetImages.uiExtra.hudAlert)) {
    drawAssetContained(
      gameAssetImages.uiExtra.hudAlert,
      scene.width / 2 - 135,
      93,
      270,
      34,
    );
  } else {
  ctx.fillStyle = colors.panel;
  ctx.beginPath();
  ctx.roundRect(scene.width / 2 - 135, 93, 270, 34, 8);
  ctx.fill();
  }
  ctx.fillStyle = colors.text;
  ctx.textAlign = "center";
  ctx.font = "bold 15px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("아이템이 잠시 후 떨어집니다", scene.width / 2, 116);
  ctx.textAlign = "start";
}

function drawDebugOverlay() {
  if (!showDebug) return;

  const visibleItems = [
    ...scene.items,
    ...scene.rainbowBubbles,
    ...scene.wingedSneakers,
    ...scene.magnets,
  ].filter((item) => item.y >= -scene.itemSize && item.y <= scene.height + scene.itemSize);
  const gameState = [
    scene.screen,
    scene.gameOver ? "gameOver" : "",
    scene.meeting ? "meeting" : "",
  ]
    .filter(Boolean)
    .join(" / ");
  const x = 12;
  const y = scene.height - 120;

  ctx.fillStyle = "rgb(20 32 48 / 82%)";
  ctx.beginPath();
  ctx.roundRect(x, y, 220, 108, 8);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "start";
  ctx.font = "12px Arial, 'Malgun Gothic', sans-serif";
  ctx.fillText("DEBUG (D 키로 켜기/끄기)", x + 10, y + 20);
  ctx.fillText(
    `플레이어: x ${Math.round(scene.conductor.x)}, y ${Math.round(scene.conductor.y)}`,
    x + 10,
    y + 40,
  );
  ctx.fillText(`화면 아이템 수: ${visibleItems.length}`, x + 10, y + 59);
  ctx.fillText(`gameState: ${gameState}`, x + 10, y + 78);
  ctx.fillText(`점수(선율 게이지): ${scene.gauge.percent}%`, x + 10, y + 97);

  if (
    showHitbox &&
    scene.screen !== "home" &&
    scene.screen !== "levels" &&
    scene.screen !== "stageIntro"
  ) {
    const conductor = scene.conductor;
    const halfWidth = 30 * conductor.scale;
    const top = conductor.y - 35 * conductor.scale;
    const height = 155 * conductor.scale;
    ctx.strokeStyle = "#ff3b5c";
    ctx.lineWidth = 2;
    ctx.strokeRect(conductor.x - halfWidth, top, halfWidth * 2, height);
  }
}

// ===== 게임 루프 =====
// 화면 지우기 → 위치 계산 → 다시 그리기를 반복한다.
function gameLoop() {
  // 이전 프레임의 그림을 지운다.
  ctx.clearRect(0, 0, scene.width, scene.height);

  if (scene.gameOver || scene.meeting) {
    stopStageBgm();
  } else if (scene.screen === "paused") {
    pauseStageBgm();
  } else if (
    scene.screen === "start" ||
    scene.screen === "story" ||
    scene.screen === "home" ||
    scene.screen === "levels" ||
    scene.screen === "stageIntro"
  ) {
    stopStageBgm();
  }

  if (scene.screen === "start") {
    drawStartScreen();
  } else if (scene.screen === "story") {
    drawStoryScreen();
  } else if (scene.screen === "home") {
    drawHomeScreen();
  } else if (scene.screen === "levels") {
    drawLevelSelectScreen();
  } else if (scene.screen === "stageIntro") {
    drawStageIntro();
  } else {
    if (scene.screen === "playing") {
      updateClouds();
      updateShootingStars();
      if (!scene.gameOver && !scene.meeting) {
        // 지휘자를 움직이고, 준비 시간이 지난 뒤 아이템을 떨어뜨린다.
        updateConductor();
        if (performance.now() >= scene.itemsStartAt) updateItems();
      }
    }

    drawFirstScreen();
    if (scene.screen === "paused") drawPauseMenu();
    if (scene.screen === "controls") drawControlsScreen();
  }

  drawDebugOverlay();

  // 브라우저에 다음 프레임을 예약한다.
  requestAnimationFrame(gameLoop);
}

// ===== 시동 =====
// 게임 루프를 시작하기 전에 새 그래픽과 기존 캐릭터 이미지를 미리 불러온다.
async function preloadGameAssets() {
  const images = [
    ...Object.values(gameAssetImages.backgrounds),
    ...Object.values(gameAssetImages.items),
    ...Object.values(gameAssetImages.ui),
    ...Object.values(gameAssetImages.uiExtra),
    ...Object.values(meetingImages),
    ...conductorSprites.walk,
    ...conductorSprites.conductLeft,
    ...conductorSprites.conductRight,
  ];

  await Promise.all(
    images.map(
      (image) =>
        new Promise((resolve) => {
          if (isAssetReady(image)) {
            resolve();
            return;
          }
          image.addEventListener("load", resolve, { once: true });
          image.addEventListener("error", resolve, { once: true });
        }),
    ),
  );
  gameLoop();
}

preloadGameAssets();
