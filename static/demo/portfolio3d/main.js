import * as THREE from 'three';

/* =========================================================
   可迁移配置区：替换这里的内容即可换成任意个人作品集
   ========================================================= */
const PORTFOLIO = {
  intro: '用 WASD 或方向键开车，接近展板按 E 查看内容，撞倒路障和穿过拱门可以解锁成就。鼠标左键拖动旋转视角。',
  boards: [
    {
      id: 'about',
      tag: 'ABOUT',
      title: '关于我',
      color: '#ff6b3d',
      position: [-26, -26],
      body: '<p><b>潘华珍</b>，网络工程专业本科生（广州软件学院），专业排名 4/261（前 1%）。</p><p>方向是 <b>AI 应用开发</b>，常驻广州；偏好零框架原生实现，注重可访问性与性能取舍。技术内容同步在 CSDN（粉丝 3900+，访问量 71 万+）。</p>'
    },
    {
      id: 'work',
      tag: 'PROJECTS',
      title: '代表项目',
      color: '#3b82f6',
      position: [26, -26],
      body: '<ul><li><b>恶意流量识别系统</b> — Node.js + 机器学习特征识别，前后端完整闭环，已开源</li><li><b>花花智能体</b> — 本站内嵌：RAG 问答 + ReAct 工具调用 + MCP，localStorage 长期记忆</li><li><b>数据可视化大屏</b> — Spring Boot + React + Cesium，地图态势与实时指标</li><li><b>中草药识别</b> — MindSpore ResNet50 + Gradio 工作台，真实模型推理</li><li><b>写通知助手</b> — AI Skill，模板 + 大模型双通道生成公文通知</li></ul>'
    },
    {
      id: 'stack',
      tag: 'SKILLS',
      title: '技术栈',
      color: '#22c55e',
      position: [26, 26],
      body: '<p>按日常使用频率排列：</p><ul class="tag-list"><li>JavaScript / ES6</li><li>Python</li><li>Node.js</li><li>Three.js / WebGL / Canvas</li><li>Vue</li><li>HTML / CSS</li><li>MindSpore</li><li>MySQL</li><li>Hugo / GitHub Actions</li></ul>'
    },
    {
      id: 'contact',
      tag: 'CONTACT',
      title: '联系方式',
      color: '#a855f7',
      position: [-26, 26],
      body: '<p>希望通过以下方式找到我，也欢迎 AI 应用开发方向的岗位与外包合作：</p><ul><li>GitHub：<a href="https://github.com/qqpp17" target="_blank" rel="noopener">github.com/qqpp17</a></li><li>个人站点：<a href="https://qqpp17.github.io" target="_blank" rel="noopener">qqpp17.github.io</a></li><li>CSDN：搜索「潘华珍」</li></ul>'
    }
  ]
};

/* =========================================================
   基础参数与状态
   ========================================================= */
const WORLD_SIZE = 160;
const HALF = WORLD_SIZE / 2;
const ROAD_CENTER = 42;
const ROAD_HALF_WIDTH = 8.5;

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#a9dcf5');
scene.fog = new THREE.Fog('#a9dcf5', 110, 260);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 500);

const hemiLight = new THREE.HemisphereLight('#ffffff', '#7f9c6b', 1.5);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#fff6e5', 2.1);
sunLight.position.set(55, 90, 35);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -95;
sunLight.shadow.camera.right = 95;
sunLight.shadow.camera.top = 95;
sunLight.shadow.camera.bottom = -95;
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 240;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const ui = {
  intro: document.getElementById('intro-text'),
  controls: document.getElementById('controls'),
  audio: document.getElementById('btn-audio'),
  quality: document.getElementById('btn-quality'),
  map: document.getElementById('btn-map'),
  mapBox: document.getElementById('minimap-box'),
  minimap: document.getElementById('minimap'),
  achievementCount: document.getElementById('achievement-count'),
  speedValue: document.getElementById('speed-value'),
  boostFill: document.getElementById('boost-fill'),
  interactPrompt: document.getElementById('interact-prompt'),
  toast: document.getElementById('toast'),
  modal: document.getElementById('modal'),
  modalTag: document.getElementById('modal-tag'),
  modalTitle: document.getElementById('modal-title'),
  modalBody: document.getElementById('modal-body')
};
ui.intro.textContent = PORTFOLIO.intro;

const keys = Object.create(null);
const state = {
  highQuality: true,
  audioOn: false,
  mapVisible: true,
  distanceDriven: 0,
  boostTime: 0,
  knockedCount: 0,
  archesPassed: 0,
  viewedBoards: new Set(),
  achievements: new Set(),
  activeBoard: null,
  toastTimer: 0
};

const ACHIEVEMENTS = [
  { id: 'drive', label: '启程：累计行驶 50 米' },
  { id: 'boost', label: '推背感：氮气加速累计 3 秒' },
  { id: 'knock', label: '破坏王：撞倒 5 个路障' },
  { id: 'arch', label: '巡游者：穿过 3 座拱门' },
  { id: 'boards', label: '探索者：看完 4 块展板' }
];

function loadAchievements() {
  try {
    const saved = JSON.parse(localStorage.getItem('folio3d_achievements') || '[]');
    saved.forEach(id => state.achievements.add(id));
  } catch (error) {
    // 本地文件协议下存储受限时忽略
  }
  updateAchievementUI();
}

function saveAchievements() {
  try {
    localStorage.setItem('folio3d_achievements', JSON.stringify([...state.achievements]));
  } catch (error) {
    // 忽略存储异常
  }
}

function updateAchievementUI() {
  ui.achievementCount.textContent = `${state.achievements.size} / ${ACHIEVEMENTS.length}`;
}

function unlock(id) {
  if (state.achievements.has(id)) return;
  const item = ACHIEVEMENTS.find(entry => entry.id === id);
  if (!item) return;
  state.achievements.add(id);
  saveAchievements();
  updateAchievementUI();
  showToast(`成就解锁 · ${item.label}`);
}

function showToast(text) {
  ui.toast.textContent = text;
  ui.toast.hidden = false;
  state.toastTimer = 3.2;
}

/* =========================================================
   地形贴图与小地图底图
   ========================================================= */
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function worldToPixel(value, size) {
  return (value + HALF) / WORLD_SIZE * size;
}

function createGroundTexture(size = 1024) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const unit = size / WORLD_SIZE;

  ctx.fillStyle = '#8fd18a';
  ctx.fillRect(0, 0, size, size);

  const rand = mulberry32(2026);
  for (let i = 0; i < 220; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = (2 + rand() * 7) * unit;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(45,110,60,0.07)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const roadPx = ROAD_HALF_WIDTH * 2 * unit;
  const left = worldToPixel(-ROAD_CENTER, size) - roadPx / 2;
  const top = worldToPixel(-ROAD_CENTER, size) - roadPx / 2;
  const span = ROAD_CENTER * 2 * unit + roadPx;
  const radius = 16 * unit;

  ctx.strokeStyle = '#596575';
  ctx.lineWidth = roadPx;
  ctx.lineJoin = 'round';
  roundRectPath(ctx, left, top, span, span, radius);
  ctx.stroke();

  ctx.strokeStyle = '#f4e9b0';
  ctx.lineWidth = 0.45 * unit;
  ctx.setLineDash([2.8 * unit, 2.8 * unit]);
  roundRectPath(ctx, left, top, span, span, radius);
  ctx.stroke();
  ctx.setLineDash([]);

  const crossWidth = 11 * unit;
  const mid = worldToPixel(0, size);
  const roadStart = worldToPixel(-ROAD_CENTER, size);
  const roadEnd = worldToPixel(ROAD_CENTER, size);
  ctx.fillStyle = '#6d7888';
  ctx.fillRect(mid - crossWidth / 2, roadStart, crossWidth, roadEnd - roadStart);
  ctx.fillRect(roadStart, mid - crossWidth / 2, roadEnd - roadStart, crossWidth);

  ctx.fillStyle = '#dfe6e1';
  ctx.beginPath();
  ctx.arc(mid, mid, 13 * unit, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c5d0c9';
  ctx.lineWidth = 0.8 * unit;
  ctx.stroke();

  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  return { canvas: c, texture };
}

const ground = createGroundTexture();
const groundCanvas = ground.canvas;

/* =========================================================
   世界搭建
   ========================================================= */
const water = new THREE.Mesh(
  new THREE.PlaneGeometry(700, 700),
  new THREE.MeshLambertMaterial({ color: '#62b6de' })
);
water.rotation.x = -Math.PI / 2;
water.position.y = -2.1;
scene.add(water);

const islandMaterials = [
  new THREE.MeshLambertMaterial({ color: '#b8936a' }),
  new THREE.MeshLambertMaterial({ color: '#b8936a' }),
  new THREE.MeshLambertMaterial({ map: ground.texture }),
  new THREE.MeshLambertMaterial({ color: '#9a7852' }),
  new THREE.MeshLambertMaterial({ color: '#b8936a' }),
  new THREE.MeshLambertMaterial({ color: '#b8936a' })
];
const island = new THREE.Mesh(new THREE.BoxGeometry(WORLD_SIZE, 4, WORLD_SIZE), islandMaterials);
island.position.y = -2;
island.receiveShadow = true;
scene.add(island);

function mulberry32(seed) {
  return function () {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const random = mulberry32(9527);
const props = [];
const arches = [];
const boards = [];
const clouds = [];

function isBlockedForTree(x, z) {
  if (Math.hypot(x, z) < 18) return true;
  if (Math.abs(x) < 8 || Math.abs(z) < 8) return true;
  const inOuterBand = Math.abs(x) < ROAD_CENTER + ROAD_HALF_WIDTH + 4 && Math.abs(z) < ROAD_CENTER + ROAD_HALF_WIDTH + 4;
  const inInnerHole = Math.abs(x) < ROAD_CENTER - ROAD_HALF_WIDTH - 4 && Math.abs(z) < ROAD_CENTER - ROAD_HALF_WIDTH - 4;
  if (inOuterBand && !inInnerHole) return true;
  for (const board of PORTFOLIO.boards) {
    if (Math.hypot(x - board.position[0], z - board.position[1]) < 11) return true;
  }
  return false;
}

function addTree(x, z, scale = 1) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28 * scale, 0.38 * scale, 2.2 * scale, 6),
    new THREE.MeshLambertMaterial({ color: '#8a5a3b' })
  );
  trunk.position.y = 1.1 * scale;
  trunk.castShadow = true;
  group.add(trunk);

  const foliageColors = ['#3f9c56', '#4fb365', '#2f8551'];
  for (let i = 0; i < 2; i++) {
    const crown = new THREE.Mesh(
      new THREE.ConeGeometry((2.1 - i * 0.45) * scale, (2.9 - i * 0.4) * scale, 7),
      new THREE.MeshLambertMaterial({ color: foliageColors[Math.floor(random() * foliageColors.length)] })
    );
    crown.position.y = (2.8 + i * 1.35) * scale;
    crown.castShadow = true;
    group.add(crown);
  }
  group.position.set(x, 0, z);
  group.rotation.y = random() * Math.PI * 2;
  scene.add(group);
}

for (let i = 0; i < 75; i++) {
  const x = (random() - 0.5) * (WORLD_SIZE - 10);
  const z = (random() - 0.5) * (WORLD_SIZE - 10);
  if (!isBlockedForTree(x, z)) addTree(x, z, 0.75 + random() * 0.75);
}

function addDynamicProp(type, x, z) {
  const isCone = type === 'cone';
  const height = isCone ? 1.4 : 1.3;
  const radius = isCone ? 0.55 : 0.58;
  const group = new THREE.Group();

  if (isCone) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 7),
      new THREE.MeshLambertMaterial({ color: '#ff7a2f' })
    );
    cone.position.y = height / 2;
    cone.castShadow = true;
    group.add(cone);
    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.55, radius * 0.72, 0.24, 7),
      new THREE.MeshLambertMaterial({ color: '#ffffff' })
    );
    stripe.position.y = height * 0.46;
    group.add(stripe);
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.12, 1.15),
      new THREE.MeshLambertMaterial({ color: '#2b3038' })
    );
    base.position.y = 0.06;
    group.add(base);
  } else {
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, height, 10),
      new THREE.MeshLambertMaterial({ color: random() > 0.5 ? '#f4c542' : '#4a90e2' })
    );
    barrel.position.y = height / 2;
    barrel.castShadow = true;
    group.add(barrel);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(radius + 0.02, radius + 0.02, 0.18, 10),
      new THREE.MeshLambertMaterial({ color: '#2b3038' })
    );
    band.position.y = height * 0.5;
    group.add(band);
  }

  group.position.set(x, 0, z);
  scene.add(group);
  props.push({
    mesh: group,
    x, z, y: 0,
    vx: 0, vy: 0, vz: 0,
    spinX: 0, spinZ: 0,
    homeX: x, homeZ: z,
    radius,
    height,
    knocked: false
  });
}

for (let i = 0; i < 26; i++) {
  const side = i % 4;
  const along = (random() - 0.5) * 76;
  const offset = ROAD_CENTER + (random() > 0.5 ? 1 : -1) * (ROAD_HALF_WIDTH + 1.8);
  const x = side < 2 ? offset : along;
  const z = side < 2 ? along : offset;
  if (Math.hypot(x, z) < 15) continue;
  addDynamicProp('cone', x, z);
}
for (let i = 0; i < 12; i++) {
  const angle = random() * Math.PI * 2;
  const dist = 16 + random() * 8;
  addDynamicProp('barrel', Math.cos(angle) * dist, Math.sin(angle) * dist);
}

function addLamp(x, z) {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.16, 6, 6),
    new THREE.MeshLambertMaterial({ color: '#3b4453' })
  );
  pole.position.y = 3;
  pole.castShadow = true;
  group.add(pole);
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 10, 8),
    new THREE.MeshBasicMaterial({ color: '#fff3c4' })
  );
  head.position.y = 6.2;
  group.add(head);
  group.position.set(x, 0, z);
  scene.add(group);
}

for (let t = -30; t <= 30; t += 20) {
  addLamp(ROAD_CENTER + ROAD_HALF_WIDTH + 2.5, t);
  addLamp(-ROAD_CENTER - ROAD_HALF_WIDTH - 2.5, t);
  addLamp(t, ROAD_CENTER + ROAD_HALF_WIDTH + 2.5);
  addLamp(t, -ROAD_CENTER - ROAD_HALF_WIDTH - 2.5);
}

const rampZones = [];
function addRamp(x, z, rotationY) {
  const group = new THREE.Group();
  const ramp = new THREE.Mesh(
    new THREE.BoxGeometry(6, 0.8, 8),
    new THREE.MeshLambertMaterial({ color: '#f6c445' })
  );
  ramp.rotation.x = -0.22;
  ramp.position.y = 0.55;
  ramp.castShadow = true;
  ramp.receiveShadow = true;
  group.add(ramp);

  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 0.06, 0.6),
    new THREE.MeshBasicMaterial({ color: '#ffffff' })
  );
  stripe.rotation.x = -0.22;
  stripe.position.set(0, 1.32, 2.8);
  group.add(stripe);

  group.position.set(x, 0, z);
  group.rotation.y = rotationY;
  scene.add(group);
  rampZones.push({ x, z, radius: 4.5, cooldown: 0 });
}

addRamp(-18, 0, Math.PI / 2);
addRamp(18, 0, -Math.PI / 2);

const ARCH_POSITIONS = [
  { x: -ROAD_CENTER, z: 0, rotation: 0, color: '#ff6b3d' },
  { x: ROAD_CENTER, z: 0, rotation: 0, color: '#3b82f6' },
  { x: 0, z: -ROAD_CENTER, rotation: Math.PI / 2, color: '#22c55e' },
  { x: 0, z: ROAD_CENTER, rotation: Math.PI / 2, color: '#a855f7' }
];

function addArch(spec, index) {
  const group = new THREE.Group();
  const material = new THREE.MeshLambertMaterial({ color: spec.color });
  for (const side of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 8, 1.2), material);
    pillar.position.set(side * 5.5, 4, 0);
    pillar.castShadow = true;
    group.add(pillar);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(12.4, 1.4, 1.4), material);
  beam.position.y = 8;
  beam.castShadow = true;
  group.add(beam);

  const badge = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.1, 0.2, 16),
    new THREE.MeshBasicMaterial({ color: '#ffffff' })
  );
  badge.rotation.x = Math.PI / 2;
  badge.position.y = 8;
  group.add(badge);

  group.position.set(spec.x, 0, spec.z);
  group.rotation.y = spec.rotation;
  scene.add(group);
  arches.push({ x: spec.x, z: spec.z, passed: false, index });
}

ARCH_POSITIONS.forEach(addArch);

function createBoardTexture(tag, title, color) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, 190, c.width, 66);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(tag, 34, 72);
  ctx.font = 'bold 62px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(title, 34, 156);
  ctx.font = '22px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('靠近后按 E 查看', 34, 230);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

PORTFOLIO.boards.forEach(spec => {
  const [x, z] = spec.position;
  const group = new THREE.Group();
  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 0.5, 1.2),
    new THREE.MeshLambertMaterial({ color: '#3b4453' })
  );
  stand.position.y = 0.25;
  stand.castShadow = true;
  group.add(stand);

  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 3.4, 6),
      new THREE.MeshLambertMaterial({ color: '#3b4453' })
    );
    post.position.set(side * 3.6, 1.9, 0);
    post.castShadow = true;
    group.add(post);
  }

  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 4.2, 0.28),
    [
      new THREE.MeshLambertMaterial({ color: '#3b4453' }),
      new THREE.MeshLambertMaterial({ color: '#3b4453' }),
      new THREE.MeshLambertMaterial({ color: '#3b4453' }),
      new THREE.MeshLambertMaterial({ color: '#3b4453' }),
      new THREE.MeshBasicMaterial({ map: createBoardTexture(spec.tag, spec.title, spec.color) }),
      new THREE.MeshBasicMaterial({ map: createBoardTexture(spec.tag, spec.title, spec.color) })
    ]
  );
  panel.position.y = 4.2;
  panel.castShadow = true;
  group.add(panel);

  group.position.set(x, 0, z);
  group.rotation.y = Math.atan2(-x, -z);
  scene.add(group);
  boards.push({ ...spec, x, z, mesh: group });
});

function addCloud(x, y, z, scale) {
  const group = new THREE.Group();
  const material = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry((1.8 + random() * 1.4) * scale, 1), material);
    puff.position.set((i - 1.5) * 1.7 * scale, random() * 0.6 * scale, random() * 1.2 * scale);
    group.add(puff);
  }
  group.position.set(x, y, z);
  scene.add(group);
  clouds.push({ mesh: group, speed: 0.5 + random() * 0.6 });
}

for (let i = 0; i < 12; i++) {
  addCloud((random() - 0.5) * 260, 34 + random() * 16, (random() - 0.5) * 260, 1 + random() * 0.8);
}

/* =========================================================
   车辆模型与运动状态
   ========================================================= */
const car = {
  x: 0, y: 0, z: 12,
  vy: 0, angle: 0, speed: 0, steer: 0,
  boost: 100, grounded: true,
  wheelSpin: 0
};

const carGroup = new THREE.Group();
const bodyGroup = new THREE.Group();
carGroup.add(bodyGroup);

function addBox(parent, w, h, d, color, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshLambertMaterial({ color })
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

addBox(bodyGroup, 2.3, 0.75, 4.2, '#ff5a36', 0, 0.78, 0);
addBox(bodyGroup, 2.0, 0.62, 2.0, '#ff855f', 0, 1.42, -0.15);
addBox(bodyGroup, 1.75, 0.46, 0.12, '#293846', 0, 1.45, 0.86);
addBox(bodyGroup, 1.75, 0.46, 0.12, '#293846', 0, 1.45, -1.16);
addBox(bodyGroup, 2.0, 0.22, 0.55, '#2b3038', 0, 1.18, 2.05);
addBox(bodyGroup, 0.42, 0.2, 0.12, '#fff7d6', -0.72, 0.86, 2.12);
addBox(bodyGroup, 0.42, 0.2, 0.12, '#fff7d6', 0.72, 0.86, 2.12);
addBox(bodyGroup, 0.42, 0.2, 0.12, '#e63946', -0.72, 0.86, -2.12);
addBox(bodyGroup, 0.42, 0.2, 0.12, '#e63946', 0.72, 0.86, -2.12);
addBox(bodyGroup, 2.35, 0.14, 0.5, '#2b3038', 0, 1.55, -2.1);

const wheelPivots = [];
const wheelMeshes = [];
const wheelMaterial = new THREE.MeshLambertMaterial({ color: '#252a33' });
const hubMaterial = new THREE.MeshLambertMaterial({ color: '#d9e1e8' });

for (const sx of [-1, 1]) {
  for (const sz of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(sx * 1.18, 0.52, sz * 1.35);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.36, 12), wheelMaterial);
    wheel.rotation.z = Math.PI / 2;
    wheel.castShadow = true;
    pivot.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.39, 10), hubMaterial);
    hub.rotation.z = Math.PI / 2;
    pivot.add(hub);
    bodyGroup.add(pivot);
    wheelPivots.push({ pivot, front: sz > 0 });
    wheelMeshes.push(wheel);
  }
}

const shadowBlob = new THREE.Mesh(
  new THREE.CircleGeometry(2.4, 24),
  new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.16, depthWrite: false })
);
shadowBlob.rotation.x = -Math.PI / 2;
shadowBlob.position.y = 0.03;
scene.add(shadowBlob);

scene.add(carGroup);

/* =========================================================
   输入与相机控制
   ========================================================= */
const KEY_MAP = {
  KeyW: 'up', ArrowUp: 'up',
  KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
  ShiftLeft: 'boost', ShiftRight: 'boost',
  ControlLeft: 'brake', ControlRight: 'brake', KeyB: 'brake',
  Space: 'jump', KeyE: 'interact', Enter: 'interact',
  KeyR: 'respawn', KeyM: 'map', KeyH: 'honk'
};

window.addEventListener('keydown', event => {
  if (event.code === 'Escape' && !ui.modal.hidden) {
    closeModal();
    return;
  }
  if (!ui.modal.hidden || event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') return;
  const action = KEY_MAP[event.code];
  if (!action) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
  if (!keys[action]) {
    if (action === 'interact') tryInteract();
    if (action === 'respawn') respawnCar();
    if (action === 'map') toggleMap();
    if (action === 'honk') playHonk();
  }
  keys[action] = true;
});

window.addEventListener('keyup', event => {
  const action = KEY_MAP[event.code];
  if (action) keys[action] = false;
});

window.addEventListener('blur', () => {
  for (const key in keys) keys[key] = false;
});

document.querySelectorAll('#touch-controls button').forEach(button => {
  const action = button.dataset.key;
  const press = event => {
    event.preventDefault();
    if (!keys[action]) {
      if (action === 'interact') tryInteract();
      if (action === 'jump') keys.jump = true;
    }
    keys[action] = true;
  };
  const release = event => {
    event.preventDefault();
    keys[action] = false;
  };
  button.addEventListener('pointerdown', press);
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('pointerleave', release);
});

let cameraYaw = 0;
let cameraPitch = 0.42;
let cameraDist = 13.5;
let dragging = false;
let lastPointer = { x: 0, y: 0 };

canvas.addEventListener('pointerdown', event => {
  dragging = true;
  lastPointer = { x: event.clientX, y: event.clientY };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  if (!dragging) return;
  const dx = event.clientX - lastPointer.x;
  const dy = event.clientY - lastPointer.y;
  lastPointer = { x: event.clientX, y: event.clientY };
  cameraYaw -= dx * 0.006;
  cameraPitch = THREE.MathUtils.clamp(cameraPitch + dy * 0.004, 0.12, 1.15);
});
canvas.addEventListener('pointerup', () => { dragging = false; });
canvas.addEventListener('pointercancel', () => { dragging = false; });
canvas.addEventListener('wheel', event => {
  cameraDist = THREE.MathUtils.clamp(cameraDist + event.deltaY * 0.01, 8, 24);
}, { passive: true });

/* =========================================================
   UI 交互与音效
   ========================================================= */
document.getElementById('btn-controls').addEventListener('click', () => {
  ui.controls.hidden = !ui.controls.hidden;
  document.getElementById('btn-controls').classList.toggle('active', !ui.controls.hidden);
});

function toggleMap() {
  state.mapVisible = !state.mapVisible;
  ui.mapBox.hidden = !state.mapVisible;
  ui.map.classList.toggle('active', state.mapVisible);
  ui.map.textContent = state.mapVisible ? '隐藏地图' : '显示地图';
}
ui.map.addEventListener('click', toggleMap);

ui.quality.addEventListener('click', () => {
  state.highQuality = !state.highQuality;
  renderer.setPixelRatio(state.highQuality ? Math.min(window.devicePixelRatio, 2) : 1);
  renderer.shadowMap.enabled = state.highQuality;
  sunLight.castShadow = state.highQuality;
  scene.traverse(object => {
    if (object.isMesh && object.material) {
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach(material => { material.needsUpdate = true; });
    }
  });
  ui.quality.textContent = state.highQuality ? '画质：高' : '画质：低';
});

let audioContext = null;
let engineOscillator = null;
let engineGain = null;

function ensureAudio() {
  if (audioContext) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  audioContext = new AudioCtx();
  engineOscillator = audioContext.createOscillator();
  engineOscillator.type = 'sawtooth';
  engineOscillator.frequency.value = 55;
  const filter = audioContext.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 260;
  engineGain = audioContext.createGain();
  engineGain.gain.value = 0;
  engineOscillator.connect(filter);
  filter.connect(engineGain);
  engineGain.connect(audioContext.destination);
  engineOscillator.start();
}

ui.audio.addEventListener('click', () => {
  state.audioOn = !state.audioOn;
  ensureAudio();
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  ui.audio.textContent = state.audioOn ? '音效：开' : '音效：关';
  ui.audio.classList.toggle('active', state.audioOn);
  if (!state.audioOn && engineGain) engineGain.gain.value = 0;
});

function playHonk() {
  if (!state.audioOn || !audioContext) return;
  const now = audioContext.currentTime;
  [330, 415].forEach(freq => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  });
}

function respawnCar() {
  car.x = 0;
  car.z = 12;
  car.y = 0;
  car.vy = 0;
  car.speed = 0;
  car.angle = 0;
  car.grounded = true;
  car.boost = 100;
  cameraYaw = 0;
}

function resetWorld() {
  respawnCar();
  props.forEach(prop => {
    prop.x = prop.homeX;
    prop.z = prop.homeZ;
    prop.y = 0;
    prop.vx = prop.vy = prop.vz = 0;
    prop.spinX = prop.spinZ = 0;
    prop.knocked = false;
    prop.mesh.position.set(prop.x, 0, prop.z);
    prop.mesh.rotation.set(0, 0, 0);
  });
  arches.forEach(arch => { arch.passed = false; });
  state.distanceDriven = 0;
  state.boostTime = 0;
  state.knockedCount = 0;
  state.archesPassed = 0;
  state.viewedBoards.clear();
}

document.getElementById('btn-respawn').addEventListener('click', respawnCar);
document.getElementById('btn-reset').addEventListener('click', resetWorld);

function tryInteract() {
  if (!state.activeBoard) return;
  const board = state.activeBoard;
  ui.modalTag.textContent = board.tag;
  ui.modalTitle.textContent = board.title;
  ui.modalBody.innerHTML = board.body;
  ui.modal.hidden = false;
  state.viewedBoards.add(board.id);
  if (state.viewedBoards.size === PORTFOLIO.boards.length) unlock('boards');
}

function closeModal() { ui.modal.hidden = true; }
document.getElementById('modal-close').addEventListener('click', closeModal);
ui.modal.addEventListener('click', event => {
  if (event.target === ui.modal) closeModal();
});

/* =========================================================
   每帧更新逻辑
   ========================================================= */
function updateCar(dt) {
  const forward = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);
  const steerInput = (keys.left ? 1 : 0) - (keys.right ? 1 : 0);
  const boosting = Boolean(keys.boost && forward > 0 && car.boost > 1);

  if (boosting) {
    car.boost = Math.max(0, car.boost - 30 * dt);
    state.boostTime += dt;
    if (state.boostTime >= 3) unlock('boost');
  } else {
    car.boost = Math.min(100, car.boost + 13 * dt);
  }

  if (forward !== 0) {
    car.speed += forward * (boosting ? 34 : 21) * dt;
  } else {
    car.speed *= Math.exp(-2.4 * dt);
    if (Math.abs(car.speed) < 0.05) car.speed = 0;
  }

  if (keys.brake) car.speed *= Math.exp(-7 * dt);
  car.speed = THREE.MathUtils.clamp(car.speed, -13, boosting ? 30 : 22);

  car.steer += (steerInput - car.steer) * Math.min(1, dt * 10);
  const steerFactor = Math.min(1, Math.abs(car.speed) / 6) * Math.sign(car.speed || 1);
  car.angle += car.steer * 2.3 * steerFactor * dt;

  const previousX = car.x;
  const previousZ = car.z;
  car.x += Math.sin(car.angle) * car.speed * dt;
  car.z += Math.cos(car.angle) * car.speed * dt;
  state.distanceDriven += Math.hypot(car.x - previousX, car.z - previousZ);
  if (state.distanceDriven >= 50) unlock('drive');

  const limit = HALF - 3.5;
  if (Math.abs(car.x) > limit) {
    car.x = Math.sign(car.x) * limit;
    car.speed *= -0.3;
  }
  if (Math.abs(car.z) > limit) {
    car.z = Math.sign(car.z) * limit;
    car.speed *= -0.3;
  }

  if (keys.jump && car.grounded) {
    car.vy = 9.5;
    car.grounded = false;
  }
  if (!car.grounded) {
    car.y += car.vy * dt;
    car.vy -= 26 * dt;
    if (car.y <= 0) {
      car.y = 0;
      car.vy = 0;
      car.grounded = true;
    }
  }

  for (const zone of rampZones) {
    if (zone.cooldown > 0) { zone.cooldown -= dt; continue; }
    if (Math.hypot(car.x - zone.x, car.z - zone.z) < zone.radius && Math.abs(car.speed) > 8 && car.grounded) {
      car.vy = 11;
      car.grounded = false;
      zone.cooldown = 1.2;
    }
  }

  car.wheelSpin += car.speed * dt / 0.52;
  wheelPivots.forEach(entry => {
    if (entry.front) entry.pivot.rotation.y = car.steer * 0.42;
  });
  wheelMeshes.forEach(wheel => { wheel.rotation.x = car.wheelSpin; });

  const bob = Math.sin(performance.now() * 0.012) * Math.min(Math.abs(car.speed), 12) * 0.004;
  carGroup.position.set(car.x, car.y + bob, car.z);
  carGroup.rotation.y = car.angle;
  bodyGroup.rotation.z = -car.steer * Math.min(Math.abs(car.speed), 18) * 0.008;
  bodyGroup.rotation.x = forward * (boosting ? -0.035 : -0.015);

  shadowBlob.position.set(car.x, 0.03, car.z);
  shadowBlob.material.opacity = Math.max(0.04, 0.16 - car.y * 0.02);
  const shadowScale = Math.max(0.65, 1 - car.y * 0.06);
  shadowBlob.scale.set(shadowScale, shadowScale, 1);

  ui.speedValue.textContent = `${Math.round(Math.abs(car.speed) * 6)} km/h`;
  ui.boostFill.style.width = `${car.boost}%`;

  if (state.audioOn && engineOscillator && engineGain) {
    engineOscillator.frequency.setTargetAtTime(48 + Math.abs(car.speed) * 4.2, audioContext.currentTime, 0.08);
    engineGain.gain.setTargetAtTime(Math.min(0.05, 0.008 + Math.abs(car.speed) * 0.002), audioContext.currentTime, 0.1);
  }
}

function updateProps(dt) {
  for (const prop of props) {
    if (!prop.knocked) {
      const dx = car.x - prop.x;
      const dz = car.z - prop.z;
      const distance = Math.hypot(dx, dz);
      if (distance < prop.radius + 1.45 && car.y < prop.height + 0.4 && Math.abs(car.speed) > 2) {
        const push = Math.max(3, Math.abs(car.speed) * 0.85);
        const nx = distance > 0.01 ? dx / distance : 0;
        const nz = distance > 0.01 ? dz / distance : 1;
        prop.vx = Math.sin(car.angle) * push + nx * 3;
        prop.vz = Math.cos(car.angle) * push + nz * 3;
        prop.vy = 3.5 + Math.min(3, Math.abs(car.speed) * 0.12);
        prop.spinX = (random() - 0.5) * 10;
        prop.spinZ = (random() - 0.5) * 10;
        prop.knocked = true;
        state.knockedCount += 1;
        car.speed *= 0.93;
        if (state.knockedCount >= 5) unlock('knock');
      }
      continue;
    }

    prop.vy -= 22 * dt;
    prop.x += prop.vx * dt;
    prop.z += prop.vz * dt;
    prop.y += prop.vy * dt;
    if (prop.y <= 0) {
      prop.y = 0;
      if (Math.abs(prop.vy) > 1) prop.vy *= -0.35;
      else prop.vy = 0;
      prop.vx *= Math.exp(-4 * dt);
      prop.vz *= Math.exp(-4 * dt);
      prop.spinX *= 0.7;
      prop.spinZ *= 0.7;
    }
    prop.x = THREE.MathUtils.clamp(prop.x, -HALF + 2, HALF - 2);
    prop.z = THREE.MathUtils.clamp(prop.z, -HALF + 2, HALF - 2);
    prop.mesh.position.set(prop.x, prop.y, prop.z);
    prop.mesh.rotation.x += prop.spinX * dt;
    prop.mesh.rotation.z += prop.spinZ * dt;
  }
}

function updateCheckpointsAndBoards() {
  for (const arch of arches) {
    if (arch.passed) continue;
    if (Math.hypot(car.x - arch.x, car.z - arch.z) < 5.6) {
      arch.passed = true;
      state.archesPassed += 1;
      if (state.archesPassed >= 3) unlock('arch');
    }
  }

  state.activeBoard = null;
  let nearest = 8;
  for (const board of boards) {
    const distance = Math.hypot(car.x - board.x, car.z - board.z);
    if (distance < nearest) {
      nearest = distance;
      state.activeBoard = board;
    }
  }
  ui.interactPrompt.hidden = !state.activeBoard || !ui.modal.hidden;
}

function updateCamera(dt) {
  const totalYaw = car.angle + cameraYaw;
  const horizontal = Math.cos(cameraPitch) * cameraDist;
  const targetX = car.x - Math.sin(totalYaw) * horizontal;
  const targetZ = car.z - Math.cos(totalYaw) * horizontal;
  const targetY = car.y + 2.2 + Math.sin(cameraPitch) * cameraDist;
  const alpha = 1 - Math.exp(-7 * dt);
  camera.position.x += (targetX - camera.position.x) * alpha;
  camera.position.y += (targetY - camera.position.y) * alpha;
  camera.position.z += (targetZ - camera.position.z) * alpha;
  camera.lookAt(car.x + Math.sin(car.angle) * 1.8, car.y + 1.3, car.z + Math.cos(car.angle) * 1.8);
}

function drawMinimap() {
  const ctx = ui.minimap.getContext('2d');
  const size = ui.minimap.width;
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(groundCanvas, 0, 0, size, size);

  const scale = size / WORLD_SIZE;
  const toMap = value => (value + HALF) * scale;

  boards.forEach(board => {
    ctx.fillStyle = '#ff6b3d';
    ctx.beginPath();
    ctx.arc(toMap(board.x), toMap(board.z), 4, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.save();
  ctx.translate(toMap(car.x), toMap(car.z));
  ctx.rotate(-car.angle);
  ctx.fillStyle = '#232a34';
  ctx.beginPath();
  ctx.moveTo(0, 7);
  ctx.lineTo(-5, -5);
  ctx.lineTo(5, -5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

/* =========================================================
   启动循环
   ========================================================= */
loadAchievements();
camera.position.set(0, 8, -2);

const clock = new THREE.Clock();
let minimapAccumulator = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  updateCar(dt);
  updateProps(dt);
  updateCheckpointsAndBoards();
  updateCamera(dt);

  clouds.forEach(cloud => {
    cloud.mesh.position.x += cloud.speed * dt;
    if (cloud.mesh.position.x > 150) cloud.mesh.position.x = -150;
  });

  if (state.toastTimer > 0) {
    state.toastTimer -= dt;
    if (state.toastTimer <= 0) ui.toast.hidden = true;
  }

  minimapAccumulator += dt;
  if (state.mapVisible && minimapAccumulator > 0.08) {
    drawMinimap();
    minimapAccumulator = 0;
  }

  renderer.render(scene, camera);
}

drawMinimap();
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
