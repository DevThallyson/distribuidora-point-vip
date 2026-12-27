/* ==========================================================================
   DISTRIBUIDORA POINT VIP — Real-Time 3D Floating Spirits Engine (WebGL)
   Zero-dependency procedural 3D bottles (Jack Daniel's, Red Label,
   Gin Tanqueray, Heineken) + Crystal Ice Cubes + Studio Softbox Glass Shader
   + Liquid Slosh Physics + Scroll Choreography & 360° Drag / Sideways Orbit
   ========================================================================== */

(() => {
  'use strict';

  const PI = Math.PI;
  const TAU = PI * 2;

  /* ------------------------------------------------------------------------
     Minimal Column-Major 4x4 & 3x3 Matrix Math
     ------------------------------------------------------------------------ */
  const Mat4 = {
    create() {
      const m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
    identity(out) {
      out.fill(0);
      out[0] = out[5] = out[10] = out[15] = 1;
      return out;
    },
    perspective(out, fovy, aspect, near, far) {
      const f = 1.0 / Math.tan(fovy / 2);
      const nf = 1 / (near - far);
      out.fill(0);
      out[0] = f / aspect;
      out[5] = f;
      out[10] = (far + near) * nf;
      out[11] = -1;
      out[14] = 2 * far * near * nf;
      return out;
    },
    multiply(out, a, b) {
      const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
      const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
      const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
      const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

      let b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
      out[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

      b0 = b[4]; b1 = b[5]; b2 = b[6]; b3 = b[7];
      out[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

      b0 = b[8]; b1 = b[9]; b2 = b[10]; b3 = b[11];
      out[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

      b0 = b[12]; b1 = b[13]; b2 = b[14]; b3 = b[15];
      out[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      return out;
    },
    translate(out, x, y, z) {
      out[12] = out[0] * x + out[4] * y + out[8] * z + out[12];
      out[13] = out[1] * x + out[5] * y + out[9] * z + out[13];
      out[14] = out[2] * x + out[6] * y + out[10] * z + out[14];
      out[15] = out[3] * x + out[7] * y + out[11] * z + out[15];
      return out;
    },
    scale(out, sx, sy, sz) {
      out[0] *= sx; out[1] *= sx; out[2] *= sx; out[3] *= sx;
      out[4] *= sy; out[5] *= sy; out[6] *= sy; out[7] *= sy;
      out[8] *= sz; out[9] *= sz; out[10] *= sz; out[11] *= sz;
      return out;
    },
    rotateX(out, rad) {
      const s = Math.sin(rad), c = Math.cos(rad);
      const a10 = out[4], a11 = out[5], a12 = out[6], a13 = out[7];
      const a20 = out[8], a21 = out[9], a22 = out[10], a23 = out[11];
      out[4] = a10 * c + a20 * s; out[5] = a11 * c + a21 * s;
      out[6] = a12 * c + a22 * s; out[7] = a13 * c + a23 * s;
      out[8] = a20 * c - a10 * s; out[9] = a21 * c - a11 * s;
      out[10] = a22 * c - a12 * s; out[11] = a23 * c - a13 * s;
      return out;
    },
    rotateY(out, rad) {
      const s = Math.sin(rad), c = Math.cos(rad);
      const a00 = out[0], a01 = out[1], a02 = out[2], a03 = out[3];
      const a20 = out[8], a21 = out[9], a22 = out[10], a23 = out[11];
      out[0] = a00 * c - a20 * s; out[1] = a01 * c - a21 * s;
      out[2] = a02 * c - a22 * s; out[3] = a03 * c - a23 * s;
      out[8] = a00 * s + a20 * c; out[9] = a01 * s + a21 * c;
      out[10] = a02 * s + a22 * c; out[11] = a03 * s + a23 * c;
      return out;
    },
    rotateZ(out, rad) {
      const s = Math.sin(rad), c = Math.cos(rad);
      const a00 = out[0], a01 = out[1], a02 = out[2], a03 = out[3];
      const a10 = out[4], a11 = out[5], a12 = out[6], a13 = out[7];
      out[0] = a00 * c + a10 * s; out[1] = a01 * c + a11 * s;
      out[2] = a02 * c + a12 * s; out[3] = a03 * c + a13 * s;
      out[4] = a10 * c - a00 * s; out[5] = a11 * c - a01 * s;
      out[6] = a12 * c - a02 * s; out[7] = a13 * c - a03 * s;
      return out;
    },
    normalMat3(out, m) {
      const a00 = m[0], a01 = m[1], a02 = m[2];
      const a10 = m[4], a11 = m[5], a12 = m[6];
      const a20 = m[8], a21 = m[9], a22 = m[10];
      const b01 = a22 * a11 - a12 * a21;
      const b11 = -a22 * a10 + a12 * a20;
      const b21 = a21 * a10 - a11 * a20;
      let det = a00 * b01 + a01 * b11 + a02 * b21;
      if (Math.abs(det) < 1e-6) det = 1;
      det = 1.0 / det;
      out[0] = b01 * det;
      out[1] = (-a22 * a01 + a02 * a21) * det;
      out[2] = (a12 * a01 - a02 * a11) * det;
      out[3] = b11 * det;
      out[4] = (a22 * a00 - a02 * a20) * det;
      out[5] = (-a12 * a00 + a02 * a10) * det;
      out[6] = b21 * det;
      out[7] = (-a21 * a00 + a01 * a20) * det;
      out[8] = (a11 * a00 - a01 * a10) * det;
      return out;
    }
  };

  /* ------------------------------------------------------------------------
     Procedural 3D Superellipse Bottle & Chamfered Ice Mesh Generators
     ------------------------------------------------------------------------ */
  function superellipsePoint(theta, rx, rz, p) {
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    const ac = Math.abs(c);
    const as = Math.abs(s);
    const denom = Math.pow(Math.pow(ac, p) + Math.pow(as, p), 1 / p);
    const r = denom > 1e-6 ? 1 / denom : 1;
    return [rx * r * c, rz * r * s];
  }

  function computeSmoothNormals(positions, indices) {
    const normals = new Float32Array(positions.length);
    for (let i = 0; i < indices.length; i += 3) {
      const i0 = indices[i] * 3;
      const i1 = indices[i + 1] * 3;
      const i2 = indices[i + 2] * 3;
      const ux = positions[i1] - positions[i0];
      const uy = positions[i1 + 1] - positions[i0 + 1];
      const uz = positions[i1 + 2] - positions[i0 + 2];
      const vx = positions[i2] - positions[i0];
      const vy = positions[i2 + 1] - positions[i0 + 1];
      const vz = positions[i2 + 2] - positions[i0 + 2];
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      normals[i0] += nx; normals[i0 + 1] += ny; normals[i0 + 2] += nz;
      normals[i1] += nx; normals[i1 + 1] += ny; normals[i1 + 2] += nz;
      normals[i2] += nx; normals[i2 + 1] += ny; normals[i2 + 2] += nz;
    }
    for (let i = 0; i < normals.length; i += 3) {
      const len = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
      normals[i] /= len;
      normals[i + 1] /= len;
      normals[i + 2] /= len;
    }
    return normals;
  }

  function buildLoftedMesh(profile, radialSegs = 56, capBottom = true, capTop = true) {
    const positions = [];
    const uvs = [];
    const indices = [];
    const rows = profile.length;
    const cols = radialSegs + 1;

    for (let r = 0; r < rows; r++) {
      const seg = profile[r];
      const v = r / (rows - 1);
      for (let c = 0; c <= radialSegs; c++) {
        const u = c / radialSegs;
        // Start theta so front (+Z) sits cleanly at u = 0.25 / centered
        const theta = u * TAU - PI * 0.5;
        const [x, z] = superellipsePoint(theta, seg.rx, seg.rz, seg.p);
        positions.push(x, seg.y, z);
        uvs.push(u, v);
      }
    }

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < radialSegs; c++) {
        const a = r * cols + c;
        const b = a + 1;
        const d = (r + 1) * cols + c;
        const e = d + 1;
        indices.push(a, d, b, b, d, e);
      }
    }

    if (capBottom) {
      const centerIdx = positions.length / 3;
      const bSeg = profile[0];
      positions.push(0, bSeg.y, 0);
      uvs.push(0.5, 0.5);
      for (let c = 0; c < radialSegs; c++) {
        indices.push(centerIdx, c, c + 1);
      }
    }

    if (capTop) {
      const centerIdx = positions.length / 3;
      const tSeg = profile[rows - 1];
      const ringStart = (rows - 1) * cols;
      positions.push(0, tSeg.y, 0);
      uvs.push(0.5, 0.5);
      for (let c = 0; c < radialSegs; c++) {
        indices.push(centerIdx, ringStart + c + 1, ringStart + c);
      }
    }

    const posArr = new Float32Array(positions);
    const idxArr = new Uint16Array(indices);
    const normArr = computeSmoothNormals(posArr, idxArr);
    // Seam normal unification along u=0 and u=1
    for (let r = 0; r < rows; r++) {
      const i0 = (r * cols) * 3;
      const i1 = (r * cols + radialSegs) * 3;
      const nx = (normArr[i0] + normArr[i1]) * 0.5;
      const ny = (normArr[i0 + 1] + normArr[i1 + 1]) * 0.5;
      const nz = (normArr[i0 + 2] + normArr[i1 + 2]) * 0.5;
      const len = Math.hypot(nx, ny, nz) || 1;
      normArr[i0] = normArr[i1] = nx / len;
      normArr[i0 + 1] = normArr[i1 + 1] = ny / len;
      normArr[i0 + 2] = normArr[i1 + 2] = nz / len;
    }

    return { positions: posArr, normals: normArr, uvs: new Float32Array(uvs), indices: idxArr };
  }

  /* Label mesh hugging front face (supports wraparound or 24-degree slanted Red Label!) */
  function buildLabelPatch({
    rx, rz, p, yMin, yMax, arcHalf = 0.52, slantDeg = 0, flatFront = false, offset = 0.012
  }) {
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];
    const segX = 24;
    const segY = 12;

    if (flatFront) {
      // Flat slightly beveled card hugging front face (+Z), tilted by slantDeg (ideal for Red Label 24°!)
      const rad = (slantDeg * PI) / 180;
      const cs = Math.cos(rad);
      const sn = Math.sin(rad);
      const w = rx * arcHalf;
      const h = (yMax - yMin) * 0.5;
      const yc = (yMin + yMax) * 0.5;
      const zFront = rz + offset;

      for (let iy = 0; iy <= segY; iy++) {
        const v = iy / segY;
        const ly = (v - 0.5) * 2 * h;
        for (let ix = 0; ix <= segX; ix++) {
          const u = ix / segX;
          const lx = (u - 0.5) * 2 * w;
          const rxp = lx * cs - ly * sn;
          const ryp = lx * sn + ly * cs + yc;
          // Subtle pillow curvature to match superellipse face
          const zCurve = zFront - Math.pow(Math.abs(rxp) / (rx * 1.15), p) * 0.035;
          positions.push(rxp, ryp, zCurve);
          normals.push(rxp * 0.12, 0, 1);
          uvs.push(u, 1 - v);
        }
      }
    } else {
      // Curved wraparound label hugging superellipse bottle wall around +Z (theta = PI/2)
      const cols = segX + 1;
      for (let iy = 0; iy <= segY; iy++) {
        const v = iy / segY;
        const y = yMin + v * (yMax - yMin);
        for (let ix = 0; ix <= segX; ix++) {
          const u = ix / segX;
          const theta = PI * 0.5 + (0.5 - u) * (arcHalf * 2);
          const [x, z] = superellipsePoint(theta, rx + offset, rz + offset, p);
          positions.push(x, y, z);
          const len = Math.hypot(x, z) || 1;
          normals.push(x / len, 0, z / len);
          uvs.push(u, 1 - v);
        }
      }
    }

    const cols = segX + 1;
    for (let iy = 0; iy < segY; iy++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iy * cols + ix;
        const b = a + 1;
        const d = (iy + 1) * cols + ix;
        const e = d + 1;
        indices.push(a, b, d, b, e, d);
      }
    }

    const posArr = new Float32Array(positions);
    const idxArr = new Uint16Array(indices);
    const normArr = computeSmoothNormals(posArr, idxArr);
    return { positions: posArr, normals: normArr, uvs: new Float32Array(uvs), indices: idxArr };
  }

  /* Chamfered crystal ice cube (3D superellipsoid with organic ice facets) */
  function buildIceCubeMesh(size = 0.28) {
    const positions = [];
    const uvs = [];
    const indices = [];
    const stacks = 18;
    const slices = 24;
    const e1 = 0.36; // chamfered sharpness
    const e2 = 0.36;

    const sgnPow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

    for (let i = 0; i <= stacks; i++) {
      const v = i / stacks;
      const phi = (v - 0.5) * PI;
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);
      for (let j = 0; j <= slices; j++) {
        const u = j / slices;
        const theta = u * TAU;
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        let x = sgnPow(cp, e1) * sgnPow(ct, e2);
        let y = sgnPow(sp, e1);
        let z = sgnPow(cp, e1) * sgnPow(st, e2);
        // Subtle organic carved ice ripple
        const ripple = 1 + 0.045 * Math.sin(x * 5 + y * 4) * Math.cos(z * 5);
        positions.push(x * size * ripple, y * size * ripple, z * size * ripple);
        uvs.push(u, v);
      }
    }

    const cols = slices + 1;
    for (let i = 0; i < stacks; i++) {
      for (let j = 0; j < slices; j++) {
        const a = i * cols + j;
        const b = a + 1;
        const d = (i + 1) * cols + j;
        const e = d + 1;
        indices.push(a, d, b, b, d, e);
      }
    }
    const posArr = new Float32Array(positions);
    const idxArr = new Uint16Array(indices);
    return { positions: posArr, normals: computeSmoothNormals(posArr, idxArr), uvs: new Float32Array(uvs), indices: idxArr };
  }

  /* ------------------------------------------------------------------------
     High-Resolution Procedural Canvas2D Label Artists
     ------------------------------------------------------------------------ */
  function drawJackLabelCanvas() {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 768;
    const g = c.getContext('2d');

    // Obsidian charcoal vintage paper background
    const bg = g.createLinearGradient(0, 0, 0, 768);
    bg.addColorStop(0, '#141210');
    bg.addColorStop(0.5, '#0b0a09');
    bg.addColorStop(1, '#161310');
    g.fillStyle = bg;
    g.fillRect(0, 0, 768, 768);

    // Subtle paper grain
    g.fillStyle = 'rgba(255,245,225,0.03)';
    for (let i = 0; i < 650; i++) {
      g.fillRect((i * 197) % 768, (i * 313) % 768, 2, 2);
    }

    // Ornate ivory double filigree frame
    g.strokeStyle = '#efe7d6';
    g.lineWidth = 6;
    g.strokeRect(32, 32, 704, 704);
    g.lineWidth = 2.5;
    g.strokeRect(48, 48, 672, 672);

    // Corner filigree diamonds
    [[48, 48], [720, 48], [48, 720], [720, 720]].forEach(([x, y]) => {
      g.fillStyle = '#d9a44e';
      g.beginPath();
      g.arc(x, y, 10, 0, TAU);
      g.fill();
    });

    g.textAlign = 'center';
    g.fillStyle = '#d9a44e';
    g.font = '600 22px Georgia, serif';
    g.fillText('OLD TIME · QUALITY RESERVE', 384, 114);

    // Main Title
    g.fillStyle = '#f6efe3';
    g.font = '700 84px Georgia, "Times New Roman", serif';
    g.fillText("JACK DANIEL'S", 384, 212);

    // Decorative filigree dividers
    g.strokeStyle = '#efe7d6';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(120, 244);
    g.lineTo(648, 244);
    g.stroke();

    // Classic Old No. 7 Oval Cartouche
    g.fillStyle = '#15120f';
    g.strokeStyle = '#f6efe3';
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(384, 342, 132, 62, 0, 0, TAU);
    g.fill();
    g.stroke();

    g.fillStyle = '#f6efe3';
    g.font = 'italic 700 44px Georgia, serif';
    g.fillText('Old No. 7', 384, 357);

    g.fillStyle = '#d9a44e';
    g.font = '600 21px Georgia, serif';
    g.fillText('BRAND', 384, 438);

    // Subtitle
    g.fillStyle = '#f6efe3';
    g.font = '700 54px Georgia, serif';
    g.fillText('Tennessee', 384, 514);

    g.font = '600 32px Georgia, serif';
    g.fillText('SOUR MASH WHISKEY', 384, 566);

    g.strokeStyle = 'rgba(239,231,214,0.45)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(170, 598);
    g.lineTo(598, 598);
    g.stroke();

    g.fillStyle = '#cfc2ad';
    g.font = '600 22px "Courier New", monospace';
    g.fillText('1 LITRO  ·  40% ALC. VOL.', 384, 646);

    g.fillStyle = '#d9a44e';
    g.font = '700 20px "Courier New", monospace';
    g.fillText('DISTRIBUIDORA POINT VIP · IBIPORÃ', 384, 692);
    return c;
  }

  function drawRedLabelCanvas() {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 512;
    const g = c.getContext('2d');

    // Deep Vermilion Crimson Red Label Lacquer
    const bg = g.createLinearGradient(0, 0, 768, 512);
    bg.addColorStop(0, '#c6242b');
    bg.addColorStop(0.5, '#a81820');
    bg.addColorStop(1, '#841118');
    g.fillStyle = bg;
    g.fillRect(0, 0, 768, 512);

    // Satin gold border frames
    g.strokeStyle = '#efd082';
    g.lineWidth = 10;
    g.strokeRect(20, 20, 728, 472);
    g.strokeStyle = '#fff3cf';
    g.lineWidth = 2.5;
    g.strokeRect(36, 36, 696, 440);

    // Striding crest mark (stylized heraldic emblem)
    g.fillStyle = '#efd082';
    g.beginPath();
    g.arc(384, 96, 22, 0, TAU);
    g.fill();
    g.fillStyle = '#99151c';
    g.font = '700 24px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('JW', 384, 105);

    // Brand script
    g.fillStyle = '#fff5dc';
    g.font = 'italic 600 44px Georgia, serif';
    g.fillText('Johnnie Walker', 384, 186);

    // Iconic RED LABEL title
    g.fillStyle = '#efd082';
    g.font = '700 84px Georgia, "Times New Roman", serif';
    g.fillText('RED LABEL', 384, 286);

    g.strokeStyle = '#efd082';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(130, 316);
    g.lineTo(638, 316);
    g.stroke();

    g.fillStyle = '#fff5dc';
    g.font = '700 32px Georgia, serif';
    g.fillText('BLENDED SCOTCH WHISKY', 384, 368);

    g.fillStyle = '#f3d896';
    g.font = '600 20px "Courier New", monospace';
    g.fillText('EST. 1820  ·  40% VOL.  ·  1000 ML', 384, 418);

    g.fillStyle = '#fff5dc';
    g.font = '700 18px "Courier New", monospace';
    g.fillText('SELEÇÃO POINT VIP · IBIPORÃ PR', 384, 454);
    return c;
  }

  function drawTanquerayLabelCanvas() {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 768;
    const g = c.getContext('2d');

    // Warm ivory parchment label
    const bg = g.createLinearGradient(0, 0, 0, 768);
    bg.addColorStop(0, '#f6efe0');
    bg.addColorStop(1, '#e7dbc3');
    g.fillStyle = bg;
    g.fillRect(0, 0, 768, 768);

    // Emerald & gold double crest frame
    g.strokeStyle = '#12543a';
    g.lineWidth = 14;
    g.strokeRect(28, 28, 712, 712);
    g.strokeStyle = '#c2943a';
    g.lineWidth = 4;
    g.strokeRect(50, 50, 668, 668);

    // Crimson Wax Seal emblem at top
    g.fillStyle = '#b7232c';
    g.beginPath();
    g.arc(384, 145, 52, 0, TAU);
    g.fill();
    g.strokeStyle = '#f4d58d';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(384, 145, 42, 0, TAU);
    g.stroke();
    g.fillStyle = '#fff5df';
    g.textAlign = 'center';
    g.font = '700 34px Georgia, serif';
    g.fillText('T', 384, 158);

    g.fillStyle = '#12543a';
    g.font = '700 24px Georgia, serif';
    g.fillText('IMPORTED · DISTILLED IN GREAT BRITAIN', 384, 245);

    g.fillStyle = '#141210';
    g.font = '700 94px Georgia, serif';
    g.fillText('Tanqueray', 384, 362);

    g.fillStyle = '#b7232c';
    g.font = '700 38px Georgia, serif';
    g.fillText('LONDON DRY GIN', 384, 434);

    g.strokeStyle = '#c2943a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(140, 476);
    g.lineTo(628, 476);
    g.stroke();

    g.fillStyle = '#1f2c25';
    g.font = 'italic 600 28px Georgia, serif';
    g.fillText('Quatro Botânicos Clássicos', 384, 534);
    g.font = '600 24px Georgia, serif';
    g.fillText('Perfeito para Copão VIP c/ Gelo de Coco', 384, 584);

    g.fillStyle = '#12543a';
    g.font = '700 22px "Courier New", monospace';
    g.fillText('750 ML  ·  47.3% ALC. VOL.', 384, 650);
    g.fillText('POINT VIP · IBIPORÃ', 384, 692);
    return c;
  }

  function drawHeinekenLabelCanvas() {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 768;
    const g = c.getContext('2d');

    // Deep emerald green medallion background
    const bg = g.createRadialGradient(384, 384, 60, 384, 384, 420);
    bg.addColorStop(0, '#0f6a37');
    bg.addColorStop(1, '#073d1f');
    g.fillStyle = bg;
    g.fillRect(0, 0, 768, 768);

    // Silver-white racetrack oval border
    g.strokeStyle = '#eef4ee';
    g.lineWidth = 14;
    g.beginPath();
    g.ellipse(384, 384, 326, 260, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = '#c9a64d';
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(384, 384, 304, 238, 0, 0, TAU);
    g.stroke();

    // Iconic 5-point Red Star
    g.fillStyle = '#d7262e';
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 78 : 32;
      const a = -PI / 2 + (i * PI) / 5;
      const x = 384 + Math.cos(a) * r;
      const y = 248 + Math.sin(a) * r;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fill();

    // Central Dark Ribbon Banner
    g.fillStyle = '#092414';
    g.fillRect(72, 336, 624, 114);
    g.strokeStyle = '#eef4ee';
    g.lineWidth = 4;
    g.strokeRect(72, 336, 624, 114);

    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    g.font = '700 84px Georgia, serif';
    g.fillText('Heineken', 384, 418);

    g.fillStyle = '#e5f2e8';
    g.font = '700 26px "Courier New", monospace';
    g.fillText('PURO MALTE · LONG NECK 330ML', 384, 514);

    g.fillStyle = '#e4c26b';
    g.font = '700 22px "Courier New", monospace';
    g.fillText('TRINCANDO NA POINT VIP · IBIPORÃ', 384, 566);
    return c;
  }

  /* ------------------------------------------------------------------------
     Unified Studio Glass, Liquid, Label & Crystal Ice WebGL Shaders
     ------------------------------------------------------------------------ */
  const VERT_SRC = `
    precision highp float;
    precision highp int;

    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec2 aUv;

    uniform mat4 uProj;
    uniform mat4 uModel;
    uniform mat3 uNormalMat;
    uniform int uMode;
    uniform vec2 uSlosh;
    uniform float uLiquidTopY;

    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUv;
    varying vec3 vLocalPos;

    void main() {
      vec3 pos = aPos;
      vec3 norm = aNorm;

      // Dynamic sloshing liquid meniscus when bottle rotates/tilts
      if (uMode == 1 && pos.y > (uLiquidTopY - 0.14)) {
        float t = clamp((pos.y - (uLiquidTopY - 0.14)) / 0.14, 0.0, 1.0);
        float sloshDelta = (pos.x * uSlosh.x + pos.z * uSlosh.y) * t;
        pos.y += clamp(sloshDelta, -0.18, 0.18);
        norm = normalize(norm + vec3(-uSlosh.x * 0.65 * t, 0.0, -uSlosh.y * 0.65 * t));
      }

      vec4 wp = uModel * vec4(pos, 1.0);
      vWorldPos = wp.xyz;
      vNormal = normalize(uNormalMat * norm);
      vUv = aUv;
      vLocalPos = pos;
      gl_Position = uProj * wp;
    }
  `;

  const FRAG_SRC = `
    precision highp float;
    precision highp int;

    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUv;
    varying vec3 vLocalPos;

    uniform int uMode;           // 0 = Label, 1 = Liquid, 2 = Glass, 3 = Cap/Foil, 4 = Ice
    uniform vec3 uCamPos;
    uniform vec3 uBaseColor;
    uniform vec3 uAccentColor;
    uniform float uOpacity;
    uniform float uFrost;
    uniform float uTime;
    uniform sampler2D uTex;

    // Procedural Tabletop Studio Softbox Environment (strictly edge0 < edge1 for GLSL ES 1.00)
    vec3 sampleStudioEnv(vec3 R, vec3 accent) {
      vec3 env = vec3(0.06, 0.045, 0.032);

      // Left warm honey vertical softbox strip
      float stripL = (1.0 - smoothstep(0.02, 0.34, abs(R.x + 0.60))) * smoothstep(-0.75, 0.55, R.y);
      env += vec3(1.32, 0.96, 0.58) * stripL * 1.25;

      // Right crisp champagne/accent rim strip light
      float stripR = (1.0 - smoothstep(0.02, 0.28, abs(R.x - 0.68))) * smoothstep(-0.6, 0.72, R.y);
      env += mix(vec3(1.0, 0.97, 0.92), accent * 1.45, 0.45) * stripR * 1.2;

      // Overhead studio dome softbox
      float dome = smoothstep(0.42, 0.94, R.y);
      env += vec3(1.0, 0.94, 0.85) * dome * 0.78;

      // Warm oak floor bounce
      float bounce = 1.0 - smoothstep(-0.85, -0.15, R.y);
      env += accent * bounce * 0.42;
      return env;
    }

    void main() {
      vec3 N = normalize(vNormal);
      if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(uCamPos - vWorldPos);
      float NdotV = clamp(dot(N, V), 0.0, 1.0);
      vec3 R = reflect(-V, N);

      vec3 Lkey = normalize(vec3(-2.4, 2.2, 4.0));
      vec3 Lrim = normalize(vec3(3.0, 1.2, 1.6));
      vec3 Hkey = normalize(Lkey + V);
      vec3 Hrim = normalize(Lrim + V);

      // MODE 0: High-Res Vintage Bottle Label
      if (uMode == 0) {
        vec4 tex = texture2D(uTex, vUv);
        float diffKey = max(dot(N, Lkey), 0.0);
        float diffRim = max(dot(N, Lrim), 0.0);
        float goldMask = clamp((tex.r - tex.b) * 1.6, 0.0, 1.0);
        float spec = pow(max(dot(N, Hkey), 0.0), mix(24.0, 68.0, goldMask)) * mix(0.16, 0.72, goldMask);
        vec3 col = tex.rgb * (0.55 + diffKey * 0.68 + diffRim * 0.30) + vec3(1.0, 0.92, 0.72) * spec;
        gl_FragColor = vec4(col, tex.a * uOpacity);
        return;
      }

      // MODE 1: Backlit Whiskey / Scotch / Gin Liquid with Subsurface Glow
      if (uMode == 1) {
        float coreGlow = pow(NdotV, 0.68);
        float edgeDeep = 1.0 - coreGlow;
        vec3 col = mix(uBaseColor * 0.48, uAccentColor * 1.65, coreGlow);
        float caustic = pow(max(dot(N, normalize(vec3(0.15, 0.35, 1.0))), 0.0), 2.6);
        col += uAccentColor * caustic * 0.68;
        float meniscus = 1.0 - smoothstep(0.0, 0.12, abs(vNormal.y - 0.92));
        col += mix(uAccentColor, vec3(1.0, 0.96, 0.84), 0.6) * meniscus * 0.45;
        float spec = pow(max(dot(N, Hkey), 0.0), 42.0) * 0.45;
        col += vec3(1.0, 0.94, 0.76) * spec;
        col = mix(col, uBaseColor * 0.30, edgeDeep * 0.42);
        gl_FragColor = vec4(col, 0.95 * uOpacity);
        return;
      }

      // MODE 2: Refractive Flint / Emerald Glass Shell
      if (uMode == 2) {
        float fresnel = 0.08 + 0.92 * pow(1.0 - NdotV, 3.2);
        vec3 env = sampleStudioEnv(R, uAccentColor);

        float frostSparkle = 0.0;
        if (uFrost > 0.01) {
          float n1 = sin(vLocalPos.x * 78.0 + vLocalPos.y * 64.0) * cos(vLocalPos.z * 78.0 - vLocalPos.y * 52.0);
          frostSparkle = smoothstep(0.68, 0.98, n1) * uFrost * 0.48;
        }

        float specKey = pow(max(dot(N, Hkey), 0.0), 96.0) * 1.45;
        float specRim = pow(max(dot(N, Hrim), 0.0), 64.0) * 1.0;
        float puntGlow = (1.0 - smoothstep(-1.52, -1.02, vLocalPos.y)) * 0.56;

        vec3 glassCol = uBaseColor * (0.35 + puntGlow * 1.25)
                      + env * (0.45 + fresnel * 1.05)
                      + vec3(1.0, 0.96, 0.88) * (specKey + frostSparkle)
                      + mix(vec3(1.0), uAccentColor, 0.55) * specRim;

        float alpha = clamp(0.22 + fresnel * 0.76 + specKey * 0.45 + puntGlow * 0.42 + uFrost * 0.16, 0.0, 0.97);
        gl_FragColor = vec4(glassCol, alpha * uOpacity);
        return;
      }

      // MODE 3: Ribbed Cap & Metallic Foil Capsule
      if (uMode == 3) {
        vec3 env = sampleStudioEnv(R, uAccentColor);
        float diff = 0.42 + 0.65 * max(dot(N, Lkey), 0.0);
        float spec = pow(max(dot(N, Hkey), 0.0), 58.0) * 0.95;
        float rim = pow(1.0 - NdotV, 2.8) * 0.65;
        float rib = 0.92 + 0.08 * sin(atan(vLocalPos.z, vLocalPos.x) * 44.0);
        vec3 col = uBaseColor * diff * rib + env * 0.30 + uAccentColor * (spec + rim * 0.55);
        gl_FragColor = vec4(col, uOpacity);
        return;
      }

      // MODE 4: Refractive Crystal Ice Cube
      float fresIce = 0.16 + 0.84 * pow(1.0 - NdotV, 2.4);
      vec3 envIce = sampleStudioEnv(R, uAccentColor);
      float specIce = pow(max(dot(N, Hkey), 0.0), 86.0) * 1.5;
      float specIce2 = pow(max(dot(N, Hrim), 0.0), 48.0) * 0.95;
      vec3 iceCol = mix(vec3(0.78, 0.90, 0.98), uAccentColor * 1.2, 0.3) * 0.48
                  + envIce * (0.62 + fresIce * 0.8)
                  + vec3(1.0, 0.98, 0.96) * (specIce + specIce2);
      float iceAlpha = clamp(0.32 + fresIce * 0.62 + specIce * 0.35, 0.0, 0.94);
      gl_FragColor = vec4(iceCol, iceAlpha * uOpacity);
    }
  `;

  /* ------------------------------------------------------------------------
     Bottle Blueprint Catalog (synced with UI Dossier & Carousel)
     ------------------------------------------------------------------------ */
  const BOTTLE_SPECS = [
    {
      id: 'jack',
      name: "Jack Daniel's Old No. 7",
      shortName: "Jack Daniel's",
      origin: 'Lynchburg, Tennessee · EUA',
      category: 'Tennessee Whiskey',
      abv: '40% ABV',
      volume: '1 Litro / Copão',
      serve: 'Gelo de Coco + Energético',
      hue: 35,
      sat: '72%',
      light: '52%',
      accentRGB: [0.92, 0.64, 0.24],
      liquidDarkRGB: [0.46, 0.17, 0.03],
      liquidGlowRGB: [0.95, 0.56, 0.14],
      glassTintRGB: [0.16, 0.11, 0.06],
      capRGB: [0.10, 0.09, 0.08],
      capAccentRGB: [0.85, 0.68, 0.34],
      frost: 0.0,
      liquidTopY: 0.40,
      desc: 'Garrafa quadrada icônica, suavizada gota a gota em carvão de bordo açucareiro. Notas de caramelo queimado, baunilha e carvalho tostado — o campeão absoluto nos copões da Point Vip.',
      pairing: 'Peça no Copão VIP com energético gelado e gelo de coco para realçar as notas doces de baunilha.',
      profile: [
        { y: -1.48, rx: 0.44, rz: 0.44, p: 5.8 },
        { y: -1.40, rx: 0.48, rz: 0.48, p: 5.8 },
        { y: -1.24, rx: 0.485, rz: 0.485, p: 5.8 },
        { y: 0.24, rx: 0.485, rz: 0.485, p: 5.6 },
        { y: 0.44, rx: 0.44, rz: 0.44, p: 4.5 },
        { y: 0.68, rx: 0.26, rz: 0.26, p: 2.6 },
        { y: 0.84, rx: 0.18, rz: 0.18, p: 2.0 },
        { y: 1.18, rx: 0.165, rz: 0.165, p: 2.0 },
        { y: 1.24, rx: 0.19, rz: 0.19, p: 2.0 },
        { y: 1.32, rx: 0.165, rz: 0.165, p: 2.0 }
      ],
      capProfile: [
        { y: 1.22, rx: 0.188, rz: 0.188, p: 2.0 },
        { y: 1.54, rx: 0.184, rz: 0.184, p: 2.0 },
        { y: 1.58, rx: 0.162, rz: 0.162, p: 2.0 }
      ],
      labelCfg: { rx: 0.485, rz: 0.485, p: 5.6, yMin: -1.04, yMax: 0.14, arcHalf: 0.96, slantDeg: 0, flatFront: false },
      drawLabel: drawJackLabelCanvas
    },
    {
      id: 'redlabel',
      name: 'Johnnie Walker Red Label',
      shortName: 'Red Label',
      origin: 'Kilmarnock, Escócia · Blended',
      category: 'Blended Scotch Whisky',
      abv: '40% ABV',
      volume: '1 Litro / 750ml',
      serve: 'Energético + Gelo de Coco',
      hue: 356,
      sat: '68%',
      light: '48%',
      accentRGB: [0.88, 0.24, 0.26],
      liquidDarkRGB: [0.52, 0.22, 0.04],
      liquidGlowRGB: [0.98, 0.68, 0.20],
      glassTintRGB: [0.16, 0.12, 0.07],
      capRGB: [0.68, 0.12, 0.15],
      capAccentRGB: [0.94, 0.78, 0.42],
      frost: 0.0,
      liquidTopY: 0.52,
      desc: 'O Scotch mais icônico do mundo, com sua garrafa quadrada esguia e o famoso rótulo inclinado em 24°. Perfil vibrante, especiarias quentes e final levemente defumado.',
      pairing: 'Combinação clássica de festa em Ibiporã: Red Label bem gelado, energético tropical e gelo de coco.',
      profile: [
        { y: -1.58, rx: 0.40, rz: 0.40, p: 7.2 },
        { y: -1.48, rx: 0.435, rz: 0.435, p: 7.2 },
        { y: 0.44, rx: 0.435, rz: 0.435, p: 7.0 },
        { y: 0.62, rx: 0.37, rz: 0.37, p: 5.0 },
        { y: 0.78, rx: 0.21, rz: 0.21, p: 2.6 },
        { y: 0.96, rx: 0.155, rz: 0.155, p: 2.0 },
        { y: 1.38, rx: 0.145, rz: 0.145, p: 2.0 }
      ],
      capProfile: [
        { y: 1.24, rx: 0.162, rz: 0.162, p: 2.0 },
        { y: 1.64, rx: 0.158, rz: 0.158, p: 2.0 },
        { y: 1.68, rx: 0.138, rz: 0.138, p: 2.0 }
      ],
      // Signature 24° slanted front label!
      labelCfg: { rx: 0.435, rz: 0.435, p: 7.0, yMin: -0.78, yMax: 0.04, arcHalf: 0.94, slantDeg: 24, flatFront: true, offset: 0.018 },
      drawLabel: drawRedLabelCanvas
    },
    {
      id: 'tanqueray',
      name: 'Gin Tanqueray London Dry',
      shortName: 'Gin Tanqueray',
      origin: 'Cameronbridge, Escócia · UK',
      category: 'London Dry Gin',
      abv: '47,3% ABV',
      volume: '750ml / Copão VIP',
      serve: 'Tônica, Energético ou Morango',
      hue: 154,
      sat: '56%',
      light: '42%',
      accentRGB: [0.22, 0.78, 0.52],
      liquidDarkRGB: [0.12, 0.42, 0.28],
      liquidGlowRGB: [0.46, 0.88, 0.68],
      glassTintRGB: [0.06, 0.34, 0.20],
      capRGB: [0.06, 0.28, 0.16],
      capAccentRGB: [0.88, 0.72, 0.36],
      frost: 0.08,
      liquidTopY: 0.36,
      desc: 'Inconfundível garrafa verde-esmeralda inspirada em coqueteleiras clássicas. Destilado com zimbro, coentro, angélica e alcaçuz — base estrela dos copões refrescantes da Point Vip.',
      pairing: 'Experimente no Copão de Tanqueray com gelo de coco, energético tropical ou toque de morango.',
      profile: [
        { y: -1.44, rx: 0.46, rz: 0.46, p: 2.0 },
        { y: -1.36, rx: 0.50, rz: 0.50, p: 2.0 },
        { y: 0.16, rx: 0.50, rz: 0.50, p: 2.0 },
        { y: 0.32, rx: 0.48, rz: 0.48, p: 2.0 },
        { y: 0.46, rx: 0.36, rz: 0.36, p: 2.0 },
        { y: 0.56, rx: 0.33, rz: 0.33, p: 2.0 },
        { y: 0.68, rx: 0.22, rz: 0.22, p: 2.0 },
        { y: 0.82, rx: 0.18, rz: 0.18, p: 2.0 },
        { y: 1.24, rx: 0.165, rz: 0.165, p: 2.0 }
      ],
      capProfile: [
        { y: 1.14, rx: 0.185, rz: 0.185, p: 2.0 },
        { y: 1.48, rx: 0.185, rz: 0.185, p: 2.0 },
        { y: 1.52, rx: 0.155, rz: 0.155, p: 2.0 }
      ],
      labelCfg: { rx: 0.50, rz: 0.50, p: 2.0, yMin: -0.92, yMax: 0.10, arcHalf: 0.72, slantDeg: 0, flatFront: false },
      drawLabel: drawTanquerayLabelCanvas
    },
    {
      id: 'heineken',
      name: 'Heineken & Cervejas Geladas',
      shortName: 'Heineken',
      origin: 'Puro Malte · Estoque Trincando',
      category: 'Cerveja Premium Lager',
      abv: '5,0% ABV',
      volume: 'Long Neck / 600ml',
      serve: 'Estupidamente Gelada',
      hue: 142,
      sat: '64%',
      light: '44%',
      accentRGB: [0.34, 0.86, 0.48],
      liquidDarkRGB: [0.58, 0.42, 0.08],
      liquidGlowRGB: [0.96, 0.82, 0.32],
      glassTintRGB: [0.05, 0.38, 0.16],
      capRGB: [0.76, 0.62, 0.24],
      capAccentRGB: [0.92, 0.22, 0.24],
      frost: 0.75,
      liquidTopY: 0.42,
      desc: 'Cervejas puro malte e linhas de festa sempre na temperatura ideal para retirada rápida no balcão ou entrega em Ibiporã. Também trabalhamos com Amstel 600ml, Corona e Coronita.',
      pairing: 'Combine seu pack de Heineken, Amstel 600ml ou Corona com sacos de gelo para o rolê.',
      profile: [
        { y: -1.48, rx: 0.36, rz: 0.36, p: 2.0 },
        { y: -1.40, rx: 0.40, rz: 0.40, p: 2.0 },
        { y: 0.06, rx: 0.40, rz: 0.40, p: 2.0 },
        { y: 0.32, rx: 0.35, rz: 0.35, p: 2.0 },
        { y: 0.62, rx: 0.22, rz: 0.22, p: 2.0 },
        { y: 1.05, rx: 0.155, rz: 0.155, p: 2.0 },
        { y: 1.44, rx: 0.145, rz: 0.145, p: 2.0 }
      ],
      capProfile: [
        { y: 1.40, rx: 0.168, rz: 0.168, p: 2.0 },
        { y: 1.54, rx: 0.165, rz: 0.165, p: 2.0 },
        { y: 1.56, rx: 0.14, rz: 0.14, p: 2.0 }
      ],
      labelCfg: { rx: 0.40, rz: 0.40, p: 2.0, yMin: -0.92, yMax: -0.02, arcHalf: 0.84, slantDeg: 0, flatFront: false },
      drawLabel: drawHeinekenLabelCanvas
    }
  ];

  /* ------------------------------------------------------------------------
     WebGL Renderer Class
     ------------------------------------------------------------------------ */
  class PointVipScene3D {
    constructor(canvas) {
      this.canvas = canvas;
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.paused = this.reducedMotion;
      this.activeIndex = 0;

      // Smooth physics state
      this.orbitAngle = 0;
      this.targetOrbitAngle = 0;
      this.userRotY = 0;
      this.userRotX = 0.06;
      this.velRotY = 0;
      this.velRotX = 0;
      this.sloshX = 0;
      this.sloshZ = 0;
      this.mouseX = 0;
      this.mouseY = 0;
      this.pourMode = false;
      this.pourFactor = 0;
      this.zoomMode = false;
      this.zoomFactor = 0;
      this.extraIce = false;
      this.time = 0;
      this.lastTs = performance.now();

      this.projMat = Mat4.create();
      this.viewMat = Mat4.create();
      this.viewProjMat = Mat4.create();
      this.modelMat = Mat4.create();
      this.normalMat = new Float32Array(9);
      this.camPos = new Float32Array([0, 0.12, 7.1]);

      // Shared ice orbit definitions
      this.iceCubes = [
        { ox: -1.75, oy: 0.95, oz: -0.75, speed: 0.52, phase: 0.2, scale: 1.05, extra: false },
        { ox: 1.85, oy: -0.82, oz: 0.55, speed: 0.44, phase: 1.7, scale: 0.92, extra: false },
        { ox: -1.15, oy: -1.18, oz: 0.72, speed: 0.62, phase: 3.1, scale: 0.84, extra: false },
        { ox: 1.52, oy: 1.25, oz: -0.55, speed: 0.48, phase: 4.4, scale: 0.78, extra: false },
        { ox: 0.25, oy: 1.78, oz: -1.15, speed: 0.38, phase: 5.2, scale: 0.96, extra: false },
        { ox: -2.2, oy: -0.1, oz: 0.2, speed: 0.70, phase: 0.9, scale: 1.0, extra: true },
        { ox: 2.25, oy: 0.28, oz: 0.15, speed: 0.64, phase: 2.6, scale: 0.95, extra: true },
        { ox: 0.15, oy: -1.65, oz: 0.95, speed: 0.58, phase: 4.1, scale: 0.86, extra: true }
      ];

      this.gl =
        canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'high-performance' }) ||
        canvas.getContext('experimental-webgl', { alpha: true, antialias: true });

      if (this.gl && this.initGL()) {
        this.rendererMode = 'webgl';
        this.buildAllModels();
      } else {
        // Replace canvas node cleanly if WebGL context was bound before link failure
        if (this.gl && canvas.parentNode) {
          const fresh = canvas.cloneNode(false);
          canvas.parentNode.replaceChild(fresh, canvas);
          this.canvas = fresh;
        }
        this.gl = null;
        this.ctx2d = this.canvas.getContext('2d');
        this.rendererMode = 'canvas3d';
        this.bottles = BOTTLE_SPECS.map((spec) => ({
          spec,
          labelCanvas: spec.drawLabel()
        }));
      }

      this.bindResize();
      this.startLoop();
    }

    compileShader(type, src) {
      const gl = this.gl;
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn('WebGL shader compile fallback:', gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    }

    initGL() {
      const gl = this.gl;
      const vs = this.compileShader(gl.VERTEX_SHADER, VERT_SRC);
      const fs = this.compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) return false;
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.warn('WebGL program link fallback:', gl.getProgramInfoLog(prog));
        return false;
      }
      this.prog = prog;
      gl.useProgram(prog);

      this.loc = {
        aPos: gl.getAttribLocation(prog, 'aPos'),
        aNorm: gl.getAttribLocation(prog, 'aNorm'),
        aUv: gl.getAttribLocation(prog, 'aUv'),
        uProj: gl.getUniformLocation(prog, 'uProj'),
        uModel: gl.getUniformLocation(prog, 'uModel'),
        uNormalMat: gl.getUniformLocation(prog, 'uNormalMat'),
        uMode: gl.getUniformLocation(prog, 'uMode'),
        uCamPos: gl.getUniformLocation(prog, 'uCamPos'),
        uBaseColor: gl.getUniformLocation(prog, 'uBaseColor'),
        uAccentColor: gl.getUniformLocation(prog, 'uAccentColor'),
        uOpacity: gl.getUniformLocation(prog, 'uOpacity'),
        uFrost: gl.getUniformLocation(prog, 'uFrost'),
        uTime: gl.getUniformLocation(prog, 'uTime'),
        uSlosh: gl.getUniformLocation(prog, 'uSlosh'),
        uLiquidTopY: gl.getUniformLocation(prog, 'uLiquidTopY'),
        uTex: gl.getUniformLocation(prog, 'uTex')
      };

      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      return true;
    }

    uploadMesh(data) {
      const gl = this.gl;
      const posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, data.positions, gl.STATIC_DRAW);

      const normBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
      gl.bufferData(gl.ARRAY_BUFFER, data.normals, gl.STATIC_DRAW);

      const uvBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.bufferData(gl.ARRAY_BUFFER, data.uvs, gl.STATIC_DRAW);

      const idxBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW);

      return { posBuf, normBuf, uvBuf, idxBuf, count: data.indices.length };
    }

    uploadTexture(canvasEl) {
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvasEl);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    }

    buildAllModels() {
      this.bottles = BOTTLE_SPECS.map((spec) => {
        const glassMesh = this.uploadMesh(buildLoftedMesh(spec.profile, 56, true, true));

        // Build interior liquid profile up to spec.liquidTopY
        const liqProfile = [];
        for (const seg of spec.profile) {
          if (seg.y <= spec.liquidTopY) {
            liqProfile.push({
              y: seg.y === spec.profile[0].y ? seg.y + 0.14 : seg.y,
              rx: seg.rx * 0.89,
              rz: seg.rz * 0.89,
              p: seg.p
            });
          }
        }
        const topRef = liqProfile[liqProfile.length - 1] || { rx: 0.36, rz: 0.36, p: 4 };
        liqProfile.push({ y: spec.liquidTopY, rx: topRef.rx * 0.96, rz: topRef.rz * 0.96, p: topRef.p });
        const liquidMesh = this.uploadMesh(buildLoftedMesh(liqProfile, 44, true, true));

        const capMesh = this.uploadMesh(buildLoftedMesh(spec.capProfile, 40, true, true));
        const labelMesh = this.uploadMesh(buildLabelPatch(spec.labelCfg));
        const labelTex = this.uploadTexture(spec.drawLabel());

        return { spec, glassMesh, liquidMesh, capMesh, labelMesh, labelTex };
      });

      // Crystal Ice Cube mesh
      this.iceMesh = this.uploadMesh(buildIceCubeMesh(0.25));
    }

    bindResize() {
      const resize = () => {
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.vw = window.innerWidth;
        this.vh = window.innerHeight;
        this.canvas.width = Math.floor(this.vw * this.dpr);
        this.canvas.height = Math.floor(this.vh * this.dpr);
        if (this.gl) {
          this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
          Mat4.perspective(this.projMat, (36 * PI) / 180, this.vw / Math.max(this.vh, 1), 0.1, 40.0);
          Mat4.identity(this.viewMat);
          Mat4.translate(this.viewMat, -this.camPos[0], -this.camPos[1], -this.camPos[2]);
          Mat4.multiply(this.viewProjMat, this.projMat, this.viewMat);
        }
      };
      resize();
      window.addEventListener('resize', resize);
    }

    drawMesh(mesh, mode, baseCol, accentCol, opacity, frost, tex, liquidTopY) {
      const gl = this.gl;
      const loc = this.loc;

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
      gl.enableVertexAttribArray(loc.aPos);
      gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normBuf);
      gl.enableVertexAttribArray(loc.aNorm);
      gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.uvBuf);
      gl.enableVertexAttribArray(loc.aUv);
      gl.vertexAttribPointer(loc.aUv, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf);

      Mat4.normalMat3(this.normalMat, this.modelMat);
      gl.uniformMatrix4fv(loc.uModel, false, this.modelMat);
      gl.uniformMatrix3fv(loc.uNormalMat, false, this.normalMat);
      gl.uniform1i(loc.uMode, mode);
      gl.uniform3fv(loc.uBaseColor, baseCol);
      gl.uniform3fv(loc.uAccentColor, accentCol);
      gl.uniform1f(loc.uOpacity, opacity);
      gl.uniform1f(loc.uFrost, frost);
      gl.uniform1f(loc.uLiquidTopY, liquidTopY || 0.4);

      if (tex) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(loc.uTex, 0);
      }

      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }

    renderBottle(entry, x, y, z, rx, ry, rz, scale, opacity) {
      const gl = this.gl;
      const s = entry.spec;

      Mat4.identity(this.modelMat);
      Mat4.translate(this.modelMat, x, y, z);
      Mat4.rotateY(this.modelMat, ry);
      Mat4.rotateX(this.modelMat, rx);
      Mat4.rotateZ(this.modelMat, rz);
      Mat4.scale(this.modelMat, scale, scale, scale);

      // 1. Opaque interior liquid (writes depth)
      gl.depthMask(true);
      this.drawMesh(
        entry.liquidMesh,
        1,
        s.liquidDarkRGB,
        s.liquidGlowRGB,
        opacity,
        0,
        null,
        s.liquidTopY
      );

      // 2. Opaque ribbed cap / foil collar
      this.drawMesh(entry.capMesh, 3, s.capRGB, s.capAccentRGB, opacity, 0, null, 0);

      // 3. Refractive glass outer shell (back + front soft studio highlights)
      gl.depthMask(false);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.FRONT);
      this.drawMesh(entry.glassMesh, 2, s.glassTintRGB, s.accentRGB, opacity * 0.65, s.frost, null, 0);
      gl.cullFace(gl.BACK);
      this.drawMesh(entry.glassMesh, 2, s.glassTintRGB, s.accentRGB, opacity, s.frost, null, 0);
      gl.disable(gl.CULL_FACE);
      gl.depthMask(true);

      // 4. Crisp vintage paper/crimson label overlay
      this.drawMesh(entry.labelMesh, 0, [1, 1, 1], s.accentRGB, opacity, 0, entry.labelTex, 0);
    }

    getAnchorNDC(selector) {
      const el = document.querySelector(selector);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      return {
        cx: ((r.left + r.width * 0.5) / vw) * 2 - 1,
        cy: 1 - ((r.top + r.height * 0.5) / vh) * 2,
        wRatio: r.width / vw,
        hRatio: r.height / vh,
        rect: r
      };
    }

    ndcToWorld(ndcX, ndcY, worldZ) {
      const dist = this.camPos[2] - worldZ;
      const halfH = Math.tan(((36 * PI) / 180) * 0.5) * dist;
      const halfW = halfH * (window.innerWidth / Math.max(window.innerHeight, 1));
      return [this.camPos[0] + ndcX * halfW, this.camPos[1] + ndcY * halfH];
    }

    selectBottle(index, notify = true) {
      const total = BOTTLE_SPECS.length;
      const wrapped = ((index % total) + total) % total;
      // Shortest orbital step so continuous cycling spins smoothly sideways
      const prev = this.activeIndex;
      let diff = wrapped - prev;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
      this.activeIndex = wrapped;
      this.targetOrbitAngle -= diff * (TAU / total);
      // Add subtle celebratory slosh impulse when switching bottle
      this.sloshX += diff * 0.42;

      // Shift ambient backlight HSL to match selected bottle
      const spec = BOTTLE_SPECS[wrapped];
      document.documentElement.style.setProperty('--stage-hue', String(spec.hue));
      document.documentElement.style.setProperty('--stage-sat', spec.sat);
      document.documentElement.style.setProperty('--stage-light', spec.light);

      if (notify && typeof this.onBottleChange === 'function') {
        this.onBottleChange(wrapped, spec);
      }
    }

    stepBottle(delta) {
      this.selectBottle(this.activeIndex + delta, true);
    }

    applyDrag(dx, dy) {
      this.userRotY += dx * 0.011;
      this.userRotX = Math.max(-0.55, Math.min(0.55, this.userRotX + dy * 0.007));
      this.velRotY = dx * 0.008;
      this.velRotX = dy * 0.004;
      this.sloshX = Math.max(-0.9, Math.min(0.9, this.sloshX + dx * 0.018));
      this.sloshZ = Math.max(-0.9, Math.min(0.9, this.sloshZ + dy * 0.014));
    }

    setManualAngleDeg(deg) {
      this.userRotY = (deg * PI) / 180;
      this.velRotY = 0;
    }

    togglePaused() {
      this.paused = !this.paused;
      return this.paused;
    }

    togglePour() {
      this.pourMode = !this.pourMode;
      if (this.pourMode) this.sloshX += 0.65;
      return this.pourMode;
    }

    toggleZoom() {
      this.zoomMode = !this.zoomMode;
      return this.zoomMode;
    }

    toggleExtraIce() {
      this.extraIce = !this.extraIce;
      return this.extraIce;
    }

    /* ----------------------------------------------------------------------
       True 3D Perspective Projection + Canvas2D Fallback Spirits Renderer
       (Guarantees vivid 3D rotating bottles & ice even without GPU WebGL!)
       ---------------------------------------------------------------------- */
    project3D(wx, wy, wz) {
      const dist = Math.max(1.2, this.camPos[2] - wz);
      const halfH = Math.tan(((36 * PI) / 180) * 0.5) * dist;
      const ppm = (this.vh * 0.5) / halfH; // pixels per world unit at depth wz
      return {
        sx: this.vw * 0.5 + (wx - this.camPos[0]) * ppm,
        sy: this.vh * 0.5 - (wy - this.camPos[1]) * ppm,
        ppm
      };
    }

    renderCanvas3DIce(ctx, item) {
      const p = this.project3D(item.x, item.y, item.z);
      const r = 0.24 * item.sc * p.ppm;
      if (r < 2 || item.alpha < 0.02) return;

      // 8 vertices of a unit cube rotated in 3D by item.rx, item.ry
      const cx = Math.cos(item.rx), sx = Math.sin(item.rx);
      const cy = Math.cos(item.ry), sy = Math.sin(item.ry);
      const verts = [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
      ].map(([x, y, z]) => {
        // Rotate Y then X
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        const persp = 1 / (1 - z2 * 0.14);
        return [p.sx + x1 * r * persp, p.sy - y2 * r * persp, z2];
      });

      const faces = [
        [0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4],
        [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4]
      ];
      const sortedFaces = faces
        .map((f) => ({
          f,
          depth: (verts[f[0]][2] + verts[f[1]][2] + verts[f[2]][2] + verts[f[3]][2]) * 0.25
        }))
        .sort((a, b) => a.depth - b.depth);

      const acc = item.accentRGB;
      ctx.save();
      ctx.globalAlpha = item.alpha;
      for (const { f, depth } of sortedFaces) {
        if (depth < -0.18) continue;
        ctx.beginPath();
        ctx.moveTo(verts[f[0]][0], verts[f[0]][1]);
        ctx.lineTo(verts[f[1]][0], verts[f[1]][1]);
        ctx.lineTo(verts[f[2]][0], verts[f[2]][1]);
        ctx.lineTo(verts[f[3]][0], verts[f[3]][1]);
        ctx.closePath();

        const lit = Math.max(0.2, Math.min(1, (depth + 0.85) * 0.65));
        const cr = Math.round(185 * (1 - 0.28) + acc[0] * 255 * 0.28);
        const cg = Math.round(218 * (1 - 0.28) + acc[1] * 255 * 0.28);
        const cb = Math.round(238 * (1 - 0.28) + acc[2] * 255 * 0.28);
        ctx.fillStyle = `rgba(${cr},${cg},${cb},${(0.14 + lit * 0.22).toFixed(3)})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(255,248,236,${(0.28 + lit * 0.48).toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
      ctx.restore();
    }

    renderCanvas3DBottle(ctx, item) {
      const { entry, x, y, z, rx, ry, rz, sc, alpha } = item;
      const spec = entry.spec;
      const p = this.project3D(x, y, z);
      const unit = sc * p.ppm;
      if (unit < 10 || alpha < 0.03) return;

      const rgb = (arr, mul = 1) =>
        `rgb(${Math.min(255, Math.round(arr[0] * 255 * mul))},${Math.min(255, Math.round(arr[1] * 255 * mul))},${Math.min(255, Math.round(arr[2] * 255 * mul))})`;

      // Compute 3D apparent half-width from superellipse rotation angle ry
      const isSquare = spec.profile[2].p > 3.5;
      const absCos = Math.abs(Math.cos(ry));
      const absSin = Math.abs(Math.sin(ry));
      const rotWidthFactor = isSquare ? 0.96 + 0.30 * Math.sin(2 * Math.abs(ry % (PI * 0.5))) : 1.0;

      // Helper to trace bottle silhouette path from spec.profile
      const traceProfile = (prof, xScale = 1, yShift = 0) => {
        ctx.beginPath();
        // Right side bottom -> top
        for (let i = 0; i < prof.length; i++) {
          const px = prof[i].rx * xScale * unit;
          const py = -(prof[i].y + yShift) * unit;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        // Left side top -> bottom
        for (let i = prof.length - 1; i >= 0; i--) {
          const px = -prof[i].rx * xScale * unit;
          const py = -(prof[i].y + yShift) * unit;
          ctx.lineTo(px, py);
        }
        ctx.closePath();
      };

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.sx, p.sy);
      ctx.rotate(-rz);
      // Perspective pitch foreshortening from userRotX
      ctx.scale(1, Math.max(0.84, Math.cos(rx * 0.55)));

      // Soft backlit studio aura behind each bottle
      const halo = ctx.createRadialGradient(0, 0.1 * unit, 0.05 * unit, 0, 0.1 * unit, 1.45 * unit);
      halo.addColorStop(0, `hsla(${spec.hue}, 78%, 55%, 0.28)`);
      halo.addColorStop(0.55, `hsla(${spec.hue}, 70%, 35%, 0.08)`);
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0.1 * unit, 1.45 * unit, 0, TAU);
      ctx.fill();

      // 1. OUTER GLASS SILHOUETTE BASE FILL
      traceProfile(spec.profile, rotWidthFactor);
      const glassGrad = ctx.createLinearGradient(-0.55 * unit, 0, 0.55 * unit, 0);
      glassGrad.addColorStop(0, rgb(spec.glassTintRGB, 1.35));
      glassGrad.addColorStop(0.24, rgb(spec.glassTintRGB, 0.75));
      glassGrad.addColorStop(0.5, rgb(spec.glassTintRGB, 1.1));
      glassGrad.addColorStop(0.82, rgb(spec.glassTintRGB, 0.85));
      glassGrad.addColorStop(1, rgb(spec.glassTintRGB, 1.6));
      ctx.fillStyle = glassGrad;
      ctx.fill();

      // 2. CLIPPED INTERIOR BACKLIT SLOSHING LIQUID
      ctx.save();
      traceProfile(spec.profile, rotWidthFactor * 0.90);
      ctx.clip();

      const sloshTilt = (this.sloshX + this.pourFactor * 0.55) * 0.26 * unit;
      const liqTopPx = -spec.liquidTopY * unit;
      const botPx = -spec.profile[0].y * unit;

      const liqGrad = ctx.createLinearGradient(-0.45 * unit, liqTopPx, 0.45 * unit, botPx);
      liqGrad.addColorStop(0, rgb(spec.liquidGlowRGB, 1.25));
      liqGrad.addColorStop(0.45, rgb(spec.liquidGlowRGB, 0.98));
      liqGrad.addColorStop(0.85, rgb(spec.liquidDarkRGB, 1.18));
      liqGrad.addColorStop(1, rgb(spec.liquidDarkRGB, 0.72));

      ctx.beginPath();
      ctx.moveTo(-0.8 * unit, liqTopPx - sloshTilt);
      ctx.quadraticCurveTo(0, liqTopPx + 0.04 * unit, 0.8 * unit, liqTopPx + sloshTilt);
      ctx.lineTo(0.8 * unit, botPx + 0.2 * unit);
      ctx.lineTo(-0.8 * unit, botPx + 0.2 * unit);
      ctx.closePath();
      ctx.fillStyle = liqGrad;
      ctx.fill();

      // Backlit golden honey core glow
      const coreGlow = ctx.createRadialGradient(0, (liqTopPx + botPx) * 0.5, 0.04 * unit, 0, (liqTopPx + botPx) * 0.5, 0.58 * unit);
      coreGlow.addColorStop(0, `rgba(255, 224, 148, ${spec.id === 'tanqueray' ? 0.26 : 0.44})`);
      coreGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = coreGlow;
      ctx.fillRect(-0.7 * unit, liqTopPx - 0.3 * unit, 1.4 * unit, botPx - liqTopPx + 0.5 * unit);

      // Sloshing Liquid Top Meniscus Rim
      ctx.save();
      ctx.translate(0, liqTopPx);
      ctx.rotate(Math.atan2(sloshTilt * 2, 1.1 * unit));
      ctx.fillStyle = 'rgba(255, 238, 192, 0.52)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.46 * rotWidthFactor * unit, 0.055 * unit, 0, 0, TAU);
      ctx.fill();
      ctx.restore();

      // Heavy glass punt refraction block at bottle bottom
      const puntGrad = ctx.createLinearGradient(0, botPx - 0.26 * unit, 0, botPx);
      puntGrad.addColorStop(0, 'rgba(255, 240, 210, 0.0)');
      puntGrad.addColorStop(0.55, 'rgba(255, 225, 175, 0.32)');
      puntGrad.addColorStop(1, 'rgba(255, 245, 230, 0.52)');
      ctx.fillStyle = puntGrad;
      ctx.fillRect(-0.7 * unit, botPx - 0.26 * unit, 1.4 * unit, 0.28 * unit);

      // 3D SQUARE CHAMFER EDGE HIGHLIGHT LINE (sweeps across body as bottle rotates 360°!)
      if (isSquare) {
        const normAngle = ((ry % (PI * 0.5)) + PI * 0.5) % (PI * 0.5);
        const cornerX = Math.sin(normAngle - PI * 0.25) * 0.56 * rotWidthFactor * unit;
        const cornerGrad = ctx.createLinearGradient(cornerX - 0.08 * unit, 0, cornerX + 0.08 * unit, 0);
        cornerGrad.addColorStop(0, 'rgba(255,255,255,0)');
        cornerGrad.addColorStop(0.45, 'rgba(255,244,218,0.42)');
        cornerGrad.addColorStop(0.55, 'rgba(255,255,255,0.12)');
        cornerGrad.addColorStop(1, 'rgba(0,0,0,0.28)');
        ctx.fillStyle = cornerGrad;
        ctx.fillRect(cornerX - 0.08 * unit, -0.72 * unit, 0.16 * unit, 2.35 * unit);
      }
      ctx.restore();

      // 3. STUDIO SOFTBOX VERTICAL SPECULAR REFLECTIONS ON GLASS WALLS
      ctx.save();
      traceProfile(spec.profile, rotWidthFactor);
      ctx.clip();

      // Left warm honey vertical strip softbox
      const stripL = ctx.createLinearGradient(-0.46 * rotWidthFactor * unit, 0, -0.18 * rotWidthFactor * unit, 0);
      stripL.addColorStop(0, 'rgba(255, 226, 170, 0.58)');
      stripL.addColorStop(0.45, 'rgba(255, 242, 212, 0.28)');
      stripL.addColorStop(1, 'rgba(255, 242, 212, 0)');
      ctx.fillStyle = stripL;
      ctx.fillRect(-0.5 * rotWidthFactor * unit, -1.6 * unit, 0.35 * rotWidthFactor * unit, 3.2 * unit);

      // Right crisp champagne rim softbox
      const stripR = ctx.createLinearGradient(0.24 * rotWidthFactor * unit, 0, 0.48 * rotWidthFactor * unit, 0);
      stripR.addColorStop(0, 'rgba(255, 250, 240, 0)');
      stripR.addColorStop(0.65, 'rgba(255, 248, 232, 0.48)');
      stripR.addColorStop(1, 'rgba(255, 255, 255, 0.72)');
      ctx.fillStyle = stripR;
      ctx.fillRect(0.22 * rotWidthFactor * unit, -1.6 * unit, 0.32 * rotWidthFactor * unit, 3.2 * unit);

      // Shoulder highlight arc
      ctx.fillStyle = 'rgba(255, 248, 232, 0.24)';
      ctx.beginPath();
      ctx.ellipse(-0.14 * unit, -0.52 * unit, 0.18 * unit, 0.08 * unit, -0.4, 0, TAU);
      ctx.fill();

      // Cold condensation sparkle dots for Heineken
      if (spec.frost > 0.2) {
        ctx.fillStyle = 'rgba(232, 255, 240, 0.38)';
        for (let i = 0; i < 42; i++) {
          const dx = (((i * 73) % 100) / 100 - 0.5) * 0.74 * unit;
          const dy = (((i * 41) % 100) / 100 - 0.5) * 2.2 * unit;
          ctx.beginPath();
          ctx.arc(dx, dy, (1 + (i % 3)) * 0.75, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();

      // Outer Fresnel Rim Stroke
      traceProfile(spec.profile, rotWidthFactor);
      ctx.strokeStyle = `rgba(255, 244, 224, ${0.42 + absSin * 0.14})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // 4. RIBBED CAP & METALLIC FOIL CAPSULE
      traceProfile(spec.capProfile, 1.02);
      const capGrad = ctx.createLinearGradient(-0.2 * unit, 0, 0.2 * unit, 0);
      capGrad.addColorStop(0, rgb(spec.capRGB, 0.75));
      capGrad.addColorStop(0.32, rgb(spec.capAccentRGB, 0.95));
      capGrad.addColorStop(0.55, rgb(spec.capRGB, 1.15));
      capGrad.addColorStop(0.86, rgb(spec.capAccentRGB, 1.15));
      capGrad.addColorStop(1, rgb(spec.capRGB, 0.6));
      ctx.fillStyle = capGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 240, 200, 0.45)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Gold tamper collar band
      const capBotY = -spec.capProfile[0].y * unit;
      const capRad = spec.capProfile[0].rx * unit;
      ctx.fillStyle = rgb(spec.capAccentRGB, 1.1);
      ctx.fillRect(-capRad, capBotY - 0.055 * unit, capRad * 2, 0.055 * unit);

      // 5. PERSPECTIVE-FORESHORTENED HIGH-RES LABEL (turns naturally in 3D, hides cleanly on back!)
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      if (cosY > 0.08 && entry.labelCanvas) {
        const lc = spec.labelCfg;
        const lblW = lc.rx * (lc.flatFront ? 1.82 : 1.78) * unit;
        const lblH = (lc.yMax - lc.yMin) * unit;
        const lblCenterY = -((lc.yMin + lc.yMax) * 0.5) * unit;
        // Shift horizontally around bottle cylinder/prism as it turns
        const shiftX = sinY * lc.rx * 0.52 * unit;

        ctx.save();
        traceProfile(spec.profile, rotWidthFactor * 0.99);
        ctx.clip();

        ctx.translate(shiftX, lblCenterY);
        ctx.scale(Math.max(0.06, cosY), 1);
        if (lc.slantDeg) {
          ctx.rotate((-lc.slantDeg * PI) / 180);
        }

        ctx.drawImage(entry.labelCanvas, -lblW * 0.5, -lblH * 0.5, lblW, lblH);

        // Subtle cylindrical studio lighting shade over the turned label
        const shade = ctx.createLinearGradient(-lblW * 0.5, 0, lblW * 0.5, 0);
        shade.addColorStop(0, `rgba(0,0,0,${(0.32 - sinY * 0.14).toFixed(2)})`);
        shade.addColorStop(0.45, 'rgba(255,248,230,0.08)');
        shade.addColorStop(1, `rgba(0,0,0,${(0.28 + sinY * 0.14).toFixed(2)})`);
        ctx.fillStyle = shade;
        ctx.fillRect(-lblW * 0.5, -lblH * 0.5, lblW, lblH);

        ctx.restore();
      }

      // Tanqueray signature crimson shoulder wax medallion when facing front
      if (spec.id === 'tanqueray' && cosY > 0.15) {
        ctx.save();
        ctx.translate(sinY * 0.24 * unit, -0.44 * unit);
        ctx.scale(cosY, 1);
        ctx.fillStyle = '#b92028';
        ctx.beginPath();
        ctx.arc(0, 0, 0.105 * unit, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#efd082';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }

    startLoop() {
      const tick = (now) => {
        const dt = Math.min(0.05, (now - this.lastTs) / 1000);
        this.lastTs = now;

        if (!this.paused) {
          this.time += dt;
        }

        // Smooth spring interpolation for orbital carousel & drag inertia
        this.orbitAngle += (this.targetOrbitAngle - this.orbitAngle) * Math.min(1, dt * 6.5);
        this.userRotY += this.velRotY;
        this.userRotX = Math.max(-0.55, Math.min(0.55, this.userRotX + this.velRotX));
        this.velRotY *= Math.pow(0.08, dt);
        this.velRotX *= Math.pow(0.08, dt);

        // Spring-damped liquid slosh
        this.sloshX *= Math.pow(0.18, dt);
        this.sloshZ *= Math.pow(0.18, dt);
        if (!this.paused) {
          this.sloshX += Math.sin(this.time * 2.1) * 0.008;
        }

        this.pourFactor += ((this.pourMode ? 1 : 0) - this.pourFactor) * Math.min(1, dt * 5.2);
        this.zoomFactor += ((this.zoomMode ? 1 : 0) - this.zoomFactor) * Math.min(1, dt * 5.2);

        // Compute section blending (Hero -> Adega 3D -> Lower Page)
        const heroAnchor = this.getAnchorNDC('#hero-3d-zone');
        const stageAnchor = this.getAnchorNDC('#stage-3d-zone');
        const vh = window.innerHeight || 800;

        let heroVis = 0;
        if (heroAnchor) {
          const r = heroAnchor.rect;
          heroVis = Math.max(0, Math.min(1, (r.bottom - vh * 0.06) / (r.height * 0.72)));
        }

        let stageVis = 0;
        if (stageAnchor) {
          const r = stageAnchor.rect;
          const distFromCenter = Math.abs((r.top + r.height * 0.5) - vh * 0.5);
          stageVis = Math.max(0, Math.min(1, 1 - distFromCenter / (vh * 0.72)));
        }

        const stageBlend = stageVis / Math.max(0.001, heroVis + stageVis);
        const masterVis = Math.max(heroVis, stageVis);

        // Compute world center target
        let centerWorld = [0.7, 0.0];
        const mobile = window.innerWidth < 1024;
        if (heroAnchor && stageAnchor) {
          const heroW = this.ndcToWorld(heroAnchor.cx, heroAnchor.cy, 0.0);
          const stageW = this.ndcToWorld(stageAnchor.cx, stageAnchor.cy, 0.0);
          centerWorld = [
            heroW[0] * (1 - stageBlend) + stageW[0] * stageBlend,
            heroW[1] * (1 - stageBlend) + stageW[1] * stageBlend
          ];
        } else if (heroAnchor) {
          centerWorld = this.ndcToWorld(heroAnchor.cx, heroAnchor.cy, 0.0);
        }

        const baseScale = mobile ? 0.68 : 0.82;
        const floatY = Math.sin(this.time * 1.15) * 0.09;
        const gentleSpin = this.paused ? 0 : Math.sin(this.time * 0.55) * 0.22;
        const iceAccent = BOTTLE_SPECS[this.activeIndex].accentRGB;

        // Build draw lists
        const iceDrawList = [];
        const bottleDrawList = [];

        if (masterVis > 0.02) {
          for (const cube of this.iceCubes) {
            if (cube.extra && !this.extraIce) continue;
            const orbitT = this.time * cube.speed + cube.phase;
            const spread = 0.74 + stageBlend * 0.18;
            iceDrawList.push({
              x: centerWorld[0] + cube.ox * spread * (mobile ? 0.60 : 0.80) + Math.sin(orbitT) * 0.12,
              y: centerWorld[1] + cube.oy * 0.68 + Math.cos(orbitT * 0.9) * 0.13,
              z: cube.oz - 0.5,
              rx: orbitT * 0.5 + this.userRotX * 0.4,
              ry: orbitT * 0.7 + this.userRotY * 0.4,
              sc: cube.scale * baseScale * (0.72 + masterVis * 0.22),
              alpha: masterVis * 0.88,
              accentRGB: iceAccent
            });
          }

          this.bottles.forEach((entry, idx) => {
            const isActive = idx === this.activeIndex;
            const nextIdx = (this.activeIndex + 1) % this.bottles.length;
            const isHeroCompanion = idx === nextIdx;

            // HERO FLOATING DUO (Jack Daniel's + Red Label side-by-side!)
            let hx = centerWorld[0];
            let hy = centerWorld[1] + floatY;
            let hz = 0.35;
            let hrx = 0.08 + this.mouseY * 0.14;
            let hry = -0.22 + gentleSpin + this.mouseX * 0.26;
            let hrz = -0.10;
            let hScale = baseScale * 1.06;
            let hAlpha = 0.0;

            if (isActive) {
              hx = centerWorld[0] - (mobile ? 0.38 : 0.62);
              hy = centerWorld[1] + floatY * 1.05 - 0.02;
              hz = 0.55;
              hrz = -0.09;
              hry = 0.18 + gentleSpin + this.userRotY + this.mouseX * 0.28;
              hrx = 0.07 + this.userRotX + this.mouseY * 0.16;
              hScale = baseScale * 1.12;
              hAlpha = 1.0;
            } else if (isHeroCompanion) {
              hx = centerWorld[0] + (mobile ? 0.46 : 0.78);
              hy = centerWorld[1] - floatY * 0.9 + 0.14;
              hz = -0.35;
              hrz = 0.11;
              hry = -0.30 - gentleSpin * 0.8 + this.userRotY * 0.65 + this.mouseX * 0.2;
              hrx = 0.04 + this.userRotX * 0.55;
              hScale = baseScale * 0.98;
              hAlpha = 0.96;
            } else {
              hx = centerWorld[0] + (idx === 2 ? -2.0 : 2.0);
              hy = centerWorld[1] - 0.35;
              hz = -2.6;
              hAlpha = 0.0;
            }

            // ADEGA 3D ORBITAL CAROUSEL
            const angle = this.orbitAngle + idx * (TAU / this.bottles.length);
            const orbitRadiusX = mobile ? 1.24 : 1.56;
            const orbitRadiusZ = 1.55;
            const ox = centerWorld[0] + Math.sin(angle) * orbitRadiusX;
            const oz = -0.45 + Math.cos(angle) * orbitRadiusZ + (isActive ? this.zoomFactor * 1.15 : 0);
            const frontness = Math.max(0, (Math.cos(angle) + 1) * 0.5);
            const oy = centerWorld[1] + 0.04 + Math.sin(this.time * 1.25 + idx * 1.4) * 0.06 - (1 - frontness) * 0.10;
            const oScale = baseScale * (0.62 + frontness * 0.40 + (isActive ? this.zoomFactor * 0.12 : 0));
            const ory = isActive
              ? this.userRotY + gentleSpin * 0.7 + this.mouseX * 0.22
              : -Math.sin(angle) * 0.45 + this.time * 0.25;
            const orx = isActive ? this.userRotX + this.mouseY * 0.14 : 0.06;
            const orz = isActive ? -this.pourFactor * 0.56 : -Math.sin(angle) * 0.08;
            const oAlpha = 0.24 + frontness * 0.76;

            bottleDrawList.push({
              entry,
              x: hx * (1 - stageBlend) + ox * stageBlend,
              y: hy * (1 - stageBlend) + oy * stageBlend,
              z: hz * (1 - stageBlend) + oz * stageBlend,
              rx: hrx * (1 - stageBlend) + orx * stageBlend,
              ry: hry * (1 - stageBlend) + ory * stageBlend,
              rz: hrz * (1 - stageBlend) + orz * stageBlend,
              sc: hScale * (1 - stageBlend) + oScale * stageBlend,
              alpha: (hAlpha * (1 - stageBlend) + oAlpha * stageBlend) * masterVis
            });
          });
        }

        // Dispatch to WebGL or 3D-Projected Canvas2D Engine
        if (this.gl) {
          const gl = this.gl;
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          gl.useProgram(this.prog);
          gl.uniformMatrix4fv(this.loc.uProj, false, this.viewProjMat);
          gl.uniform3fv(this.loc.uCamPos, this.camPos);
          gl.uniform1f(this.loc.uTime, this.time);
          gl.uniform2f(this.loc.uSlosh, this.sloshX + this.pourFactor * 0.55, this.sloshZ);

          if (masterVis > 0.02) {
            gl.depthMask(false);
            for (const c of iceDrawList) {
              Mat4.identity(this.modelMat);
              Mat4.translate(this.modelMat, c.x, c.y, c.z);
              Mat4.rotateY(this.modelMat, c.ry);
              Mat4.rotateX(this.modelMat, c.rx);
              Mat4.scale(this.modelMat, c.sc, c.sc, c.sc);
              this.drawMesh(this.iceMesh, 4, [0.8, 0.9, 1.0], c.accentRGB, c.alpha, 0, null, 0);
            }
            gl.depthMask(true);

            bottleDrawList.sort((a, b) => a.z - b.z);
            for (const b of bottleDrawList) {
              if (b.alpha > 0.03) {
                this.renderBottle(b.entry, b.x, b.y, b.z, b.rx, b.ry, b.rz, b.sc, b.alpha);
              }
            }
          }
        } else if (this.ctx2d) {
          const ctx = this.ctx2d;
          ctx.setTransform(this.dpr || 1, 0, 0, this.dpr || 1, 0, 0);
          ctx.clearRect(0, 0, this.vw || window.innerWidth, this.vh || window.innerHeight);

          if (masterVis > 0.02) {
            // Unified depth-sorted Painter's algorithm across ice cubes + bottles
            const combined = [
              ...iceDrawList.map((d) => ({ kind: 'ice', z: d.z, d })),
              ...bottleDrawList.filter((b) => b.alpha > 0.03).map((d) => ({ kind: 'bottle', z: d.z, d }))
            ];
            combined.sort((a, b) => a.z - b.z);
            for (const obj of combined) {
              if (obj.kind === 'ice') this.renderCanvas3DIce(ctx, obj.d);
              else this.renderCanvas3DBottle(ctx, obj.d);
            }
          }
        }

        if (typeof this.onAngleTick === 'function') {
          const deg = Math.round((((this.userRotY * 180) / PI) % 360 + 360) % 360);
          this.onAngleTick(deg);
        }

        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  window.PointVipBottles = BOTTLE_SPECS;
  window.PointVipScene3D = PointVipScene3D;
})();
