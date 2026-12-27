/* ==========================================================================
   Distribuidora Point Vip — Motor 3D Real (Three.js PBR + Modelos SketchUp)
   Carrega modelos 3D reais (.glb do SketchUp 3D Warehouse):
     0: Jack Daniel's Old No. 7
     1: Johnnie Walker Red Label
     2: Gin Tanqueray London Dry
     3: Heineken 600ml
   Com coreografia no scroll, giro 360° por arraste, rolagem lateral e gelo 3D.
   ========================================================================== */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const BOTTLE_SPECS = [
  {
    id: 'jack',
    name: "Jack Daniel's Old No. 7",
    category: 'Tennessee Whiskey • 1L',
    url: '/assets/models/jack-daniels.glb',
    targetHeight: 2.38,
    frontYaw: 0,
    tag: 'Copão & Garrafa • Destaque Noturno',
    notes: [
      'Clássico Tennessee Whiskey envelhecido em carvalho, presença certa nos copões de 700ml da Point Vip.',
      'Combina perfeitamente com energético gelado, gelo de coco e a noite de Ibiporã.'
    ]
  },
  {
    id: 'redlabel',
    name: 'Johnnie Walker Red Label',
    category: 'Blended Scotch Whisky • 1L',
    url: '/assets/models/jd-red-label.glb',
    targetHeight: 2.48,
    frontYaw: 0,
    tag: 'Scotch Vibrante • Festas & Combos',
    notes: [
      'O blended scotch mais icônico do mundo, com notas defumadas e especiarias quentes.',
      'Um dos destilados favoritos na vitrine da Point Vip para encontros e comemorações.'
    ]
  },
  {
    id: 'tanqueray',
    name: 'Gin Tanqueray London Dry',
    category: 'London Dry Gin • 750ml',
    url: '/assets/models/tanqueray.glb',
    targetHeight: 2.40,
    frontYaw: 0,
    tag: 'Botânicos & Cítricos • Copão de Gin',
    notes: [
      'Garrafa verde esmeralda inconfundível com selo vermelho em relevo e zimbro aromático.',
      'Base perfeita para copões refrescantes com gelo de coco, energético tropical ou morango.'
    ]
  },
  {
    id: 'heineken',
    name: 'Heineken 600ml',
    category: 'Cerveja Puro Malte • Trincando',
    url: '/assets/models/heineken.glb',
    targetHeight: 2.42,
    frontYaw: 0,
    tag: 'Câmara Fria • Retirada Rápida',
    notes: [
      'Cerveja puro malte sempre estupidamente gelada, ao lado de Amstel 600ml, Corona e Coronita.',
      'Ideal para retirada rápida no balcão nas duas unidades da Point Vip em Ibiporã.'
    ]
  }
];

function enhanceLabelMaterial(mat, maxAnisotropy) {
  if (!mat) return mat;
  if (mat.map) {
    mat.map.colorSpace = THREE.SRGBColorSpace;
    mat.map.anisotropy = maxAnisotropy;
    mat.map.needsUpdate = true;
  }
  // SketchUp exports default metalness=0.5 which darkens photographic labels; lower to crisp print finish
  mat.metalness = 0.05;
  mat.roughness = 0.34;
  mat.color = new THREE.Color(0xffffff);
  mat.side = THREE.DoubleSide;
  mat.envMapIntensity = 0.75;
  if (mat.alphaTest > 0 || mat.transparent) {
    mat.alphaTest = 0.04;
  }
  mat.needsUpdate = true;
  return mat;
}

function normalizeModelRoot(root, targetHeight, frontYaw = 0) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const wrapper = new THREE.Group();
  const inner = new THREE.Group();
  inner.add(root);

  const maxDim = Math.max(size.y, 0.0001);
  const scale = targetHeight / maxDim;

  root.position.sub(center);
  inner.scale.setScalar(scale);
  inner.rotation.y = frontYaw;
  wrapper.add(inner);
  return wrapper;
}

function processJackDaniels(gltf, maxAnisotropy) {
  const scene = gltf.scene;
  const toRemove = [];

  scene.traverse((obj) => {
    if (!obj.isMesh) return;
    const matName = obj.material?.name || '';
    // Strip the flat 800x522 background poster exported inside this SketchUp file
    if (matName === 'Material-4751') {
      toRemove.push(obj);
      return;
    }
    if (matName === 'jack daniels') {
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xc86b12),
        emissive: new THREE.Color(0x3a1400),
        emissiveIntensity: 0.36,
        roughness: 0.09,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        transparent: true,
        opacity: 0.90,
        envMapIntensity: 1.45,
        side: THREE.DoubleSide
      });
    } else if (matName === 'plastic seal') {
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0x161414),
        roughness: 0.24,
        metalness: 0.22,
        clearcoat: 0.72,
        clearcoatRoughness: 0.16,
        envMapIntensity: 1.15
      });
    } else if (matName === 'black text') {
      obj.material = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x111010),
        roughness: 0.45,
        metalness: 0.08,
        side: THREE.DoubleSide
      });
    } else if (obj.material?.map) {
      enhanceLabelMaterial(obj.material, maxAnisotropy);
      obj.renderOrder = 2;
    }
  });

  toRemove.forEach((m) => m.parent?.remove(m));
  return normalizeModelRoot(scene, BOTTLE_SPECS[0].targetHeight, BOTTLE_SPECS[0].frontYaw);
}

function processRedLabel(gltf, maxAnisotropy) {
  const scene = gltf.scene;
  // Isolate ONLY the Johnnie Walker Red Label bottle subtree (exclude Jack+Daniels sibling)
  let redSubtree = null;
  const topRoot = scene.children[0] || scene;
  for (const child of topRoot.children) {
    let hasJW = false;
    child.traverse((n) => {
      if (n.isMesh && /johnnie-walker/i.test(n.material?.name || '')) {
        hasJW = true;
      }
    });
    if (hasJW) {
      redSubtree = child;
      break;
    }
  }

  if (redSubtree) {
    // Keep parent transforms above redSubtree by hiding siblings instead of breaking transforms
    for (const child of topRoot.children) {
      if (child !== redSubtree) {
        child.visible = false;
      }
    }
    // Remove invisible siblings cleanly so Box3 only measures Red Label
    [...topRoot.children].forEach((child) => {
      if (child !== redSubtree) topRoot.remove(child);
    });
  }

  scene.traverse((obj) => {
    if (!obj.isMesh) return;
    const matName = obj.material?.name || '';
    if (/johnnie-walker/i.test(matName)) {
      enhanceLabelMaterial(obj.material, maxAnisotropy);
      obj.material.metalness = 0.08;
      obj.material.roughness = 0.30;
      obj.renderOrder = 3;
    } else if (matName === '[Color K05]1') {
      // Actual inner Scotch liquid volume — rich deep Scottish amber
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xb84c08),
        emissive: new THREE.Color(0x300e00),
        emissiveIntensity: 0.26,
        roughness: 0.10,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        transparent: true,
        opacity: 0.92,
        envMapIntensity: 1.35,
        side: THREE.DoubleSide
      });
      obj.renderOrder = 1;
    } else if (matName === '[Color A05]') {
      // Outer & inner beveled square clear crystal glass
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xfff1dc),
        roughness: 0.05,
        metalness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        envMapIntensity: 1.75,
        side: THREE.FrontSide
      });
      obj.renderOrder = 2;
    }
  });

  return normalizeModelRoot(scene, BOTTLE_SPECS[1].targetHeight, BOTTLE_SPECS[1].frontYaw);
}

function processTanqueray(gltf, maxAnisotropy) {
  const scene = gltf.scene;
  const toRemove = [];

  scene.traverse((obj) => {
    if (!obj.isMesh) return;
    const matName = obj.material?.name || '';
    // Hide duplicate untextured backface Geom3D_ shells that overlap textured cap/label
    if (obj.name === 'Geom3D_' && !obj.material?.map && (!matName || matName === '')) {
      toRemove.push(obj);
      return;
    }
    if (matName === 'Tanqueray Imported_Material_1') {
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0x086926),
        emissive: new THREE.Color(0x021c08),
        emissiveIntensity: 0.24,
        roughness: 0.07,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        transparent: true,
        opacity: 0.87,
        envMapIntensity: 1.65,
        side: THREE.DoubleSide
      });
    } else if (matName === '材料23512') {
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xf2efe9),
        roughness: 0.22,
        metalness: 0.34,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.3
      });
    } else if (obj.material?.map) {
      enhanceLabelMaterial(obj.material, maxAnisotropy);
      obj.material.roughness = 0.30;
      obj.renderOrder = 2;
    }
  });

  toRemove.forEach((m) => m.parent?.remove(m));
  return normalizeModelRoot(scene, BOTTLE_SPECS[2].targetHeight, BOTTLE_SPECS[2].frontYaw);
}

function processHeineken(gltf, maxAnisotropy) {
  const scene = gltf.scene;
  // Isolate the 600ml Heineken bottle (subtree containing material '*2')
  let targetParent = null;
  let bottle600 = null;
  scene.traverse((obj) => {
    if (obj.name === 'Assembly-11') {
      targetParent = obj;
    }
  });

  if (targetParent) {
    for (const child of targetParent.children) {
      let has600 = false;
      child.traverse((n) => {
        if (n.isMesh && n.material?.name === '*2') has600 = true;
      });
      if (has600) {
        bottle600 = child;
        break;
      }
    }
    if (bottle600) {
      [...targetParent.children].forEach((c) => {
        if (c !== bottle600) targetParent.remove(c);
      });
    }
  }

  scene.traverse((obj) => {
    if (!obj.isMesh) return;
    const matName = obj.material?.name || '';
    if (matName === '[Color G08]') {
      obj.material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0x0c7a26),
        emissive: new THREE.Color(0x032609),
        emissiveIntensity: 0.28,
        roughness: 0.14,
        metalness: 0.25,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.5
      });
    } else if (obj.material?.map) {
      enhanceLabelMaterial(obj.material, maxAnisotropy);
      obj.material.roughness = 0.20;
      obj.material.metalness = 0.08;
      obj.material.envMapIntensity = 1.15;
      obj.renderOrder = 2;
    }
  });

  return normalizeModelRoot(scene, BOTTLE_SPECS[3].targetHeight, BOTTLE_SPECS[3].frontYaw);
}

function createRoundedIceGeometry(size = 0.22) {
  const geo = new THREE.BoxGeometry(size, size, size, 3, 3, 3);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const half = size * 0.5;
  const radius = size * 0.16;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const clamped = new THREE.Vector3(
      THREE.MathUtils.clamp(v.x, -half + radius, half - radius),
      THREE.MathUtils.clamp(v.y, -half + radius, half - radius),
      THREE.MathUtils.clamp(v.z, -half + radius, half - radius)
    );
    const delta = v.clone().sub(clamped);
    if (delta.lengthSq() > 0.00001) {
      delta.normalize().multiplyScalar(radius);
      v.copy(clamped).add(delta);
    }
    // Slight organic crystal warp
    v.x *= 1 + Math.sin(v.y * 19 + v.z * 11) * 0.04;
    v.z *= 1 + Math.cos(v.x * 17 - v.y * 13) * 0.04;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function initBottleEngine() {
  const canvas = document.getElementById('webgl-stage');
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    console.warn('WebGL indisponível para a cena das garrafas 3D:', err);
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();

  // Studio environment reflections for crisp glass speculars
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(
    36,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.1,
    60
  );
  camera.position.set(0, 0.08, 6.2);

  // Dramatic dark-bar + crimson-rim studio lighting
  const hemi = new THREE.HemisphereLight(0xfff6f2, 0x26080a, 1.05);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff7ee, 2.7);
  keyLight.position.set(3.2, 4.4, 5.2);
  scene.add(keyLight);

  const frontFill = new THREE.DirectionalLight(0xffffff, 1.15);
  frontFill.position.set(-1.5, 1.2, 5.8);
  scene.add(frontFill);

  const crimsonRim = new THREE.PointLight(0xff1e2a, 16, 14, 1.6);
  crimsonRim.position.set(-3.4, 1.6, -2.2);
  scene.add(crimsonRim);

  const silverRim = new THREE.PointLight(0xe4ecff, 10, 14, 1.6);
  silverRim.position.set(3.8, 2.4, -2.4);
  scene.add(silverRim);

  const underGlow = new THREE.PointLight(0xe01b22, 6, 9, 1.8);
  underGlow.position.set(0.6, -2.4, 2.2);
  scene.add(underGlow);

  // Orbiting crystal ice cubes
  const iceGroup = new THREE.Group();
  scene.add(iceGroup);
  const iceGeo = createRoundedIceGeometry(0.22);
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xf7fbff),
    emissive: new THREE.Color(0x0b1624),
    emissiveIntensity: 0.12,
    roughness: 0.04,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    envMapIntensity: 2.35
  });

  const iceSeeds = [];
  const iceMeshes = [];
  for (let i = 0; i < 20; i++) {
    const m = new THREE.Mesh(iceGeo, iceMat);
    const scale = 0.52 + ((i * 37) % 10) * 0.07;
    m.scale.setScalar(scale);
    iceGroup.add(m);
    iceMeshes.push(m);
    iceSeeds.push({
      radius: 0.85 + (i % 5) * 0.24,
      angle: i * 1.48,
      yBase: ((i % 7) - 3) * 0.44,
      speed: 0.28 + (i % 4) * 0.11,
      rotSpeed: 0.55 + (i % 3) * 0.35,
      baseScale: scale,
      extra: i >= 10
    });
  }

  // Bottle containers (4 SketchUp models)
  const bottles = BOTTLE_SPECS.map((spec) => {
    const pivot = new THREE.Group();
    pivot.userData = { spec, loaded: false };
    scene.add(pivot);
    return pivot;
  });

  // Load real SketchUp .glb models asynchronously
  const loader = new GLTFLoader();
  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const processors = [processJackDaniels, processRedLabel, processTanqueray, processHeineken];

  let loadedCount = 0;
  BOTTLE_SPECS.forEach((spec, idx) => {
    loader.load(
      spec.url,
      (gltf) => {
        const cleaned = processors[idx](gltf, maxAnisotropy);
        bottles[idx].add(cleaned);
        bottles[idx].userData.loaded = true;
        loadedCount += 1;
        window.dispatchEvent(
          new CustomEvent('pointvip:models-progress', {
            detail: { loaded: loadedCount, total: BOTTLE_SPECS.length, id: spec.id }
          })
        );
      },
      undefined,
      (err) => {
        console.error(`Falha ao carregar modelo SketchUp ${spec.name}:`, err);
      }
    );
  });

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = {
    paused: prefersReduced,
    activeIndex: 0,
    orbitOffset: 0,
    targetOrbitOffset: 0,
    dragYaw: 0,
    targetDragYaw: 0,
    dragPitch: 0,
    targetDragPitch: 0,
    zoomLevel: 0,
    targetZoomLevel: 0,
    pourTilt: 0,
    targetPourTilt: 0,
    extraIce: false,
    scrollY: 0,
    stageRatio: 0,
    fadeOut: 1,
    mouseX: 0,
    mouseY: 0,
    time: 0,
    isDragging: false,
    lastPointerX: 0,
    lastPointerY: 0
  };

  function updateScrollMetrics() {
    const heroEl = document.getElementById('inicio');
    const stageEl = document.getElementById('adega-3d');
    const copoesEl = document.getElementById('copoes');
    const sy = window.scrollY || window.pageYOffset || 0;
    state.scrollY = sy;

    const heroH = heroEl ? heroEl.offsetHeight : window.innerHeight;
    const stageTop = stageEl ? stageEl.offsetTop : heroH;
    const copoesTop = copoesEl ? copoesEl.offsetTop : stageTop + window.innerHeight;

    state.stageRatio = smoothstep(heroH * 0.22, stageTop + 110, sy);
    // Clean fade-out right before the dedicated Copão 700ml 3D section enters viewport
    state.fadeOut = 1 - smoothstep(copoesTop - window.innerHeight * 0.72, copoesTop - 90, sy);
    canvas.style.opacity = String(Math.max(0, Math.min(1, state.fadeOut)).toFixed(3));
  }

  function resize() {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    updateScrollMetrics();
  }

  function emitActive(idx) {
    const normalized = ((idx % BOTTLE_SPECS.length) + BOTTLE_SPECS.length) % BOTTLE_SPECS.length;
    if (normalized !== state.activeIndex) {
      state.activeIndex = normalized;
      window.dispatchEvent(
        new CustomEvent('pointvip:bottle-change', {
          detail: { index: normalized, spec: BOTTLE_SPECS[normalized] }
        })
      );
    }
  }

  function selectBottle(index) {
    const count = BOTTLE_SPECS.length;
    const norm = ((index % count) + count) % count;
    const current = state.targetOrbitOffset;
    const currentIdx = ((Math.round(current) % count) + count) % count;
    let delta = norm - currentIdx;
    if (delta > count / 2) delta -= count;
    if (delta < -count / 2) delta += count;
    state.targetOrbitOffset = Math.round(current) + delta;
    state.targetDragYaw = 0;
    state.targetDragPitch = 0;
    emitActive(norm);
  }

  function stepBottle(delta) {
    state.targetOrbitOffset = Math.round(state.targetOrbitOffset) + delta;
    state.targetDragYaw = 0;
    emitActive(Math.round(state.targetOrbitOffset));
  }

  function bindInteractiveArea(el) {
    if (!el) return;

    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a, input, select, summary, dialog')) return;
      state.isDragging = true;
      state.lastPointerX = e.clientX;
      state.lastPointerY = e.clientY;
      el.classList.add('is-grabbing');
      if (el.setPointerCapture) {
        try {
          el.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    });

    el.addEventListener('pointermove', (e) => {
      if (!state.isDragging) return;
      const dx = e.clientX - state.lastPointerX;
      const dy = e.clientY - state.lastPointerY;
      state.lastPointerX = e.clientX;
      state.lastPointerY = e.clientY;

      if (state.stageRatio > 0.45 && Math.abs(dx) > Math.abs(dy) * 1.45 && e.shiftKey) {
        state.targetOrbitOffset -= dx * 0.008;
        emitActive(Math.round(state.targetOrbitOffset));
      } else {
        state.targetDragYaw += dx * 0.014;
        state.targetDragPitch = THREE.MathUtils.clamp(state.targetDragPitch + dy * 0.007, -0.58, 0.58);
      }
    });

    const endDrag = () => {
      state.isDragging = false;
      el.classList.remove('is-grabbing');
    };
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);

    el.addEventListener(
      'wheel',
      (e) => {
        if (state.stageRatio < 0.35) return;
        const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
        if (!horizontal) return;
        e.preventDefault();
        const delta = e.deltaX !== 0 ? e.deltaX : e.deltaY;
        state.targetOrbitOffset += delta * 0.0032;
        emitActive(Math.round(state.targetOrbitOffset));
      },
      { passive: false }
    );
  }

  window.addEventListener('mousemove', (e) => {
    state.mouseX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    state.mouseY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
  });

  window.addEventListener('scroll', updateScrollMetrics, { passive: true });
  window.addEventListener('resize', resize);

  bindInteractiveArea(document.getElementById('hero-3d-zone'));
  bindInteractiveArea(document.getElementById('stage-3d-viewport'));

  resize();

  let lastTs = performance.now();
  function animate(ts) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (state.fadeOut <= 0.01) return;

    if (!state.paused) {
      state.time += dt;
    }

    const ease = 1 - Math.exp(-dt * 8.5);
    state.orbitOffset += (state.targetOrbitOffset - state.orbitOffset) * ease;
    state.dragYaw += (state.targetDragYaw - state.dragYaw) * ease;
    state.dragPitch += (state.targetDragPitch - state.dragPitch) * ease;
    state.zoomLevel += (state.targetZoomLevel - state.zoomLevel) * ease;
    state.pourTilt += (state.targetPourTilt - state.pourTilt) * ease;

    const t = state.time;
    const stageMix = state.stageRatio;
    const isNarrow = window.innerWidth < 920;

    // Camera subtle breathing + wider framing in Adega 3D so full bottles sit above HUD
    const camZ = 6.25 + stageMix * 1.15 - state.zoomLevel * 1.65 + (isNarrow ? 1.15 : 0);
    camera.position.set(
      state.mouseX * 0.22 * (1 - stageMix * 0.4),
      0.06 - state.mouseY * 0.14,
      camZ
    );
    camera.lookAt(0, 0.02, 0);

    // Subtle animated crimson rim pulse
    crimsonRim.intensity = 15 + Math.sin(t * 1.6) * 2.5;

    const count = BOTTLE_SPECS.length;
    const heroShiftX = isNarrow ? 0.0 : 1.56;

    bottles.forEach((pivot, i) => {
      // Hero pose: Jack Daniel's (0) & Red Label (1) float prominently on right; Tanqueray & Heineken tucked back
      let heroX, heroY, heroZ, heroRotY, heroRotZ, heroScale;
      if (i === 0) {
        heroX = heroShiftX - (isNarrow ? 0.65 : 0.72);
        heroY = 0.08 + Math.sin(t * 1.18) * 0.11;
        heroZ = 0.58;
        heroRotY = 0.24 + Math.sin(t * 0.52) * 0.24 + state.dragYaw * 0.85;
        heroRotZ = -0.10 + Math.sin(t * 0.78) * 0.03 + state.scrollY * 0.00022;
        heroScale = isNarrow ? 0.84 : 1.02;
      } else if (i === 1) {
        heroX = heroShiftX + (isNarrow ? 0.68 : 0.76);
        heroY = -0.06 + Math.sin(t * 1.05 + 1.8) * 0.12;
        heroZ = 0.28;
        heroRotY = -0.26 + Math.cos(t * 0.46) * 0.24 + state.dragYaw * 0.85;
        heroRotZ = 0.09 + Math.cos(t * 0.74) * 0.03 - state.scrollY * 0.00022;
        heroScale = isNarrow ? 0.84 : 1.02;
      } else if (i === 2) {
        heroX = heroShiftX - 1.48;
        heroY = -0.35 + Math.sin(t * 0.9 + 3.1) * 0.08;
        heroZ = -2.35;
        heroRotY = 0.5 + t * 0.2;
        heroRotZ = -0.14;
        heroScale = 0.58;
      } else {
        heroX = heroShiftX + 1.56;
        heroY = -0.25 + Math.cos(t * 0.88 + 1.1) * 0.08;
        heroZ = -2.50;
        heroRotY = -0.45 - t * 0.2;
        heroRotZ = 0.13;
        heroScale = 0.58;
      }

      // Adega 3D orbital carousel pose — elevated cleanly ABOVE the bottom HUD cards
      const angle = ((i - state.orbitOffset) / count) * Math.PI * 2;
      const radiusX = isNarrow ? 1.55 : 2.35;
      const radiusZ = 1.55;
      const isFront = Math.cos(angle);
      const frontFocus = Math.max(0, isFront);

      const stageX = Math.sin(angle) * radiusX;
      const stageZ = Math.cos(angle) * radiusZ - 0.55;
      const stageY =
        (isNarrow ? 0.28 : 0.34) +
        Math.sin(t * 1.15 + i * 1.4) * 0.055 +
        (isFront > 0.65 ? 0.03 : -0.10);
      const stageScale = (isNarrow ? 0.66 : 0.70) + frontFocus * (isNarrow ? 0.18 : 0.24);

      const isActive = i === state.activeIndex;
      const stageRotY = isActive
        ? Math.sin(t * 0.48) * 0.30 + state.dragYaw
        : t * 0.36 + i * 0.9;
      const stageRotZ = isActive
        ? state.pourTilt * 0.48 + Math.sin(t * 0.8) * 0.025
        : Math.sin(t * 0.7 + i) * 0.04;

      // Blend Hero -> Adega 3D
      pivot.position.set(
        THREE.MathUtils.lerp(heroX, stageX, stageMix),
        THREE.MathUtils.lerp(heroY, stageY, stageMix),
        THREE.MathUtils.lerp(heroZ, stageZ, stageMix)
      );

      pivot.rotation.set(
        state.dragPitch * (0.45 + stageMix * 0.55) + (isActive ? state.pourTilt * 0.16 : 0),
        THREE.MathUtils.lerp(heroRotY, stageRotY, stageMix),
        THREE.MathUtils.lerp(heroRotZ, stageRotZ, stageMix)
      );

      const s = THREE.MathUtils.lerp(heroScale, stageScale, stageMix);
      pivot.scale.setScalar(s);
    });

    // Update orbiting 3D ice cubes — centered on right-side bottles in Hero so none crosses Hero copy
    const iceCenterX = THREE.MathUtils.lerp(heroShiftX + (isNarrow ? 0 : 0.25), 0, stageMix);
    const iceCenterY = THREE.MathUtils.lerp(0, 0.58, stageMix);
    iceMeshes.forEach((m, i) => {
      const seed = iceSeeds[i];
      const show = !seed.extra || state.extraIce;
      m.visible = show;
      if (!show) return;
      const ang = seed.angle + t * seed.speed + state.orbitOffset * 0.6;
      const rad = seed.radius * (state.extraIce ? 1.15 : 0.95) * (1 + stageMix * 0.35);
      m.position.set(
        iceCenterX + Math.cos(ang) * rad,
        iceCenterY + seed.yBase + Math.sin(t * 1.1 + i) * 0.22,
        Math.sin(ang) * 1.15 - 0.35
      );
      m.rotation.set(t * seed.rotSpeed + i, t * seed.rotSpeed * 0.78, i * 0.5);
    });

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);

  const api = {
    BOTTLES: BOTTLE_SPECS,
    selectBottle,
    stepBottle,
    setDragYaw(val) {
      state.targetDragYaw = Number(val) || 0;
    },
    togglePour() {
      state.targetPourTilt = state.targetPourTilt > 0.1 ? 0 : 1;
      return state.targetPourTilt > 0.1;
    },
    toggleZoom() {
      state.targetZoomLevel = state.targetZoomLevel > 0.1 ? 0 : 1;
      return state.targetZoomLevel > 0.1;
    },
    toggleExtraIce() {
      state.extraIce = !state.extraIce;
      return state.extraIce;
    },
    togglePause() {
      state.paused = !state.paused;
      return state.paused;
    },
    isPaused() {
      return state.paused;
    },
    resetView() {
      state.targetDragYaw = 0;
      state.targetDragPitch = 0;
      state.targetZoomLevel = 0;
      state.targetPourTilt = 0;
    }
  };

  window.PointVip3D = api;
  return api;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBottleEngine);
} else {
  initBottleEngine();
}
