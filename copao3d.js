/* ==========================================================================
   Distribuidora Point Vip — Copão 700ml 3D Realista (Three.js PBR)
   Copo 700ml translúcido com relevo real, decalque oficial Point Vip,
   líquido dinâmico com ondas, 16+ cubos de gelo 3D, frutas 3D, canudo,
   gotículas de condensação, bolhas efervescentes e animações divertidas:
     - Arrastar 360° com inércia
     - Agitar Copão (shake + swirl + splash)
     - Chuva de Gelo 3D (cubos caindo com gravidade)
     - Brindar / Inclinar (brinde festivo com flash carmesim)
   ========================================================================== */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const DRINK_PRESETS = {
  jack: {
    key: 'jack',
    name: "Copão 700ml • Jack Daniel's + Energético",
    shortName: "Jack Daniel's",
    topColor: '#d97a1e',
    midColor: '#7a2c06',
    botColor: '#210902',
    emissive: '#331102',
    glow: '#ff481c',
    garnish: 'lime',
    strawAccent: '#181414',
    desc: 'Whisky Tennessee com energético trincando, espuma cremosa no topo e muito gelo 3D.'
  },
  redlabel: {
    key: 'redlabel',
    name: 'Copão 700ml • Red Label + Energético',
    shortName: 'Red Label',
    topColor: '#e87f1e',
    midColor: '#9e2a08',
    botColor: '#380903',
    emissive: '#421003',
    glow: '#ff361c',
    garnish: 'orange',
    strawAccent: '#d91c24',
    desc: 'Scotch vibrante em gradiente âmbar-rubi servido no copão de 700ml da Point Vip.'
  },
  tanqueray: {
    key: 'tanqueray',
    name: 'Copão 700ml • Gin Tanqueray + Tropical',
    shortName: 'Gin Tanqueray',
    topColor: '#a8ffd2',
    midColor: '#1eb86b',
    botColor: '#094a28',
    emissive: '#062915',
    glow: '#2ae082',
    garnish: 'lime',
    strawAccent: '#158f48',
    desc: 'Refrescância botânica esmeralda com fatia de limão 3D e bolhas cristalinas.'
  },
  campari: {
    key: 'campari',
    name: 'Copão 700ml • Campari + Laranja',
    shortName: 'Campari',
    topColor: '#ff383e',
    midColor: '#b80b15',
    botColor: '#450307',
    emissive: '#470408',
    glow: '#ff1f29',
    garnish: 'orange',
    strawAccent: '#e01b22',
    desc: 'Rubi intenso inconfundível com rodela de laranja fresca e gelo saborizado.'
  },
  morango: {
    key: 'morango',
    name: 'Copão 700ml • Especial de Morango',
    shortName: 'Morango',
    topColor: '#ff4f78',
    midColor: '#d1113b',
    botColor: '#590416',
    emissive: '#4a0615',
    glow: '#ff2b5a',
    garnish: 'strawberry',
    strawAccent: '#ff2b55',
    desc: 'Combinação queridinha de Ibiporã: morango vibrante, gelo de coco e visual irresistível.'
  }
};

const ICE_PRESETS = {
  coco: {
    key: 'coco',
    name: 'Gelo de Coco',
    color: 0xfff8f0,
    emissive: 0x261d17,
    opacity: 0.86,
    roughness: 0.22
  },
  melancia: {
    key: 'melancia',
    name: 'Gelo de Melancia',
    color: 0xff8098,
    emissive: 0x3b0711,
    opacity: 0.78,
    roughness: 0.14
  },
  maracuja: {
    key: 'maracuja',
    name: 'Gelo de Maracujá',
    color: 0xffd27a,
    emissive: 0x331c04,
    opacity: 0.78,
    roughness: 0.15
  },
  cristal: {
    key: 'cristal',
    name: 'Gelo Cristal',
    color: 0xebf6ff,
    emissive: 0x101c28,
    opacity: 0.64,
    roughness: 0.07
  }
};

// Outer radius profile of a realistic tall 700ml Brazilian party cup (height 3.15 units, centered at y=0)
function cupRadiusAtY(y) {
  // y from -1.55 (bottom) to +1.60 (top rim)
  const t = THREE.MathUtils.clamp((y + 1.55) / 3.15, 0, 1);
  // Realistic taper: base radius ~0.62 -> top radius ~0.98
  let r = THREE.MathUtils.lerp(0.62, 0.98, Math.pow(t, 0.92));
  // Subtle ergonomic grip ribs between t=0.14 and t=0.44
  if (t > 0.14 && t < 0.44) {
    const ribPhase = ((t - 0.14) / 0.30) * Math.PI * 8;
    r += Math.sin(ribPhase) * 0.016;
  }
  return r;
}

function build700mlCupGeometry() {
  const pts = [];
  // Flat heavy bottom underside
  pts.push(new THREE.Vector2(0.0, -1.55));
  pts.push(new THREE.Vector2(0.56, -1.55));
  pts.push(new THREE.Vector2(0.62, -1.50));

  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = THREE.MathUtils.lerp(-1.50, 1.54, t);
    pts.push(new THREE.Vector2(cupRadiusAtY(y), y));
  }

  // Flared rolled 700ml lip
  pts.push(new THREE.Vector2(1.03, 1.57));
  pts.push(new THREE.Vector2(1.045, 1.61));
  pts.push(new THREE.Vector2(1.01, 1.64));
  pts.push(new THREE.Vector2(0.955, 1.61));
  pts.push(new THREE.Vector2(0.945, 1.52));

  return new THREE.LatheGeometry(pts, 72);
}

function buildLiquidGeometry(topY = 1.24) {
  const pts = [];
  pts.push(new THREE.Vector2(0.0, -1.44));
  pts.push(new THREE.Vector2(0.57, -1.44));
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = THREE.MathUtils.lerp(-1.44, topY, t);
    pts.push(new THREE.Vector2(cupRadiusAtY(y) - 0.036, y));
  }
  return new THREE.LatheGeometry(pts, 64);
}

function createLiquidGradientTexture(preset) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, preset.topColor);
  g.addColorStop(0.28, preset.topColor);
  g.addColorStop(0.62, preset.midColor);
  g.addColorStop(1.0, preset.botColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 512);

  // Subtle translucent foam band right at meniscus
  const foam = ctx.createLinearGradient(0, 0, 0, 48);
  foam.addColorStop(0, 'rgba(255,255,255,0.42)');
  foam.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = foam;
  ctx.fillRect(0, 0, 64, 48);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedIceGeo(size = 0.34) {
  const geo = new THREE.BoxGeometry(size, size * 0.92, size * 0.96, 3, 3, 3);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const hx = size * 0.5;
  const hy = size * 0.46;
  const hz = size * 0.48;
  const rad = size * 0.17;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const cl = new THREE.Vector3(
      THREE.MathUtils.clamp(v.x, -hx + rad, hx - rad),
      THREE.MathUtils.clamp(v.y, -hy + rad, hy - rad),
      THREE.MathUtils.clamp(v.z, -hz + rad, hz - rad)
    );
    const d = v.clone().sub(cl);
    if (d.lengthSq() > 0.00001) {
      d.normalize().multiplyScalar(rad);
      v.copy(cl).add(d);
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createStrawTexture(accentHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#faf7f5';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = accentHex || '#e01b22';
  ctx.lineWidth = 34;
  for (let i = -256; i < 512; i += 68) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCitrusSliceMesh(kind) {
  const group = new THREE.Group();
  const isOrange = kind === 'orange';
  const rindColor = isOrange ? '#ff7a14' : '#2fb344';
  const pulpColor = isOrange ? '#ff9d2e' : '#8ef054';

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.translate(128, 128);
  ctx.fillStyle = rindColor;
  ctx.beginPath();
  ctx.arc(0, 0, 124, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff9ec';
  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pulpColor;
  ctx.beginPath();
  ctx.arc(0, 0, 98, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff8ea';
  ctx.lineWidth = 7;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 100, Math.sin(a) * 100);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff8ea';
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();

  const faceTex = new THREE.CanvasTexture(c);
  faceTex.colorSpace = THREE.SRGBColorSpace;

  const sideMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(rindColor),
    roughness: 0.42
  });
  const faceMat = new THREE.MeshPhysicalMaterial({
    map: faceTex,
    roughness: 0.18,
    clearcoat: 0.85
  });

  const cyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.085, 36),
    [sideMat, faceMat, faceMat]
  );
  cyl.rotation.x = Math.PI * 0.42;
  cyl.rotation.z = -0.35;
  group.add(cyl);
  return group;
}

function createStrawberryMesh() {
  const group = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, -0.34),
    new THREE.Vector2(0.11, -0.26),
    new THREE.Vector2(0.22, -0.10),
    new THREE.Vector2(0.27, 0.09),
    new THREE.Vector2(0.22, 0.24),
    new THREE.Vector2(0.11, 0.29),
    new THREE.Vector2(0.0, 0.30)
  ];
  const berryGeo = new THREE.LatheGeometry(pts, 28);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#ff4057');
  g.addColorStop(0.55, '#d10d24');
  g.addColorStop(1, '#8c0514');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#ffd978';
  for (let y = 20; y < 236; y += 26) {
    for (let x = (y % 52 === 0 ? 12 : 24); x < 248; x += 24) {
      ctx.beginPath();
      ctx.ellipse(x, y, 2.3, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const berryTex = new THREE.CanvasTexture(c);
  berryTex.colorSpace = THREE.SRGBColorSpace;

  const berry = new THREE.Mesh(
    berryGeo,
    new THREE.MeshPhysicalMaterial({
      map: berryTex,
      roughness: 0.24,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14
    })
  );
  group.add(berry);

  // Leafy calyx crown
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x228b22,
    roughness: 0.45,
    side: THREE.DoubleSide
  });
  for (let i = 0; i < 6; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 5), leafMat);
    const a = (i / 6) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.11, 0.29, Math.sin(a) * 0.11);
    leaf.rotation.z = -Math.PI * 0.42;
    leaf.rotation.y = -a;
    group.add(leaf);
  }
  return group;
}

function initCopao3D() {
  const container = document.getElementById('copao-3d-stage');
  const canvas = document.getElementById('copao-3d-canvas');
  if (!container || !canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    console.warn('WebGL indisponível para o Copão 700ml 3D:', err);
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  camera.position.set(0, 0.72, 7.25);
  camera.lookAt(0, 0.20, 0);

  // Studio lights
  scene.add(new THREE.HemisphereLight(0xfff5f2, 0x220608, 1.0));
  const key = new THREE.DirectionalLight(0xfff9f4, 2.7);
  key.position.set(3.4, 4.6, 5.0);
  scene.add(key);

  const rimRed = new THREE.PointLight(0xff1e2a, 18, 12, 1.5);
  rimRed.position.set(-2.9, 1.1, -1.8);
  scene.add(rimRed);

  const rimIce = new THREE.PointLight(0xdaf0ff, 11, 12, 1.5);
  rimIce.position.set(3.2, 2.0, -1.6);
  scene.add(rimIce);

  const drinkGlowLight = new THREE.PointLight(0xff5126, 5.5, 6, 1.8);
  drinkGlowLight.position.set(0, -0.35, 1.3);
  scene.add(drinkGlowLight);

  // Root group for the entire 700ml Copão
  const copaoRoot = new THREE.Group();
  scene.add(copaoRoot);

  // Subtle glowing crimson floor ring under the copão
  const floorDisc = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 1.32, 64),
    new THREE.MeshBasicMaterial({
      color: 0xe01b22,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide
    })
  );
  floorDisc.rotation.x = -Math.PI / 2;
  floorDisc.position.y = -1.60;
  scene.add(floorDisc);

  // 1. Dynamic 3D Liquid Volume
  let currentDrink = DRINK_PRESETS.jack;
  let currentIce = ICE_PRESETS.coco;
  const liquidTopY = 1.24;

  const liquidMat = new THREE.MeshPhysicalMaterial({
    map: createLiquidGradientTexture(currentDrink),
    emissive: new THREE.Color(currentDrink.emissive),
    emissiveIntensity: 0.45,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.90
  });
  const liquidMesh = new THREE.Mesh(buildLiquidGeometry(liquidTopY), liquidMat);
  liquidMesh.renderOrder = 1;
  copaoRoot.add(liquidMesh);

  // 2. Animated 3D Meniscus Wave Surface
  const meniscusRadius = cupRadiusAtY(liquidTopY) - 0.036;
  const meniscusGeo = new THREE.CircleGeometry(meniscusRadius, 48, 0, Math.PI * 2);
  // Subdivide meniscus rings for live ripple waves
  const meniscusRingGeo = new THREE.RingGeometry(0.001, meniscusRadius, 48, 12);
  meniscusRingGeo.rotateX(-Math.PI / 2);
  const meniscusBasePos = meniscusRingGeo.attributes.position.array.slice();
  const meniscusMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(currentDrink.topColor),
    emissive: new THREE.Color(currentDrink.emissive),
    emissiveIntensity: 0.35,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide
  });
  const meniscusMesh = new THREE.Mesh(meniscusRingGeo, meniscusMat);
  meniscusMesh.position.y = liquidTopY;
  meniscusMesh.renderOrder = 2;
  copaoRoot.add(meniscusMesh);
  meniscusGeo.dispose();

  // 3. 16 Floating Sculpted 3D Ice Cubes inside the Copão
  const iceCubeGeo = createRoundedIceGeo(0.32);
  const iceCubeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(currentIce.color),
    emissive: new THREE.Color(currentIce.emissive),
    emissiveIntensity: 0.25,
    roughness: currentIce.roughness,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: currentIce.opacity,
    envMapIntensity: 1.65
  });

  const floatingCubes = [];
  for (let i = 0; i < 16; i++) {
    const mesh = new THREE.Mesh(iceCubeGeo, iceCubeMat);
    const layer = i < 8 ? 0 : 1; // Top floating layer + mid submerged layer
    const angle = (i % 8) * ((Math.PI * 2) / 8) + layer * 0.42;
    const rad = layer === 0 ? 0.22 + (i % 3) * 0.16 : 0.18 + (i % 3) * 0.14;
    const yBase = layer === 0 ? 1.06 + (i % 3) * 0.08 : 0.48 + (i % 4) * 0.12;
    const scale = 0.78 + ((i * 23) % 7) * 0.07;
    mesh.scale.setScalar(scale);
    mesh.position.set(Math.cos(angle) * rad, yBase, Math.sin(angle) * rad);
    mesh.rotation.set(i * 0.7, i * 1.1, i * 0.5);
    mesh.renderOrder = 3;
    copaoRoot.add(mesh);
    floatingCubes.push({
      mesh,
      angle,
      rad,
      yBase,
      phase: i * 0.9,
      spinX: 0.35 + (i % 4) * 0.12,
      spinY: 0.28 + (i % 3) * 0.14
    });
  }

  // Extra falling ice cubes pool ("Chuva de Gelo 3D")
  const fallingCubes = [];

  // 4. Dynamic 3D Fruit Garnishes
  const garnishGroup = new THREE.Group();
  garnishGroup.position.set(0.54, 1.38, 0.24);
  copaoRoot.add(garnishGroup);

  const limeGarnish = createCitrusSliceMesh('lime');
  const orangeGarnish = createCitrusSliceMesh('orange');
  const strawberryGarnish = createStrawberryMesh();
  strawberryGarnish.scale.setScalar(1.35);
  strawberryGarnish.rotation.z = -0.45;
  garnishGroup.add(limeGarnish, orangeGarnish, strawberryGarnish);

  function updateGarnishVisibility(kind) {
    limeGarnish.visible = kind === 'lime';
    orangeGarnish.visible = kind === 'orange';
    strawberryGarnish.visible = kind === 'strawberry';
  }
  updateGarnishVisibility(currentDrink.garnish);

  // 5. Diagonal 3D Striped Party Straw
  const strawGeo = new THREE.CylinderGeometry(0.056, 0.056, 3.65, 24);
  const strawMat = new THREE.MeshPhysicalMaterial({
    map: createStrawTexture(currentDrink.strawAccent),
    roughness: 0.24,
    clearcoat: 0.85
  });
  const strawMesh = new THREE.Mesh(strawGeo, strawMat);
  strawMesh.position.set(-0.26, 0.44, -0.06);
  strawMesh.rotation.z = 0.21;
  strawMesh.rotation.x = -0.06;
  strawMesh.renderOrder = 4;
  copaoRoot.add(strawMesh);

  // 6. Rising 3D Effervescent Carbonation Bubbles (InstancedMesh)
  const bubbleCount = 88;
  const bubbleGeo = new THREE.SphereGeometry(0.024, 10, 10);
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.05,
    metalness: 0.05,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.62
  });
  const bubbleInst = new THREE.InstancedMesh(bubbleGeo, bubbleMat, bubbleCount);
  bubbleInst.renderOrder = 3;
  copaoRoot.add(bubbleInst);

  const bubbleSeeds = [];
  for (let i = 0; i < bubbleCount; i++) {
    bubbleSeeds.push({
      angle: Math.random() * Math.PI * 2,
      radFactor: 0.18 + Math.random() * 0.72,
      y: -1.35 + Math.random() * 2.55,
      speed: 0.42 + Math.random() * 0.65,
      scale: 0.45 + Math.random() * 0.95,
      wobble: Math.random() * Math.PI * 2
    });
  }

  // 7. Translucent 700ml Crystal Acrylic Cup Shell
  const cupShellMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.055,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.27,
    depthWrite: false,
    envMapIntensity: 1.95,
    side: THREE.DoubleSide
  });
  const cupShell = new THREE.Mesh(build700mlCupGeometry(), cupShellMat);
  cupShell.renderOrder = 5;
  copaoRoot.add(cupShell);

  // 8. Official Point Vip Transparent Logo Curved Decal on Front of 700ml Cup!
  const decalGeo = new THREE.CylinderGeometry(
    cupRadiusAtY(0.56) + 0.012,
    cupRadiusAtY(-0.14) + 0.012,
    0.70,
    40,
    1,
    true,
    -0.88,
    1.76
  );
  const texLoader = new THREE.TextureLoader();
  texLoader.load('/assets/logo-point-vip.png', (logoTex) => {
    logoTex.colorSpace = THREE.SRGBColorSpace;
    logoTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const decalMat = new THREE.MeshPhysicalMaterial({
      map: logoTex,
      transparent: true,
      alphaTest: 0.06,
      roughness: 0.25,
      metalness: 0.08,
      clearcoat: 0.9,
      side: THREE.FrontSide,
      depthWrite: false
    });
    const decalMesh = new THREE.Mesh(decalGeo, decalMat);
    decalMesh.position.y = 0.22;
    decalMesh.renderOrder = 6;
    copaoRoot.add(decalMesh);
  });

  // 9. 140 Exterior Cold Condensation Water Droplets (InstancedMesh)
  const dropCount = 140;
  const dropGeo = new THREE.SphereGeometry(0.017, 8, 8);
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.04,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.56
  });
  const dropInst = new THREE.InstancedMesh(dropGeo, dropMat, dropCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < dropCount; i++) {
    const y = -1.25 + ((i * 73) % 250) / 100;
    const ang = (i * 2.39996) % (Math.PI * 2);
    const r = cupRadiusAtY(y) + 0.012;
    dummy.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
    const s = 0.55 + ((i * 19) % 10) * 0.11;
    dummy.scale.set(s, s * 1.35, s * 0.65);
    dummy.lookAt(Math.cos(ang) * (r + 1), y, Math.sin(ang) * (r + 1));
    dummy.updateMatrix();
    dropInst.setMatrixAt(i, dummy.matrix);
  }
  dropInst.instanceMatrix.needsUpdate = true;
  dropInst.renderOrder = 7;
  copaoRoot.add(dropInst);

  // Interactive animation & physics state
  const state = {
    visible: true,
    paused:
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    yaw: 0,
    targetYaw: 0,
    pitch: 0.08,
    targetPitch: 0.08,
    shakeEnergy: 0,
    cheersEnergy: 0,
    splashEnergy: 0,
    swirlSpin: 0,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    time: 0
  };

  function resize() {
    const rect = container.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(360, Math.round(rect.height));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  // Only render when on screen
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        state.visible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' }
    );
    io.observe(container);
  }

  // Pointer drag 360° orbit
  container.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    state.isDragging = true;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    container.classList.add('is-grabbing');
    try {
      container.setPointerCapture(e.pointerId);
    } catch (_) {}
  });

  container.addEventListener('pointermove', (e) => {
    if (!state.isDragging) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.targetYaw += dx * 0.015;
    state.targetPitch = THREE.MathUtils.clamp(state.targetPitch + dy * 0.008, -0.42, 0.58);
  });

  const endDrag = () => {
    state.isDragging = false;
    container.classList.remove('is-grabbing');
  };
  container.addEventListener('pointerup', endDrag);
  container.addEventListener('pointercancel', endDrag);

  window.addEventListener('resize', resize);
  resize();

  function setDrink(drinkKey) {
    const preset = DRINK_PRESETS[drinkKey];
    if (!preset) return currentDrink;
    currentDrink = preset;

    const oldMap = liquidMat.map;
    liquidMat.map = createLiquidGradientTexture(preset);
    liquidMat.emissive.set(preset.emissive);
    liquidMat.needsUpdate = true;
    if (oldMap) oldMap.dispose();

    meniscusMat.color.set(preset.topColor);
    meniscusMat.emissive.set(preset.emissive);
    drinkGlowLight.color.set(preset.glow);

    const oldStrawMap = strawMat.map;
    strawMat.map = createStrawTexture(preset.strawAccent);
    strawMat.needsUpdate = true;
    if (oldStrawMap) oldStrawMap.dispose();

    updateGarnishVisibility(preset.garnish);
    state.splashEnergy = Math.min(1.4, state.splashEnergy + 0.75);
    state.swirlSpin += 2.2;
    return preset;
  }

  function setIce(iceKey) {
    const preset = ICE_PRESETS[iceKey];
    if (!preset) return currentIce;
    currentIce = preset;
    iceCubeMat.color.setHex(preset.color);
    iceCubeMat.emissive.setHex(preset.emissive);
    iceCubeMat.opacity = preset.opacity;
    iceCubeMat.roughness = preset.roughness;
    iceCubeMat.needsUpdate = true;
    state.splashEnergy = Math.min(1.4, state.splashEnergy + 0.55);
    return preset;
  }

  function triggerShake() {
    state.shakeEnergy = 1.0;
    state.splashEnergy = 1.35;
    state.swirlSpin += 5.5;
  }

  function triggerCheers() {
    state.cheersEnergy = 1.0;
    state.splashEnergy = Math.max(state.splashEnergy, 0.85);
    state.targetYaw += Math.PI * 0.5;
  }

  function triggerIceDrop() {
    // Drop 5 sparkling 3D ice cubes from above into the cup
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(iceCubeGeo, iceCubeMat);
      m.scale.setScalar(0.75 + Math.random() * 0.25);
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 0.45;
      m.position.set(Math.cos(a) * r, 2.75 + i * 0.52, Math.sin(a) * r);
      m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      m.renderOrder = 3;
      copaoRoot.add(m);
      fallingCubes.push({
        mesh: m,
        vy: -0.4,
        splashed: false,
        life: 0,
        targetY: 1.04 + Math.random() * 0.16,
        spinX: (Math.random() - 0.5) * 6,
        spinY: (Math.random() - 0.5) * 6
      });
    }
    // Cap active falling cubes pool
    while (fallingCubes.length > 14) {
      const old = fallingCubes.shift();
      copaoRoot.remove(old.mesh);
    }
  }

  let lastTs = performance.now();
  function animate(ts) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (!state.visible) return;

    if (!state.paused) {
      state.time += dt;
    }

    const t = state.time;
    const ease = 1 - Math.exp(-dt * 8.0);
    state.yaw += (state.targetYaw - state.yaw) * ease;
    state.pitch += (state.targetPitch - state.pitch) * ease;

    // Decay playful energies
    state.shakeEnergy = Math.max(0, state.shakeEnergy - dt * 1.15);
    state.cheersEnergy = Math.max(0, state.cheersEnergy - dt * 0.85);
    state.splashEnergy = Math.max(0, state.splashEnergy - dt * 1.1);
    state.swirlSpin *= Math.exp(-dt * 2.4);

    // Shake + cheers choreography on copaoRoot
    const shakeX = Math.sin(t * 42) * 0.14 * state.shakeEnergy;
    const shakeY = Math.cos(t * 36) * 0.08 * state.shakeEnergy;
    const shakeZRot = Math.sin(t * 38) * 0.18 * state.shakeEnergy;

    const cheersCurve = Math.sin(state.cheersEnergy * Math.PI);
    const cheersTilt = cheersCurve * 0.34;
    const cheersLift = cheersCurve * 0.24;

    copaoRoot.position.set(
      shakeX,
      Math.sin(t * 1.45) * 0.055 + shakeY + cheersLift,
      0
    );
    copaoRoot.rotation.set(
      state.pitch + cheersCurve * 0.08,
      state.yaw + (state.paused ? 0 : Math.sin(t * 0.55) * 0.28),
      shakeZRot - cheersTilt
    );

    // Crimson rim flash during cheers!
    rimRed.intensity = 17 + cheersCurve * 22 + Math.sin(t * 1.8) * 2.5;
    floorDisc.scale.setScalar(1 + cheersCurve * 0.16 + Math.sin(t * 1.45) * 0.03);

    // Animate 3D meniscus surface waves
    const mAttr = meniscusRingGeo.attributes.position;
    const waveAmp = 0.016 + state.splashEnergy * 0.068;
    for (let i = 0; i < mAttr.count; i++) {
      const bx = meniscusBasePos[i * 3];
      const bz = meniscusBasePos[i * 3 + 2];
      const dist = Math.hypot(bx, bz);
      const ripple =
        Math.sin(dist * 9.5 - t * 6.5) * waveAmp * (0.4 + dist) +
        Math.cos(bx * 4.2 + t * 3.8) * waveAmp * 0.45;
      mAttr.setY(i, ripple);
    }
    mAttr.needsUpdate = true;
    meniscusRingGeo.computeVertexNormals();

    // Animate 16 floating 3D ice cubes + swirl
    floatingCubes.forEach((c) => {
      c.angle += dt * (0.22 + state.swirlSpin * 0.65);
      const bob = Math.sin(t * 2.1 + c.phase) * (0.032 + state.splashEnergy * 0.065);
      c.mesh.position.set(
        Math.cos(c.angle) * c.rad,
        c.yBase + bob,
        Math.sin(c.angle) * c.rad
      );
      c.mesh.rotation.x += dt * (c.spinX + state.swirlSpin * 0.9);
      c.mesh.rotation.y += dt * (c.spinY + state.swirlSpin * 0.7);
    });

    // Animate falling physics ice cubes ("Chuva de Gelo")
    for (let i = fallingCubes.length - 1; i >= 0; i--) {
      const fc = fallingCubes[i];
      fc.life += dt;
      if (!fc.splashed) {
        fc.vy -= 9.2 * dt;
        fc.mesh.position.y += fc.vy * dt;
        fc.mesh.rotation.x += fc.spinX * dt;
        fc.mesh.rotation.y += fc.spinY * dt;
        if (fc.mesh.position.y <= fc.targetY) {
          fc.mesh.position.y = fc.targetY;
          fc.vy = Math.abs(fc.vy) * 0.25;
          fc.splashed = true;
          state.splashEnergy = Math.min(1.5, state.splashEnergy + 0.55);
        }
      } else {
        // Bob & gradually settle/fade out after 6s
        fc.mesh.position.y = fc.targetY + Math.sin(t * 3.4 + i) * 0.04;
        fc.mesh.rotation.y += dt * 0.6;
        if (fc.life > 5.5) {
          const shrink = Math.max(0.001, 1 - (fc.life - 5.5) * 1.4);
          fc.mesh.scale.setScalar(shrink * 0.85);
          if (shrink <= 0.01) {
            copaoRoot.remove(fc.mesh);
            fallingCubes.splice(i, 1);
          }
        }
      }
    }

    // Animate rising 3D effervescent bubbles
    const bubbleSpeedMult = 1 + state.shakeEnergy * 2.6 + state.splashEnergy * 1.2;
    for (let i = 0; i < bubbleCount; i++) {
      const b = bubbleSeeds[i];
      if (!state.paused) {
        b.y += dt * b.speed * bubbleSpeedMult;
        if (b.y > liquidTopY - 0.03) {
          b.y = -1.38;
          b.angle = Math.random() * Math.PI * 2;
        }
      }
      const maxR = Math.max(0.1, cupRadiusAtY(b.y) - 0.09);
      const r = maxR * b.radFactor;
      const ang = b.angle + Math.sin(t * 2.2 + b.wobble) * 0.14 + state.swirlSpin * 0.06;
      dummy.position.set(Math.cos(ang) * r, b.y, Math.sin(ang) * r);
      dummy.scale.setScalar(b.scale * (0.8 + Math.sin(t * 5 + i) * 0.2));
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      bubbleInst.setMatrixAt(i, dummy.matrix);
    }
    bubbleInst.instanceMatrix.needsUpdate = true;

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);

  const api = {
    DRINKS: DRINK_PRESETS,
    ICES: ICE_PRESETS,
    setDrink,
    setIce,
    triggerShake,
    triggerIceDrop,
    triggerCheers,
    setPaused(p) {
      state.paused = Boolean(p);
    },
    resetView() {
      state.targetYaw = 0;
      state.targetPitch = 0.08;
    }
  };

  window.PointVipCopao3D = api;
  return api;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCopao3D);
} else {
  initCopao3D();
}
