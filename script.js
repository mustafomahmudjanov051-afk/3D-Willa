
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const viewer = document.getElementById("viewer");
const loading = document.getElementById("loading");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xa7c3c8);
scene.fog = new THREE.Fog(0xa7c3c8, 55, 125);

const camera = new THREE.PerspectiveCamera(
  55,
  viewer.clientWidth / viewer.clientHeight,
  0.1,
  300
);

camera.position.set(0, 9, 24);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(viewer.clientWidth, viewer.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
viewer.appendChild(renderer.domElement);

const orbit = new OrbitControls(camera, renderer.domElement);
orbit.target.set(0, 2, 0);
orbit.enableDamping = true;
orbit.dampingFactor = 0.06;
orbit.minDistance = 7;
orbit.maxDistance = 55;
orbit.maxPolarAngle = Math.PI / 2.05;

// GROUPS
const ground = new THREE.Group();
const villa = new THREE.Group();
const skyscraper = new THREE.Group();
const houseInterior = new THREE.Group();
const skyscraperInterior = new THREE.Group();

scene.add(ground, villa, skyscraper, houseInterior, skyscraperInterior);

houseInterior.visible = false;
skyscraperInterior.visible = false;

// MATERIALS
function mat(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.7,
    ...options
  });
}

const grassMat = mat(0x527e43);
const whiteMat = mat(0xe8e7df);
const darkMat = mat(0x202a28, { metalness: 0.6 });
const woodMat = mat(0x70472d);
const metalMat = mat(0x18232a, {
  metalness: 0.85,
  roughness: 0.25
});

const glassMat = new THREE.MeshPhysicalMaterial({
  color: 0x7bbbd2,
  metalness: 0.45,
  roughness: 0.15,
  transparent: true,
  opacity: 0.42,
  side: THREE.DoubleSide
});

// GEOMETRY HELPERS
function box(parent, x, y, z, w, h, d, material, cast = true) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, x, y, z, rt, rb, h, material) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(rt, rb, h, 16),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// LIGHTING
const ambient = new THREE.HemisphereLight(
  0xd9efff,
  0x50643c,
  2
);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xfff0d5, 3);
sun.position.set(-15, 25, 18);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -40;
sun.shadow.camera.right = 40;
sun.shadow.camera.top = 40;
sun.shadow.camera.bottom = -40;
scene.add(sun);

// GROUND AND ROAD
box(ground, 0, -0.3, 0, 110, 0.5, 110, grassMat, false);

const roadMat = mat(0x343a3b, { roughness: 1 });
const pathMat = mat(0xc4c5bd);

box(ground, 0, -0.02, 13, 110, 0.15, 7, roadMat, false);
box(ground, 0, 0.03, 5, 4.5, 0.12, 14, pathMat, false);

for (let i = 0; i < 5; i++) {
  box(ground, 0, 0.11, -0.5 + i * 2.4, 4.4, 0.08, 1.8, whiteMat, false);
}

// POOL
const waterMat = new THREE.MeshPhysicalMaterial({
  color: 0x28a9ce,
  metalness: 0.3,
  roughness: 0.12,
  transparent: true,
  opacity: 0.88
});

box(villa, -9, 0.05, 1, 8, 0.2, 5, whiteMat);
box(villa, -9, 0.17, 1, 7.5, 0.08, 4.5, waterMat, false);

// TREES
const trunkMat = mat(0x65432d);
const leafMat = mat(0x176331);

function createTree(x, z, scale = 1) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);

  cylinder(tree, 0, 1.3, 0, 0.22, 0.32, 2.6, trunkMat);

  for (const [y, radius, px] of [
    [3, 1.15, 0],
    [3.6, 0.8, 0.35],
    [2.8, 0.7, -0.5]
  ]) {
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 18, 14),
      leafMat
    );
    crown.position.set(px, y, 0);
    crown.castShadow = true;
    tree.add(crown);
  }

  ground.add(tree);
}

createTree(-16, 1, 1.5);
createTree(-14, -8, 1.1);
createTree(16, 3, 1.5);
createTree(20, -9, 1.2);
createTree(-19, -15, 1.2);
createTree(10, -22, 1.3);

// BUSHES
const bushMat = mat(0x195b32);

for (let i = 0; i < 9; i++) {
  const bush = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 14, 12),
    bushMat
  );
  bush.position.set(-6 + i * 1.5, 0.48, 3.5);
  bush.scale.set(1.2, 0.8, 0.9);
  bush.castShadow = true;
  ground.add(bush);
}

// MODERN STREET LIGHTS
const lampLED = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  emissive: 0xffd78a,
  emissiveIntensity: 2.5
});

const lampLights = [];

function createLamp(x, z) {
  const lamp = new THREE.Group();
  lamp.position.set(x, 0, z);

  cylinder(lamp, 0, 0.12, 0, 0.25, 0.3, 0.24, metalMat);
  cylinder(lamp, 0, 2.1, 0, 0.065, 0.11, 4, metalMat);
  box(lamp, 0.38, 4.05, 0, 0.9, 0.1, 0.14, metalMat);
  box(lamp, 0.75, 3.94, 0, 0.85, 0.18, 0.38, metalMat);
  box(lamp, 0.75, 3.83, 0, 0.72, 0.035, 0.28, lampLED, false);

  const light = new THREE.PointLight(0xffd99a, 0, 12, 2);
  light.position.set(0.75, 3.7, 0);
  lamp.add(light);

  lampLights.push(light);
  ground.add(lamp);
}

createLamp(-8, 5);
createLamp(8, 5);
createLamp(-15, 11);
createLamp(15, 11);
createLamp(-5, 16);
createLamp(5, 16);

// VILLA EXTERIOR
box(villa, 0, 2, -1, 11, 4, 7, whiteMat);
box(villa, -5.55, 2, -1, 0.15, 4, 7, darkMat);
box(villa, 5.55, 2, -1, 0.15, 4, 7, darkMat);

box(villa, -3.85, 2, 2.55, 3.3, 4, 0.25, whiteMat);
box(villa, 3.85, 2, 2.55, 3.3, 4, 0.25, whiteMat);
box(villa, 0, 3.55, 2.55, 4.4, 0.9, 0.25, whiteMat);

box(villa, 0, 4.15, -1, 11.8, 0.3, 7.8, darkMat);
box(villa, 0, 1.45, 2.72, 1.7, 2.9, 0.13, woodMat);

const handle = new THREE.Mesh(
  new THREE.SphereGeometry(0.07, 12, 10),
  mat(0xe7bd65, { metalness: 0.85 })
);
handle.position.set(0.62, 1.45, 2.82);
villa.add(handle);

for (const x of [-4, -2.4, 2.4, 4]) {
  box(villa, x, 2.4, 2.72, 1.1, 1.65, 0.08, glassMat, false);
}

// VILLA INTERIOR
const floorMat = mat(0xb3a48c);
const wallMat = mat(0xe9e5db);

box(houseInterior, 0, 0, 0, 10.2, 0.2, 6.2, floorMat);
box(houseInterior, 0, 2, -3.1, 10.2, 4, 0.16, wallMat);
box(houseInterior, -5.1, 2, 0, 0.16, 4, 6.2, wallMat);
box(houseInterior, 5.1, 2, 0, 0.16, 4, 6.2, wallMat);

// Sofa
const sofaMat = mat(0x697b72);
box(houseInterior, -2, 0.55, -1, 3.2, 0.65, 1, sofaMat);
box(houseInterior, -2, 1.05, -1.4, 3.2, 0.55, 0.2, sofaMat);

const pillowMat = mat(0xb7c4ae);
for (const x of [-3, -2, -1]) {
  box(houseInterior, x, 0.95, -0.8, 0.7, 0.3, 0.65, pillowMat);
}

// Table
const tableMat = mat(0x60432e);
box(houseInterior, 1.4, 0.8, -0.8, 2, 0.15, 1.2, tableMat);

for (const x of [0.65, 2.15]) {
  for (const z of [-1.2, -0.4]) {
    box(houseInterior, x, 0.4, z, 0.12, 0.8, 0.12, tableMat);
  }
}

// Bed
const bedMat = mat(0x405c79);
box(houseInterior, 2.9, 0.4, 1.8, 2, 0.45, 2.2, bedMat);
box(houseInterior, 2.9, 0.67, 0.9, 2, 0.12, 0.4, whiteMat);

const houseLight = new THREE.PointLight(0xffe0a6, 2.5, 15);
houseLight.position.set(0, 3.3, 0);
houseInterior.add(houseLight);

// SKYSCRAPER
const towerX = 18;
const towerZ = -16;
const towerHeight = 28;
const towerWidth = 9;
const towerDepth = 8;

skyscraper.position.set(towerX, 0, towerZ);

box(
  skyscraper, 0, towerHeight / 2, 0,
  towerWidth, towerHeight, towerDepth,
  glassMat
);

const towerFrame = mat(0x263d4b, {
  metalness: 0.9,
  roughness: 0.25
});

for (let x = -4.5; x <= 4.5; x += 1.5) {
  box(
    skyscraper, x, towerHeight / 2, 4.05,
    0.08, towerHeight, 0.12, towerFrame
  );
}

for (let y = 2; y < towerHeight; y += 2.2) {
  box(
    skyscraper, 0, y, 4.08,
    towerWidth, 0.07, 0.12, towerFrame
  );
}

const towerWindowMaterials = [];

for (let floor = 0; floor < 12; floor++) {
  for (let col = 0; col < 5; col++) {
    const windowMaterial = new THREE.MeshStandardMaterial({
      color: 0x9ecde1,
      emissive: 0x1a3b51,
      emissiveIntensity: 0.2,
      metalness: 0.5,
      roughness: 0.18
    });

    const win = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 1.55, 0.045),
      windowMaterial
    );

    win.position.set(
      -3.6 + col * 1.5,
      1.3 + floor * 2.2,
      4.13
    );

    skyscraper.add(win);
    towerWindowMaterials.push(windowMaterial);
  }
}

for (let floor = 0; floor < 12; floor++) {
  for (let col = 0; col < 3; col++) {
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 1.5, 1.6),
      glassMat
    );

    win.position.set(
      4.56,
      1.3 + floor * 2.2,
      -2.5 + col * 2.5
    );

    skyscraper.add(win);
  }
}

box(
  skyscraper, 0, towerHeight + 0.15, 0,
  towerWidth + 0.3, 0.3, towerDepth + 0.3,
  towerFrame
);

cylinder(
  skyscraper, 0, towerHeight + 1, 0,
  0.07, 0.07, 1.7, towerFrame
);

box(skyscraper, 0, 0.25, 0, 9.5, 0.5, 8.5, darkMat);

// SKYSCRAPER INTERIOR
const officeFloorMat = mat(0x35414b, { roughness: 0.3 });
const officeWallMat = mat(0xc3cdd0);
const officeDeskMat = mat(0x303a40, { roughness: 0.3 });

box(
  skyscraperInterior,
  towerX, 0.1, towerZ,
  8.4, 0.2, 7.4,
  officeFloorMat
);

box(
  skyscraperInterior,
  towerX - 4.15, 2, towerZ,
  0.2, 4, 7.4,
  officeWallMat
);

box(
  skyscraperInterior,
  towerX + 4.15, 2, towerZ,
  0.2, 4, 7.4,
  officeWallMat
);

box(
  skyscraperInterior,
  towerX, 2, towerZ - 3.65,
  8.4, 4, 0.2,
  officeWallMat
);

box(
  skyscraperInterior,
  towerX, 2, towerZ + 3.65,
  8, 3.7, 0.06,
  glassMat,
  false
);

box(
  skyscraperInterior,
  towerX, 4, towerZ,
  8.4, 0.15, 7.4,
  officeWallMat
);

// Reception
box(
  skyscraperInterior,
  towerX, 0.75, towerZ - 2.1,
  2.6, 1, 0.8,
  officeDeskMat
);

// Office tables
for (const x of [towerX - 2.4, towerX + 2.4]) {
  box(
    skyscraperInterior,
    x, 0.8, towerZ - 0.2,
    1.4, 0.12, 1,
    officeDeskMat
  );

  for (const z of [towerZ - 0.6, towerZ + 0.2]) {
    box(
      skyscraperInterior,
      x, 0.4, z,
      0.1, 0.8, 0.1,
      officeDeskMat
    );
  }
}

// Ceiling lights
const panelMat = mat(0x8fb7c5, {
  emissive: 0x274b5b,
  emissiveIntensity: 0.5
});

for (const x of [towerX - 2, towerX, towerX + 2]) {
  box(
    skyscraperInterior,
    x, 3.88, towerZ - 1,
    1.3, 0.035, 0.5,
    panelMat,
    false
  );
}

const officeLight = new THREE.PointLight(0xffe5bd, 3, 18);
officeLight.position.set(towerX, 3.2, towerZ);
skyscraperInterior.add(officeLight);

// DAY AND NIGHT
function setDay() {
  scene.background.set(0xa7c3c8);
  scene.fog.color.set(0xa7c3c8);

  ambient.intensity = 2;
  sun.intensity = 3;
  sun.color.set(0xfff0d5);

  lampLights.forEach(light => light.intensity = 0);

  towerWindowMaterials.forEach(m => {
    m.emissive.set(0x1a3b51);
    m.emissiveIntensity = 0.2;
  });
}

function setNight() {
  scene.background.set(0x07101f);
  scene.fog.color.set(0x07101f);

  ambient.intensity = 0.35;
  sun.intensity = 0.4;
  sun.color.set(0x7897cf);

  lampLights.forEach(light => light.intensity = 3.5);

  towerWindowMaterials.forEach(m => {
    m.emissive.set(0xffc56b);
    m.emissiveIntensity = 1.5;
  });
}

document.getElementById("dayMode").addEventListener("click", setDay);
document.getElementById("nightMode").addEventListener("click", setNight);

// BUILDING ENTRY
let inside = false;
let activeBuilding = null;

let yaw = 0;
let pitch = 0;

const keys = {};
const playerPosition = new THREE.Vector3();
const moveSpeed = 0.13;

function enterBuilding(type) {
  inside = true;
  activeBuilding = type;

  if (type === "house") {
    houseInterior.visible = true;
    skyscraperInterior.visible = false;
    skyscraper.visible = true;

    playerPosition.set(0, 1.65, 1.5);
  } else {
    houseInterior.visible = false;
    skyscraperInterior.visible = true;

    // Скрываем наружный корпус, чтобы видеть интерьер
    skyscraper.visible = false;

    playerPosition.set(towerX, 1.65, towerZ + 2);
  }

  orbit.enabled = false;
  yaw = 0;
  pitch = 0;

  camera.position.copy(playerPosition);

  document.getElementById("enterHouse").hidden = true;
  document.getElementById("enterSkyscraper").hidden = true;
  document.getElementById("exitBuilding").hidden = false;
  document.getElementById("walkHelp").hidden = false;
  document.getElementById("mobilePad").hidden = false;

  document.getElementById("hint").textContent =
    "WASD — движение · Мышь — обзор";

  viewer.requestPointerLock?.();
}

function exitBuilding() {
  inside = false;
  activeBuilding = null;

  houseInterior.visible = false;
  skyscraperInterior.visible = false;
  skyscraper.visible = true;

  document.exitPointerLock?.();

  orbit.enabled = true;
  camera.position.set(0, 9, 24);
  orbit.target.set(0, 2, 0);
  orbit.update();

  document.getElementById("enterHouse").hidden = false;
  document.getElementById("enterSkyscraper").hidden = false;
  document.getElementById("exitBuilding").hidden = true;
  document.getElementById("walkHelp").hidden = true;
  document.getElementById("mobilePad").hidden = true;

  document.getElementById("hint").textContent =
    "Мышь — вращение · Колёсико — приближение";
}

document.getElementById("enterHouse").addEventListener("click", () => {
  enterBuilding("house");
});

document.getElementById("enterSkyscraper").addEventListener("click", () => {
  enterBuilding("skyscraper");
});

document.getElementById("exitBuilding").addEventListener("click", exitBuilding);

// KEYBOARD
document.addEventListener("keydown", event => {
  keys[event.key.toLowerCase()] = true;
});

document.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
  Object.keys(keys).forEach(key => keys[key] = false);
});

// MOUSE LOOK
document.addEventListener("mousemove", event => {
  if (!inside || document.pointerLockElement !== viewer) return;

  yaw += event.movementX * 0.002;
  pitch -= event.movementY * 0.002;

  pitch = THREE.MathUtils.clamp(pitch, -1.2, 1.2);
});

// MOBILE CONTROLS
document.querySelectorAll("[data-move]").forEach(button => {
  const key = button.dataset.move;

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    keys[key] = true;
  });

  for (const name of ["pointerup", "pointerleave", "pointercancel"]) {
    button.addEventListener(name, () => {
      keys[key] = false;
    });
  }
});

let touchX = null;
let touchY = null;

viewer.addEventListener("touchstart", event => {
  if (!inside || event.target.closest("button")) return;

  touchX = event.touches[0].clientX;
  touchY = event.touches[0].clientY;
}, { passive: true });

viewer.addEventListener("touchmove", event => {
  if (!inside || touchX === null) return;

  const touch = event.touches[0];
  const dx = touch.clientX - touchX;
  const dy = touch.clientY - touchY;

  yaw += dx * 0.006;
  pitch -= dy * 0.006;

  pitch = THREE.MathUtils.clamp(pitch, -1.2, 1.2);

  touchX = touch.clientX;
  touchY = touch.clientY;
}, { passive: true });

viewer.addEventListener("touchend", () => {
  touchX = null;
  touchY = null;
});

// WALKING
function updateWalk() {
  if (!inside) return;

  const forward = new THREE.Vector3(
    -Math.sin(yaw), 0, -Math.cos(yaw)
  );

  const right = new THREE.Vector3(
    Math.cos(yaw), 0, -Math.sin(yaw)
  );

  if (keys["w"] || keys["arrowup"]) {
    playerPosition.addScaledVector(forward, moveSpeed);
  }

  if (keys["s"] || keys["arrowdown"]) {
    playerPosition.addScaledVector(forward, -moveSpeed);
  }

  if (keys["a"] || keys["arrowleft"]) {
    playerPosition.addScaledVector(right, -moveSpeed);
  }

  if (keys["d"] || keys["arrowright"]) {
    playerPosition.addScaledVector(right, moveSpeed);
  }

  if (activeBuilding === "house") {
    playerPosition.x = THREE.MathUtils.clamp(
      playerPosition.x, -4.65, 4.65
    );

    playerPosition.z = THREE.MathUtils.clamp(
      playerPosition.z, -2.65, 2.65
    );
  }

  if (activeBuilding === "skyscraper") {
    playerPosition.x = THREE.MathUtils.clamp(
      playerPosition.x, towerX - 3.6, towerX + 3.6
    );

    playerPosition.z = THREE.MathUtils.clamp(
      playerPosition.z, towerZ - 3, towerZ + 3
    );
  }

  camera.position.copy(playerPosition);

  const direction = new THREE.Vector3(
    -Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    -Math.cos(yaw) * Math.cos(pitch)
  );

  camera.lookAt(camera.position.clone().add(direction));
}

// CAMERA BUTTONS
document.getElementById("resetCamera").addEventListener("click", () => {
  if (inside) return;

  camera.position.set(0, 9, 24);
  orbit.target.set(0, 2, 0);
  orbit.update();
});

document.getElementById("zoomIn").addEventListener("click", () => {
  if (inside) return;

  camera.position.multiplyScalar(0.9);
  orbit.update();
});

document.getElementById("zoomOut").addEventListener("click", () => {
  if (inside) return;

  camera.position.multiplyScalar(1.1);
  orbit.update();
});

// RESIZE
window.addEventListener("resize", () => {
  const width = viewer.clientWidth;
  const height = viewer.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
});

// ANIMATION
function animate() {
  requestAnimationFrame(animate);

  if (inside) {
    updateWalk();
  } else {
    orbit.update();
  }

  renderer.render(scene, camera);
}

animate();

setTimeout(() => {
  loading.classList.add("done");
}, 800);

console.log("MUSTAFO BUILD 3D loaded successfully");
