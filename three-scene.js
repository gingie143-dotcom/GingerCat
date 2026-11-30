(function () {
  "use strict";

  function initRealisticTropical3D() {
    if (typeof window.THREE === "undefined") {
      return;
    }

    const canvas = document.getElementById("khao-lak-3d");
    if (!canvas) {
      return;
    }

    const THREE = window.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: false,
        antialias: true,
        powerPreference: "high-performance"
      });
    } catch (e) {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy() || 4, 16);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xD7EDF2, 0.0062);

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      280
    );
    camera.position.set(-2.2, 4.7, 15.8);

    const sunDir = new THREE.Vector3(0.42, 0.25, -0.87).normalize();

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xFFF6DF, 0x3A8E8C, 1.18);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xFFE7B3, 2.25);
    sunLight.position.copy(sunDir).multiplyScalar(38);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 4;
    sunLight.shadow.camera.far = 95;
    sunLight.shadow.camera.left = -24;
    sunLight.shadow.camera.right = 24;
    sunLight.shadow.camera.top = 24;
    sunLight.shadow.camera.bottom = -24;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const warmFill = new THREE.DirectionalLight(0xFFD6A0, 0.48);
    warmFill.position.set(-14, 8, 18);
    scene.add(warmFill);

    const cafeGlow = new THREE.PointLight(0xFF9F45, 3.0, 16, 1.4);
    cafeGlow.position.set(3.1, 2.0, 2.2);
    scene.add(cafeGlow);

    // =========================================================================
    // High-Resolution Procedural Textures
    // =========================================================================
    function makeTex(cnv, isColor, repeatX, repeatY) {
      const tex = new THREE.CanvasTexture(cnv);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      if (repeatX && repeatY) {
        tex.repeat.set(repeatX, repeatY);
      }
      if (isColor && THREE.SRGBColorSpace) {
        tex.colorSpace = THREE.SRGBColorSpace;
      }
      tex.anisotropy = maxAniso;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      return tex;
    }

    function createSandAndGrassDetailTexture() {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 512; y += 3) {
        const wave = Math.sin(y * 0.14) * 6;
        ctx.fillStyle = wave > 0 ? "rgba(235, 224, 206, 0.24)" : "rgba(255, 252, 245, 0.24)";
        ctx.fillRect(0, y, 512, 2);
      }
      for (let i = 0; i < 6500; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        ctx.fillStyle = Math.random() > 0.5 ? "rgba(180,155,120,0.14)" : "rgba(255,255,255,0.22)";
        ctx.fillRect(x, y, 2, 2);
      }
      return makeTex(c, false, 16, 12);
    }

    function createTeakWoodTexture() {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#B88150";
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 8; i++) {
        const y = i * 64;
        ctx.fillStyle = i % 2 === 0 ? "#C18957" : "#AE7746";
        ctx.fillRect(0, y, 512, 62);
        ctx.fillStyle = "rgba(75, 44, 32, 0.36)";
        ctx.fillRect(0, y + 62, 512, 2);
      }
      for (let g = 0; g < 350; g++) {
        const y = Math.random() * 512;
        const w = 80 + Math.random() * 320;
        const x = Math.random() * 512;
        ctx.fillStyle = Math.random() > 0.45 ? "rgba(88, 52, 28, 0.10)" : "rgba(245, 210, 165, 0.10)";
        ctx.fillRect(x, y, w, 1.5);
      }
      return makeTex(c, true, 2, 2);
    }

    function createBarkTexture() {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#7D5B42";
      ctx.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 512; y += 16) {
        const grad = ctx.createLinearGradient(0, y, 0, y + 16);
        grad.addColorStop(0, "rgba(55, 36, 22, 0.45)");
        grad.addColorStop(0.35, "rgba(150, 118, 88, 0.22)");
        grad.addColorStop(1, "rgba(92, 65, 45, 0.12)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, y, 512, 16);
      }
      return makeTex(c, true, 1, 5);
    }

    function createPalmFrondTexture() {
      const c = document.createElement("canvas");
      c.width = 1024;
      c.height = 512;
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 1024, 512);

      const midY = 256;
      const pairs = 46;
      for (let i = 1; i <= pairs; i++) {
        const t = i / (pairs + 1);
        const baseX = 24 + t * 965;
        const archOffset = Math.sin(t * Math.PI) * 14;
        const cy = midY - archOffset * 0.15;
        const lenProfile = Math.sin(Math.pow(t, 0.72) * Math.PI);
        const leafLen = 42 + lenProfile * 188;
        const sweep = 78 + t * 48;

        [-1, 1].forEach((side) => {
          const tipX = Math.min(baseX + sweep, 1018);
          const tipY = cy + side * leafLen;
          const cp1x = baseX + sweep * 0.28;
          const cp1y = cy + side * (leafLen * 0.56);
          const cp2x = baseX + sweep * 0.72;
          const cp2y = cy + side * (leafLen * 0.92);
          const width = (6.8 - t * 2.5) * (0.85 + 0.3 * lenProfile);

          const grad = ctx.createLinearGradient(baseX, cy, tipX, tipY);
          grad.addColorStop(0, "#2D6A2E");
          grad.addColorStop(0.55, "#4E963C");
          grad.addColorStop(1, "#82BE4D");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(baseX - width * 0.5, cy);
          ctx.bezierCurveTo(cp1x - width * 0.7, cp1y, cp2x - width * 0.35, cp2y, tipX, tipY);
          ctx.bezierCurveTo(cp2x + width * 0.35, cp2y, cp1x + width * 0.7, cp1y, baseX + width * 0.5, cy);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = "rgba(205, 238, 130, 0.35)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(baseX, cy);
          ctx.quadraticCurveTo(cp1x, cp1y, tipX, tipY);
          ctx.stroke();
        });
      }

      const stemGrad = ctx.createLinearGradient(0, midY, 1000, midY);
      stemGrad.addColorStop(0, "#5C7D34");
      stemGrad.addColorStop(0.6, "#78A13E");
      stemGrad.addColorStop(1, "#95B84B");
      ctx.fillStyle = stemGrad;
      ctx.beginPath();
      ctx.moveTo(8, midY - 7);
      ctx.lineTo(1006, midY - 1.5);
      ctx.lineTo(1006, midY + 1.5);
      ctx.lineTo(8, midY + 7);
      ctx.closePath();
      ctx.fill();

      const tex = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace) {
        tex.colorSpace = THREE.SRGBColorSpace;
      }
      tex.anisotropy = maxAniso;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      return tex;
    }

    function createBakeryInteriorTexture() {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext("2d");

      const bg = ctx.createLinearGradient(0, 0, 0, 512);
      bg.addColorStop(0, "#5F3A25");
      bg.addColorStop(0.35, "#D9924A");
      bg.addColorStop(1, "#8A5432");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 512);

      [120, 256, 392].forEach((lx) => {
        ctx.strokeStyle = "#2E1C12";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, 105);
        ctx.stroke();

        const glow = ctx.createRadialGradient(lx, 125, 8, lx, 125, 110);
        glow.addColorStop(0, "rgba(255, 245, 195, 0.95)");
        glow.addColorStop(0.4, "rgba(255, 195, 95, 0.45)");
        glow.addColorStop(1, "rgba(255, 175, 70, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, 125, 110, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#FFF2C8";
        ctx.beginPath();
        ctx.arc(lx, 120, 14, 0, Math.PI * 2);
        ctx.fill();
      });

      [215, 315].forEach((sy) => {
        ctx.fillStyle = "#5C351E";
        ctx.fillRect(36, sy, 440, 14);
        for (let b = 55; b < 440; b += 58) {
          ctx.fillStyle = "#E89C48";
          ctx.beginPath();
          ctx.ellipse(b + 20, sy - 10, 22, 13, 0, Math.PI, 0);
          ctx.fill();
          ctx.fillStyle = "#F7C474";
          ctx.fillRect(b + 8, sy - 14, 24, 4);
        }
      });

      ctx.fillStyle = "#4B2C20";
      ctx.fillRect(0, 395, 512, 117);
      ctx.fillStyle = "#CFA06B";
      ctx.fillRect(0, 385, 512, 14);

      const tex = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace) {
        tex.colorSpace = THREE.SRGBColorSpace;
      }
      tex.anisotropy = maxAniso;
      return tex;
    }

    function createSignboardTexture() {
      const c = document.createElement("canvas");
      c.width = 1280;
      c.height = 288;
      const ctx = c.getContext("2d");

      // Warm cream signboard background + subtle outer espresso frame
      ctx.fillStyle = "#FFF5E3";
      ctx.fillRect(0, 0, 1280, 288);
      ctx.strokeStyle = "#4B2C20";
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, 1260, 268);

      // Left seal frame ring placeholder (real seal disc overlaps cleanly at left)
      ctx.fillStyle = "#FFF5E3";
      ctx.beginPath();
      ctx.arc(146, 144, 102, 0, Math.PI * 2);
      ctx.fill();

      // Bold large English brand sign text
      ctx.fillStyle = "#4B2C20";
      ctx.font = "700 124px 'PT Serif', Georgia, serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("GINGER CAT", 282, 124);

      // Warm ginger divider line + subtitle
      ctx.fillStyle = "#D96B26";
      ctx.fillRect(284, 192, 890, 6);

      ctx.fillStyle = "#A63724";
      ctx.font = "700 38px 'PT Sans', Arial, sans-serif";
      ctx.fillText("BAKERY  •  CAFE  •  DELI", 284, 236);

      const tex = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace) {
        tex.colorSpace = THREE.SRGBColorSpace;
      }
      tex.anisotropy = maxAniso;
      tex.needsUpdate = true;
      return tex;
    }

    function createUmbrellaStripeTexture() {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 256;
      const ctx = c.getContext("2d");
      const stripes = 12;
      const sw = 512 / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#D96B26" : "#FFF3DF";
        ctx.fillRect(i * sw, 0, sw + 1, 256);
      }
      return makeTex(c, true, 1, 1);
    }

    function createThatchTexture() {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#B68F4D";
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2400; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        ctx.strokeStyle = Math.random() > 0.5 ? "rgba(110,78,34,0.38)" : "rgba(225,195,125,0.32)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (Math.random() - 0.5) * 6, y + 26);
        ctx.stroke();
      }
      return makeTex(c, true, 3, 2);
    }

    function createBokehTexture() {
      const c = document.createElement("canvas");
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext("2d");
      const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
      g.addColorStop(0, "rgba(255, 248, 210, 0.95)");
      g.addColorStop(0.35, "rgba(255, 226, 145, 0.45)");
      g.addColorStop(1, "rgba(255, 226, 145, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      const tex = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace) {
        tex.colorSpace = THREE.SRGBColorSpace;
      }
      return tex;
    }

    // =========================================================================
    // Unified Shoreline & Terrain Elevation Functions (Sea NEVER enters Land)
    // =========================================================================
    function getShoreZ(x) {
      return -10.5 + Math.sin(x * 0.12) * 1.3 + Math.cos(x * 0.06) * 0.8;
    }

    function getTerrainY(x, z) {
      const shoreZ = getShoreZ(x);
      const distFromSea = z - shoreZ;
      if (distFromSea < 0) {
        return -0.38 + distFromSea * 0.16;
      }
      // Smooth sandy beach rise from shore (dist=0 -> -0.38) to promenade edge (z=-2.2 -> +0.34)
      const beachSpan = Math.max(-2.2 - shoreZ, 2.0);
      const tBeach = THREE.MathUtils.clamp(distFromSea / beachSpan, 0, 1);
      const beachY = -0.38 + tBeach * 0.72;

      // Promenade & inland cafe terrace shelf rises gently onto dry solid level (y = 0.46)
      const terraceBlend = THREE.MathUtils.smoothstep(z, -2.5, -0.6);
      return THREE.MathUtils.lerp(beachY, 0.46, terraceBlend);
    }

    // =========================================================================
    // 1. Custom GLSL Sky Dome (Crisp Cumulus Clouds & Solar Glow)
    // =========================================================================
    const skyUniforms = {
      uTime: { value: 0 },
      uSunDir: { value: sunDir }
    };

    const skyMat = new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: [
        "varying vec3 vWorldPos;",
        "void main() {",
        "  vec4 wp = modelMatrix * vec4(position, 1.0);",
        "  vWorldPos = wp.xyz;",
        "  gl_Position = projectionMatrix * viewMatrix * wp;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "precision highp float;",
        "uniform float uTime;",
        "uniform vec3 uSunDir;",
        "varying vec3 vWorldPos;",
        "",
        "float hash(vec2 p) {",
        "  p = fract(p * vec2(123.34, 456.21));",
        "  p += dot(p, p + 45.32);",
        "  return fract(p.x * p.y);",
        "}",
        "",
        "float noise(vec2 p) {",
        "  vec2 i = floor(p);",
        "  vec2 f = fract(p);",
        "  vec2 u = f * f * (3.0 - 2.0 * f);",
        "  float a = hash(i);",
        "  float b = hash(i + vec2(1.0, 0.0));",
        "  float c = hash(i + vec2(0.0, 1.0));",
        "  float d = hash(i + vec2(1.0, 1.0));",
        "  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);",
        "}",
        "",
        "float fbm(vec2 p) {",
        "  float v = 0.0;",
        "  float a = 0.5;",
        "  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);",
        "  for (int i = 0; i < 5; i++) {",
        "    v += a * noise(p);",
        "    p = rot * p * 2.04;",
        "    a *= 0.5;",
        "  }",
        "  return v;",
        "}",
        "",
        "void main() {",
        "  vec3 dir = normalize(vWorldPos - cameraPosition);",
        "  float h = clamp(dir.y, 0.0, 1.0);",
        "",
        "  vec3 zenithCol = vec3(0.14, 0.54, 0.85);",
        "  vec3 midCol = vec3(0.42, 0.79, 0.92);",
        "  vec3 horizonCol = vec3(0.89, 0.94, 0.94);",
        "  vec3 col = mix(horizonCol, midCol, smoothstep(0.0, 0.26, h));",
        "  col = mix(col, zenithCol, smoothstep(0.20, 0.80, h));",
        "",
        "  float sunCos = max(dot(dir, normalize(uSunDir)), 0.0);",
        "  col += vec3(1.0, 0.88, 0.65) * pow(sunCos, 8.0) * 0.24;",
        "  col += vec3(1.0, 0.92, 0.72) * pow(sunCos, 46.0) * 0.44;",
        "  col += vec3(1.0, 0.98, 0.90) * smoothstep(0.9968, 0.9993, sunCos) * 1.45;",
        "",
        "  if (dir.y > 0.025) {",
        "    vec2 cloudUV = dir.xz / (dir.y + 0.14) * 1.15;",
        "    cloudUV += vec2(uTime * 0.014, uTime * 0.005);",
        "    float c = fbm(cloudUV);",
        "    float cloudDensity = smoothstep(0.47, 0.76, c);",
        "    float horizonFade = smoothstep(0.03, 0.20, dir.y);",
        "    cloudDensity *= horizonFade * 0.90;",
        "    vec3 cloudShadow = vec3(0.76, 0.85, 0.92);",
        "    vec3 cloudBright = mix(vec3(0.98, 0.98, 1.0), vec3(1.0, 0.95, 0.84), pow(sunCos, 3.0) * 0.55);",
        "    vec3 cloudCol = mix(cloudShadow, cloudBright, smoothstep(0.45, 0.72, c));",
        "    col = mix(col, cloudCol, cloudDensity);",
        "  }",
        "",
        "  gl_FragColor = vec4(col, 1.0);",
        "}"
      ].join("\n")
    });

    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(170, 48, 32), skyMat);
    scene.add(skyDome);

    // =========================================================================
    // 2. Custom GLSL Andaman Sea Shader (Strictly Bounded Offshore at shoreCurve)
    // =========================================================================
    const seaUniforms = {
      uTime: { value: 0 },
      uSunDir: { value: sunDir },
      uFogColor: { value: new THREE.Color(0xD7EDF2) },
      uFogDensity: { value: 0.0062 }
    };

    const seaGeo = new THREE.PlaneGeometry(260, 140, 180, 110);
    seaGeo.rotateX(-Math.PI / 2);

    const seaMat = new THREE.ShaderMaterial({
      uniforms: seaUniforms,
      transparent: true,
      vertexShader: [
        "uniform float uTime;",
        "varying vec3 vWorldPos;",
        "",
        "void main() {",
        "  vec4 wp = modelMatrix * vec4(position, 1.0);",
        "  float w1 = sin(wp.x * 0.22 + wp.z * 0.45 + uTime * 1.35) * 0.12;",
        "  float w2 = cos(wp.x * 0.14 - wp.z * 0.32 + uTime * 1.05) * 0.10;",
        "  float w3 = sin(wp.z * 0.65 + uTime * 1.75) * 0.05;",
        "  wp.y += w1 + w2 + w3;",
        "  vWorldPos = wp.xyz;",
        "  gl_Position = projectionMatrix * viewMatrix * wp;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "precision highp float;",
        "uniform float uTime;",
        "uniform vec3 uSunDir;",
        "uniform vec3 uFogColor;",
        "uniform float uFogDensity;",
        "varying vec3 vWorldPos;",
        "",
        "float waveHeight(vec2 p, float t) {",
        "  float h = 0.0;",
        "  h += sin(p.x * 1.15 + p.y * 0.85 + t * 1.8) * 0.035;",
        "  h += cos(p.x * 2.1 - p.y * 1.7 + t * 2.2) * 0.022;",
        "  h += sin(p.x * 4.3 + p.y * 3.8 - t * 2.7) * 0.011;",
        "  h += cos(p.x * 8.2 - p.y * 7.5 + t * 3.4) * 0.005;",
        "  return h;",
        "}",
        "",
        "float hash2(vec2 p) {",
        "  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);",
        "}",
        "",
        "float noise2(vec2 p) {",
        "  vec2 i = floor(p);",
        "  vec2 f = fract(p);",
        "  vec2 u = f * f * (3.0 - 2.0 * f);",
        "  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x),",
        "             mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x), u.y);",
        "}",
        "",
        "void main() {",
        "  float shoreCurve = -10.5 + sin(vWorldPos.x * 0.12) * 1.3 + cos(vWorldPos.x * 0.06) * 0.8;",
        "  float waveReach = shoreCurve + 0.55 + sin(uTime * 1.25) * 0.45;",
        "  if (vWorldPos.z > waveReach + 0.35) discard;",
        "",
        "  vec2 p = vWorldPos.xz;",
        "  float eps = 0.09;",
        "  float hC = waveHeight(p, uTime);",
        "  float hX = waveHeight(p + vec2(eps, 0.0), uTime);",
        "  float hZ = waveHeight(p + vec2(0.0, eps), uTime);",
        "  vec3 N = normalize(vec3((hC - hX) / eps, 1.0, (hC - hZ) / eps));",
        "  vec3 V = normalize(cameraPosition - vWorldPos);",
        "  vec3 L = normalize(uSunDir);",
        "",
        "  float distOffshore = max(shoreCurve - vWorldPos.z, 0.0);",
        "  float depthNorm = clamp(distOffshore / 26.0, 0.0, 1.0);",
        "  vec3 shallowCol = vec3(0.24, 0.84, 0.81);",
        "  vec3 midSeaCol = vec3(0.05, 0.56, 0.66);",
        "  vec3 deepCol = vec3(0.04, 0.34, 0.50);",
        "  vec3 waterBase = mix(shallowCol, midSeaCol, smoothstep(0.0, 0.40, depthNorm));",
        "  waterBase = mix(waterBase, deepCol, smoothstep(0.40, 1.0, depthNorm));",
        "",
        "  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.6);",
        "  vec3 skyRef = mix(vec3(0.68, 0.89, 0.95), vec3(0.99, 0.91, 0.78), pow(max(dot(reflect(-V, N), L), 0.0), 4.0));",
        "  vec3 col = mix(waterBase, skyRef, clamp(fresnel * 0.82, 0.08, 0.84));",
        "",
        "  vec3 H = normalize(L + V);",
        "  float specSharp = pow(max(dot(N, H), 0.0), 220.0);",
        "  float specGlow = pow(max(dot(N, H), 0.0), 32.0);",
        "  col += vec3(1.0, 0.94, 0.78) * (specSharp * 1.4 + specGlow * 0.22);",
        "",
        "  float foamDist = abs(vWorldPos.z - waveReach);",
        "  float foamNoise = noise2(p * 2.0 + vec2(uTime * 0.24, -uTime * 0.34));",
        "  float foamMask = smoothstep(1.35, 0.05, foamDist) * smoothstep(0.28, 0.76, foamNoise + 0.18);",
        "  col = mix(col, vec3(0.98, 0.99, 1.0), foamMask * 0.88);",
        "",
        "  float dist = length(cameraPosition - vWorldPos);",
        "  float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));",
        "  col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));",
        "",
        "  float edgeFade = smoothstep(waveReach + 0.35, waveReach - 0.55, vWorldPos.z);",
        "  float alpha = mix(0.75, 0.98, smoothstep(0.0, 0.16, depthNorm)) * edgeFade;",
        "  gl_FragColor = vec4(col, alpha);",
        "}"
      ].join("\n")
    });

    const seaMesh = new THREE.Mesh(seaGeo, seaMat);
    seaMesh.position.set(0, -0.36, -72);
    scene.add(seaMesh);

    // =========================================================================
    // 3. Wide Golden Khao Lak Beach + Coastal Promenade Ground
    // =========================================================================
    const terrainDetailMap = createSandAndGrassDetailTexture();
    const terrainGeo = new THREE.PlaneGeometry(120, 66, 140, 88);
    terrainGeo.rotateX(-Math.PI / 2);

    const tPos = terrainGeo.attributes.position;
    const tColors = new Float32Array(tPos.count * 3);
    const colWetSand = new THREE.Color(0xC69A61);
    const colGoldenSand = new THREE.Color(0xF6DBA6);
    const colGrass = new THREE.Color(0x5E8F49);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < tPos.count; i++) {
      const x = tPos.getX(i);
      const z = tPos.getZ(i) + 2.0; // Span roughly z = -31 .. +35
      tPos.setZ(i, z);

      const y = getTerrainY(x, z);
      tPos.setY(i, y);

      const shoreZ = getShoreZ(x);
      const distFromSea = z - shoreZ;

      // Wet shoreline sand -> wide dry golden beach -> patchy coastal grass inland behind boardwalk
      const dryMix = THREE.MathUtils.smoothstep(distFromSea, -0.2, 2.5);
      // Grass starts inland past boardwalk (z > -1.0), leaving golden sandy borders on far flanks
      const flankSand = THREE.MathUtils.smoothstep(Math.abs(x), 8.5, 16.5);
      const grassZone = THREE.MathUtils.smoothstep(z, -1.6, 0.2) * (1.0 - flankSand * 0.72);

      tmpCol.copy(colWetSand).lerp(colGoldenSand, dryMix);
      tmpCol.lerp(colGrass, grassZone);
      tColors[i * 3] = tmpCol.r;
      tColors[i * 3 + 1] = tmpCol.g;
      tColors[i * 3 + 2] = tmpCol.b;
    }

    terrainGeo.setAttribute("color", new THREE.BufferAttribute(tColors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: terrainDetailMap,
      bumpMap: terrainDetailMap,
      bumpScale: 0.035,
      roughness: 0.88,
      metalness: 0.02
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    // Distant smooth Phang Nga tropical headlands far across the bay
    const headlandMat = new THREE.MeshStandardMaterial({
      color: 0x457C73,
      roughness: 0.92
    });
    function createSmoothHeadland(x, y, z, rx, ry, rz) {
      const geo = new THREE.SphereGeometry(1, 32, 20);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const n = 1 + 0.16 * Math.sin(vx * 3.1 + vz * 2.7) + 0.12 * Math.cos(vy * 4.2 + vx * 2.0);
        pos.setXYZ(i, vx * rx * n, Math.max(vy * ry * n, -0.2), vz * rz * n);
      }
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, headlandMat);
      mesh.position.set(x, y, z);
      scene.add(mesh);
    }
    createSmoothHeadland(-38, -0.4, -52, 16, 8.2, 9);
    createSmoothHeadland(-23, -0.5, -50, 12, 5.5, 8);
    createSmoothHeadland(36, -0.4, -54, 18, 8.5, 10);

    // Smooth granite beach boulders cleanly resting on the golden sand
    const boulderMat = new THREE.MeshStandardMaterial({
      color: 0x9C8974,
      bumpMap: terrainDetailMap,
      bumpScale: 0.04,
      roughness: 0.84
    });
    [
      [-10.4, -7.8, 0.78, 0.46, 0.62],
      [-11.3, -7.2, 0.48, 0.34, 0.44],
      [11.4, -8.2, 0.84, 0.52, 0.68]
    ].forEach((b) => {
      const g = new THREE.IcosahedronGeometry(1, 3);
      const bp = g.attributes.position;
      for (let i = 0; i < bp.count; i++) {
        const vx = bp.getX(i);
        const vy = bp.getY(i);
        const vz = bp.getZ(i);
        const warp = 1 + 0.12 * Math.sin(vx * 3.5 + vy * 2.5);
        bp.setXYZ(i, vx * b[2] * warp, vy * b[3] * warp, vz * b[4] * warp);
      }
      g.computeVertexNormals();
      const mesh = new THREE.Mesh(g, boulderMat);
      mesh.position.set(b[0], getTerrainY(b[0], b[1]) + b[3] * 0.35, b[1]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
    });

    // =========================================================================
    // 4. Shared Materials & Coastal Infrastructure (Boardwalk, Beach Props, Hut)
    // =========================================================================
    const woodTex = createTeakWoodTexture();
    const barkTex = createBarkTexture();
    const interiorTex = createBakeryInteriorTexture();
    const signboardTex = createSignboardTexture();
    const umbrellaTex = createUmbrellaStripeTexture();
    const thatchTex = createThatchTexture();
    const frondTex = createPalmFrondTexture();

    const deckMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      bumpMap: woodTex,
      bumpScale: 0.02,
      roughness: 0.74
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
      color: 0x6F462A,
      map: woodTex,
      roughness: 0.78
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x261E1B,
      roughness: 0.42,
      metalness: 0.45
    });
    const frondMat = new THREE.MeshStandardMaterial({
      map: frondTex,
      transparent: true,
      alphaTest: 0.24,
      roughness: 0.45,
      metalness: 0.05,
      side: THREE.DoubleSide
    });

    // 4A. Wooden Beachfront Boardwalk & Railing + Steps Down to the Golden Beach
    const boardwalkGroup = new THREE.Group();
    const boardwalkDeck = new THREE.Mesh(new THREE.BoxGeometry(24, 0.16, 1.55), deckMat);
    boardwalkDeck.position.set(1.0, 0.48, -1.65);
    boardwalkDeck.castShadow = true;
    boardwalkDeck.receiveShadow = true;
    boardwalkGroup.add(boardwalkDeck);

    // Timber beachfront handrail posts + top rail overlooking the sand & sea
    const railMat = new THREE.MeshStandardMaterial({ color: 0x8F5E39, roughness: 0.78 });
    for (let px = -10; px <= 12; px += 2.2) {
      if (px > -4.6 && px < -1.8) continue; // Opening for wooden stairs down to beach
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.78, 0.11), railMat);
      post.position.set(px, 0.88, -2.35);
      post.castShadow = true;
      boardwalkGroup.add(post);
    }
    const leftRail = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.08, 0.1), railMat);
    leftRail.position.set(-7.3, 1.24, -2.35);
    leftRail.castShadow = true;
    boardwalkGroup.add(leftRail);

    const rightRail = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.08, 0.1), railMat);
    rightRail.position.set(5.4, 1.24, -2.35);
    rightRail.castShadow = true;
    boardwalkGroup.add(rightRail);

    // Wooden beach stairs descending from boardwalk (-1.65) onto golden sand (-3.8)
    for (let st = 0; st < 4; st++) {
      const stair = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.56), deckMat);
      stair.position.set(-3.2, 0.42 - st * 0.14, -2.42 - st * 0.46);
      stair.castShadow = true;
      stair.receiveShadow = true;
      boardwalkGroup.add(stair);
    }

    // Warm pathway stone tiles leading across garden toward Ginger Cat porch
    const stoneTileMat = new THREE.MeshStandardMaterial({
      color: 0xE6D3B5,
      bumpMap: terrainDetailMap,
      bumpScale: 0.03,
      roughness: 0.88
    });
    for (let sp = 0; sp < 7; sp++) {
      const stX = -2.2 + sp * 0.75;
      const stZ = 5.4 - sp * 0.45;
      const tile = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.07, 16), stoneTileMat);
      tile.scale.set(1.25, 1, 0.85);
      tile.position.set(stX, getTerrainY(stX, stZ) + 0.035, stZ);
      tile.receiveShadow = true;
      boardwalkGroup.add(tile);
    }

    // Warm Glowing Coastal Pathway Lantern Bollards
    const lanternGlowMat = new THREE.MeshStandardMaterial({
      color: 0xFFF2C6,
      emissive: new THREE.Color(0xFFB347),
      emissiveIntensity: 1.4,
      roughness: 0.3
    });
    [
      [-3.5, 4.9],
      [-0.8, 3.6],
      [-5.2, -1.05],
      [7.6, -1.05]
    ].forEach((lp) => {
      const ly = getTerrainY(lp[0], lp[1]);
      const basePost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.14), darkWoodMat);
      basePost.position.set(lp[0], ly + 0.31, lp[1]);
      basePost.castShadow = true;
      boardwalkGroup.add(basePost);

      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.11), lanternGlowMat);
      lamp.position.set(lp[0], ly + 0.68, lp[1]);
      boardwalkGroup.add(lamp);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.08, 4), frameMat);
      cap.position.set(lp[0], ly + 0.80, lp[1]);
      cap.rotation.y = Math.PI / 4;
      boardwalkGroup.add(cap);
    });
    scene.add(boardwalkGroup);

    // 4B. Golden Beach Loungers, Beach Parasol & Surfboard Rack down on the Sand
    const beachPropsGroup = new THREE.Group();
    function createBeachLounger(x, z, rotY) {
      const g = new THREE.Group();
      const y = getTerrainY(x, z);
      g.position.set(x, y + 0.02, z);
      g.rotation.y = rotY;

      const base = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.12, 1.85), deckMat);
      base.position.set(0, 0.18, 0);
      base.castShadow = true;
      g.add(base);

      const cushionMat = new THREE.MeshStandardMaterial({ color: 0xFFF5E6, roughness: 0.85 });
      const matSeat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 1.25), cushionMat);
      matSeat.position.set(0, 0.27, 0.25);
      g.add(matSeat);

      const matBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.68), cushionMat);
      matBack.position.set(0, 0.44, -0.58);
      matBack.rotation.x = 0.55;
      g.add(matBack);

      const pillow = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.07, 0.22),
        new THREE.MeshStandardMaterial({ color: 0xD96B26, roughness: 0.75 })
      );
      pillow.position.set(0, 0.55, -0.74);
      pillow.rotation.x = 0.55;
      g.add(pillow);

      beachPropsGroup.add(g);
    }

    createBeachLounger(-5.6, -5.5, 0.22);
    createBeachLounger(-4.2, -5.8, 0.16);

    // Parasol between the two beach loungers
    const pX = -4.9;
    const pZ = -5.6;
    const pY = getTerrainY(pX, pZ);
    const beachUmbrellaPts = [
      new THREE.Vector2(0.0, 0.55),
      new THREE.Vector2(0.4, 0.48),
      new THREE.Vector2(0.95, 0.28),
      new THREE.Vector2(1.18, 0.04)
    ];
    const beachUmbrella = new THREE.Mesh(
      new THREE.LatheGeometry(beachUmbrellaPts, 32),
      new THREE.MeshStandardMaterial({ map: umbrellaTex, roughness: 0.7, side: THREE.DoubleSide })
    );
    beachUmbrella.position.set(pX, pY + 1.85, pZ);
    beachUmbrella.castShadow = true;
    beachPropsGroup.add(beachUmbrella);

    const beachUmbrellaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.25, 12), deckMat);
    beachUmbrellaPole.position.set(pX, pY + 1.1, pZ);
    beachUmbrellaPole.castShadow = true;
    beachPropsGroup.add(beachUmbrellaPole);

    // Colorful Surfboards stuck neatly in the golden sand
    [
      [-7.8, -5.4, 0x15B5C0, 0.18, -0.1],
      [-7.2, -5.7, 0xD96B26, -0.14, 0.08]
    ].forEach((sb) => {
      const sy = getTerrainY(sb[0], sb[1]);
      const boardGeo = new THREE.CapsuleGeometry(0.24, 1.55, 8, 16);
      const board = new THREE.Mesh(
        boardGeo,
        new THREE.MeshStandardMaterial({ color: sb[2], roughness: 0.3, metalness: 0.1 })
      );
      board.scale.set(1.0, 1.0, 0.22);
      board.position.set(sb[0], sy + 0.78, sb[1]);
      board.rotation.z = sb[3];
      board.rotation.x = sb[4];
      board.castShadow = true;
      beachPropsGroup.add(board);
    });
    scene.add(beachPropsGroup);

    // 4C. Neighboring Traditional Thatched Bamboo Beach Sala on Far Left Coast
    const salaX = -11.4;
    const salaZ = -4.0;
    const salaY = getTerrainY(salaX, salaZ);
    const salaGroup = new THREE.Group();
    salaGroup.position.set(salaX, salaY, salaZ);
    salaGroup.rotation.y = 0.28;

    const salaFloor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 2.8), deckMat);
    salaFloor.position.set(0, 0.12, 0);
    salaFloor.castShadow = true;
    salaFloor.receiveShadow = true;
    salaGroup.add(salaFloor);

    [
      [-1.35, -1.15],
      [1.35, -1.15],
      [-1.35, 1.15],
      [1.35, 1.15]
    ].forEach((pt) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.0, 10), darkWoodMat);
      post.position.set(pt[0], 1.1, pt[1]);
      post.castShadow = true;
      salaGroup.add(post);
    });

    const thatchMat = new THREE.MeshStandardMaterial({ map: thatchTex, roughness: 0.92 });
    const salaRoof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.35, 24), thatchMat);
    salaRoof.position.set(0, 2.68, 0);
    salaRoof.scale.set(1.08, 1, 0.95);
    salaRoof.castShadow = true;
    salaGroup.add(salaRoof);

    const salaLamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), lanternGlowMat);
    salaLamp.position.set(0, 1.85, 0);
    salaGroup.add(salaLamp);
    scene.add(salaGroup);

    // =========================================================================
    // 5. Realistic Curved Coconut Palms (All Grounded on Dry Sand & Lawn)
    // =========================================================================
    const barkMat = new THREE.MeshStandardMaterial({
      map: barkTex,
      bumpMap: barkTex,
      bumpScale: 0.05,
      roughness: 0.88
    });
    const coconutMat = new THREE.MeshStandardMaterial({ color: 0x4E301B, roughness: 0.65 });

    function createCurvedFrondGeo(length, width, droop) {
      const geo = new THREE.PlaneGeometry(length, width, 12, 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const lx = pos.getX(i) + length * 0.5;
        const ly = pos.getY(i);
        const t = lx / length;
        const archY = Math.sin(t * Math.PI * 0.82) * (0.48 * length * 0.25) - Math.pow(t, 2.0) * droop;
        const foldZ = Math.abs(ly) * 0.16;
        pos.setXYZ(i, lx, archY - foldZ, ly);
      }
      geo.computeVertexNormals();
      return geo;
    }

    const palmCrowns = [];
    const baseFrondGeo = createCurvedFrondGeo(3.6, 1.38, 1.45);

    function createRealisticPalm(x, z, scale, leanX, leanZ, phase) {
      const y = getTerrainY(x, z);
      const tree = new THREE.Group();
      tree.position.set(x, y - 0.06, z);

      const h = 4.7 * scale;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(leanX * 0.35, h * 0.35, leanZ * 0.35),
        new THREE.Vector3(leanX * 0.85, h * 0.72, leanZ * 0.85),
        new THREE.Vector3(leanX * 1.15, h, leanZ * 1.15)
      ]);

      const trunkGeo = new THREE.TubeGeometry(curve, 20, 0.16 * scale, 12, false);
      const tp = trunkGeo.attributes.position;
      for (let i = 0; i < tp.count; i++) {
        const vy = tp.getY(i);
        const t = THREE.MathUtils.clamp(vy / h, 0, 1);
        const centerPt = curve.getPoint(t);
        const taper = 1.18 - t * 0.54;
        tp.setX(i, centerPt.x + (tp.getX(i) - centerPt.x) * taper);
        tp.setZ(i, centerPt.z + (tp.getZ(i) - centerPt.z) * taper);
      }
      trunkGeo.computeVertexNormals();
      const trunkMesh = new THREE.Mesh(trunkGeo, barkMat);
      trunkMesh.castShadow = true;
      trunkMesh.receiveShadow = true;
      tree.add(trunkMesh);

      const topPt = curve.getPoint(1);
      const crown = new THREE.Group();
      crown.position.copy(topPt);

      for (let c = 0; c < 4; c++) {
        const coco = new THREE.Mesh(new THREE.SphereGeometry(0.14 * scale, 14, 12), coconutMat);
        const a = (c / 4) * Math.PI * 2 + 0.4;
        coco.position.set(Math.cos(a) * 0.17 * scale, -0.1 * scale, Math.sin(a) * 0.17 * scale);
        coco.scale.set(1, 1.18, 1);
        coco.castShadow = true;
        crown.add(coco);
      }

      const frondCount = 13;
      for (let f = 0; f < frondCount; f++) {
        const fg = new THREE.Group();
        fg.rotation.y = (f / frondCount) * Math.PI * 2 + (f % 3) * 0.14;
        fg.rotation.z = f % 2 === 0 ? 0.28 : 0.04;

        const frondMesh = new THREE.Mesh(baseFrondGeo, frondMat);
        frondMesh.scale.setScalar(scale * (0.86 + (f % 3) * 0.08));
        frondMesh.castShadow = true;
        fg.add(frondMesh);
        crown.add(fg);
      }

      tree.add(crown);
      scene.add(tree);
      palmCrowns.push({ mesh: crown, phase: phase });
    }

    // All 7 palm trees firmly planted on golden sand or promenade grass
    createRealisticPalm(-6.2, -3.4, 1.06, -0.8, 0.2, 0.0);
    createRealisticPalm(-9.5, -5.8, 0.92, -0.9, -0.25, 1.3);
    createRealisticPalm(-1.2, -2.1, 1.20, -0.35, -0.3, 2.4);
    createRealisticPalm(8.4, -2.5, 1.18, 0.65, -0.28, 3.2);
    createRealisticPalm(10.6, 0.8, 0.98, 0.78, 0.25, 4.1);
    createRealisticPalm(12.2, 3.8, 0.92, 0.55, 0.18, 5.0);
    createRealisticPalm(13.8, -5.4, 1.08, 0.4, -0.3, 2.8);

    // =========================================================================
    // 6. Ginger Cat Bakery, Cafe & Deli Pavilion on Dry Promenade Ground
    // =========================================================================
    const shopGroup = new THREE.Group();
    const shopX = 3.1;
    const shopZ = 1.25;
    shopGroup.position.set(shopX, getTerrainY(shopX, shopZ), shopZ);
    shopGroup.rotation.y = -0.34;

    // Teak terrace & steps
    const deck = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 5.6), deckMat);
    deck.position.set(0, 0.12, 0.35);
    deck.castShadow = true;
    deck.receiveShadow = true;
    shopGroup.add(deck);

    const step = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 0.68), deckMat);
    step.position.set(0, 0.04, 3.35);
    step.receiveShadow = true;
    shopGroup.add(step);

    // Stucco building body
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xFFF9F0,
      bumpMap: terrainDetailMap,
      bumpScale: 0.012,
      roughness: 0.76
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.7, 2.65, 3.4), wallMat);
    body.position.set(0, 1.56, -0.45);
    body.castShadow = true;
    body.receiveShadow = true;
    shopGroup.add(body);

    const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.0, 0.12), frameMat);
    frameOuter.position.set(0, 1.26, 1.27);
    shopGroup.add(frameOuter);

    const windowMat = new THREE.MeshStandardMaterial({
      map: interiorTex,
      emissiveMap: interiorTex,
      emissive: new THREE.Color(0xFFB35C),
      emissiveIntensity: 0.78,
      roughness: 0.18,
      metalness: 0.12
    });
    for (let g = -1; g <= 1; g++) {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.78, 0.15), windowMat);
      pane.position.set(g * 1.2, 1.26, 1.28);
      shopGroup.add(pane);
    }

    // Teak Wood-Slat Roof Overhang
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0x865634,
      map: woodTex,
      roughness: 0.74
    });
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.84, 4.4), roofMat);
    roofCap.position.set(0, 3.24, 0.0);
    roofCap.castShadow = true;
    shopGroup.add(roofCap);

    const slatMat = new THREE.MeshStandardMaterial({
      color: 0xC48B5A,
      map: woodTex,
      roughness: 0.62
    });
    for (let s = -10; s <= 10; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.86, 0.08), slatMat);
      slat.position.set(s * 0.25, 3.24, 2.21);
      slat.castShadow = true;
      shopGroup.add(slat);
    }

    // Large Crisp English Signboard ("GINGER CAT • BAKERY • CAFE • DELI") + Brand Seal
    const signPanel = new THREE.Mesh(
      new THREE.BoxGeometry(3.65, 0.82, 0.1),
      new THREE.MeshStandardMaterial({ map: signboardTex, roughness: 0.45 })
    );
    signPanel.position.set(0, 3.24, 2.28);
    shopGroup.add(signPanel);

    const texLoader = new THREE.TextureLoader();
    texLoader.load("assets/brand_seal.jpg", function (sealTex) {
      if (THREE.SRGBColorSpace) {
        sealTex.colorSpace = THREE.SRGBColorSpace;
      }
      sealTex.anisotropy = maxAniso;
      const sealDisc = new THREE.Mesh(
        new THREE.CircleGeometry(0.28, 32),
        new THREE.MeshStandardMaterial({ map: sealTex, roughness: 0.42 })
      );
      sealDisc.position.set(-1.38, 3.24, 2.34);
      shopGroup.add(sealDisc);
    });

    // Patio Umbrella, Tables, Bistro Chairs, Cups, Menu Board & Flower Bushes
    const umbrellaPoints = [
      new THREE.Vector2(0.0, 0.62),
      new THREE.Vector2(0.35, 0.56),
      new THREE.Vector2(0.85, 0.36),
      new THREE.Vector2(1.24, 0.08),
      new THREE.Vector2(1.26, 0.0)
    ];
    const umbrellaCanopy = new THREE.Mesh(
      new THREE.LatheGeometry(umbrellaPoints, 36),
      new THREE.MeshStandardMaterial({ map: umbrellaTex, roughness: 0.68, side: THREE.DoubleSide })
    );
    umbrellaCanopy.position.set(-1.85, 2.15, 2.1);
    umbrellaCanopy.castShadow = true;
    shopGroup.add(umbrellaCanopy);

    const poleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.35, 14), frameMat);
    poleMesh.position.set(-1.85, 1.4, 2.1);
    poleMesh.castShadow = true;
    shopGroup.add(poleMesh);

    const chairMat = new THREE.MeshStandardMaterial({ color: 0x7A4B2C, roughness: 0.72 });
    [-1.85, 1.75].forEach((tx) => {
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.48, 0.05, 28),
        new THREE.MeshStandardMaterial({ color: 0xFFF5E6, roughness: 0.45 })
      );
      top.position.set(tx, 0.92, 2.1);
      top.castShadow = true;
      shopGroup.add(top);

      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.68, 14), frameMat);
      leg.position.set(tx, 0.58, 2.1);
      shopGroup.add(leg);

      // Pair of cozy bistro chairs flanking each table
      [-0.65, 0.65].forEach((cx) => {
        const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16), chairMat);
        seat.position.set(tx + cx, 0.62, 2.12);
        shopGroup.add(seat);
        const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.36, 10), frameMat);
        cLeg.position.set(tx + cx, 0.43, 2.12);
        shopGroup.add(cLeg);
        const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.32), chairMat);
        cBack.position.set(tx + cx + (cx < 0 ? -0.18 : 0.18), 0.80, 2.12);
        shopGroup.add(cBack);
      });

      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.04, 0.09, 14),
        new THREE.MeshStandardMaterial({ color: 0xA63724, roughness: 0.35 })
      );
      cup.position.set(tx + 0.14, 0.99, 2.15);
      shopGroup.add(cup);
    });

    // Cozy A-frame menu board by the front steps
    const aFrame = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.72, 0.08), darkWoodMat);
    aFrame.position.set(0.85, 0.6, 1.95);
    aFrame.rotation.x = -0.15;
    aFrame.castShadow = true;
    shopGroup.add(aFrame);

    // Flowering tropical bushes (green leaves + bright pink/coral bougainvillea blossoms)
    const blossomMat1 = new THREE.MeshStandardMaterial({ color: 0xE65C7B, roughness: 0.6 });
    const blossomMat2 = new THREE.MeshStandardMaterial({ color: 0xF29F3D, roughness: 0.6 });
    [
      [-2.9, 0.25, 2.55, 0.36, blossomMat1],
      [2.9, 0.25, 2.45, 0.38, blossomMat2]
    ].forEach((bush) => {
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.19, 0.36, 18),
        new THREE.MeshStandardMaterial({ color: 0xB85935, roughness: 0.72 })
      );
      pot.position.set(bush[0], bush[1] + 0.18, bush[2]);
      pot.castShadow = true;
      shopGroup.add(pot);

      for (let k = 0; k < 6; k++) {
        const bf = new THREE.Mesh(baseFrondGeo, frondMat);
        bf.scale.setScalar(bush[3]);
        bf.position.set(bush[0], bush[1] + 0.36, bush[2]);
        bf.rotation.y = (k / 6) * Math.PI * 2;
        bf.rotation.z = 0.48;
        shopGroup.add(bf);
      }

      for (let fl = 0; fl < 5; fl++) {
        const flower = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), bush[4]);
        const fa = (fl / 5) * Math.PI * 2;
        flower.position.set(
          bush[0] + Math.cos(fa) * 0.26,
          bush[1] + 0.48 + (fl % 2) * 0.12,
          bush[2] + Math.sin(fa) * 0.26
        );
        shopGroup.add(flower);
      }
    });

    scene.add(shopGroup);

    // 6B. Cute Parked Beach Bicycle & Rack Beside Cafe Terrace (Neighborhood Infrastructure)
    const bikeX = 7.4;
    const bikeZ = 2.6;
    const bikeGroup = new THREE.Group();
    bikeGroup.position.set(bikeX, getTerrainY(bikeX, bikeZ), bikeZ);
    bikeGroup.rotation.y = 0.45;

    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x2A2320, roughness: 0.7 });
    const bikePaintMat = new THREE.MeshStandardMaterial({ color: 0x15B5C0, roughness: 0.35, metalness: 0.2 });

    [-0.45, 0.45].forEach((wx) => {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.045, 10, 24), wheelMat);
      wheel.position.set(wx, 0.29, 0);
      wheel.castShadow = true;
      bikeGroup.add(wheel);
    });
    const bikeBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 10), bikePaintMat);
    bikeBar.rotation.z = Math.PI / 2;
    bikeBar.position.set(0, 0.52, 0);
    bikeGroup.add(bikeBar);

    const bikePost = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.56, 10), bikePaintMat);
    bikePost.position.set(-0.22, 0.55, 0);
    bikePost.rotation.z = 0.22;
    bikeGroup.add(bikePost);

    const handlePost = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 10), bikePaintMat);
    handlePost.position.set(0.32, 0.58, 0);
    handlePost.rotation.z = -0.2;
    bikeGroup.add(handlePost);

    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.28), deckMat);
    basket.position.set(0.52, 0.72, 0);
    bikeGroup.add(basket);
    scene.add(bikeGroup);

    // =========================================================================
    // 7. Smooth Thai Longtail Boat Offshore in the Turquoise Bay
    // =========================================================================
    const boatGroup = new THREE.Group();
    const hullCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.3, 0.12, 0),
      new THREE.Vector3(-0.6, -0.05, 0),
      new THREE.Vector3(0.5, -0.04, 0),
      new THREE.Vector3(1.55, 0.42, 0)
    ]);
    const hullGeo = new THREE.TubeGeometry(hullCurve, 24, 0.32, 16, false);
    const hp = hullGeo.attributes.position;
    for (let i = 0; i < hp.count; i++) {
      const x = hp.getX(i);
      const t = THREE.MathUtils.clamp((x + 1.3) / 2.85, 0, 1);
      const widthScale = Math.sin(t * Math.PI) * 1.15 + 0.18;
      hp.setZ(i, hp.getZ(i) * widthScale);
      hp.setY(i, hp.getY(i) * 0.65);
    }
    hullGeo.computeVertexNormals();
    const hullMesh = new THREE.Mesh(
      hullGeo,
      new THREE.MeshStandardMaterial({ color: 0x7A4223, map: woodTex, roughness: 0.68 })
    );
    hullMesh.castShadow = true;
    boatGroup.add(hullMesh);

    const ribbon = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.035, 10, 20),
      new THREE.MeshStandardMaterial({ color: 0xE67E22, roughness: 0.5 })
    );
    ribbon.position.set(1.42, 0.38, 0);
    ribbon.rotation.y = Math.PI / 2;
    boatGroup.add(ribbon);

    const boatCanopy = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 1.15, 16, 1, true, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xFFF3DF, roughness: 0.78, side: THREE.DoubleSide })
    );
    boatCanopy.rotation.z = Math.PI / 2;
    boatCanopy.rotation.x = Math.PI / 2;
    boatCanopy.position.set(-0.15, 0.42, 0);
    boatGroup.add(boatCanopy);

    boatGroup.position.set(-9.5, -0.22, -19.5);
    boatGroup.rotation.y = 0.28;
    scene.add(boatGroup);

    // =========================================================================
    // 8. Soft Radial Bokeh Sunlit Air Motes
    // =========================================================================
    const sparkCount = 26;
    const sparkGeo = new THREE.BufferGeometry();
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkSeeds = [];
    for (let i = 0; i < sparkCount; i++) {
      const sx = 0.2 + Math.random() * 5.8;
      const sy = 0.8 + Math.random() * 4.2;
      const sz = -2.0 + Math.random() * 4.5;
      sparkPos[i * 3] = sx;
      sparkPos[i * 3 + 1] = sy;
      sparkPos[i * 3 + 2] = sz;
      sparkSeeds.push({ x: sx, y: sy, z: sz, speed: 0.35 + Math.random() * 0.35, phase: Math.random() * 6.28 });
    }
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
    const bokehMat = new THREE.PointsMaterial({
      map: createBokehTexture(),
      size: 0.42,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sparks = new THREE.Points(sparkGeo, bokehMat);
    scene.add(sparks);

    // Interactive pointer & scroll camera
    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let scrollProgress = 0;

    window.addEventListener(
      "pointermove",
      function (ev) {
        targetMouseX = (ev.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
        targetMouseY = (ev.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      },
      { passive: true }
    );

    function updateScroll() {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      scrollProgress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    }
    window.addEventListener("scroll", updateScroll, { passive: true });
    updateScroll();

    window.addEventListener("resize", function () {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });

    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      skyUniforms.uTime.value = t;
      seaUniforms.uTime.value = t;

      smoothMouseX += (targetMouseX - smoothMouseX) * 0.045;
      smoothMouseY += (targetMouseY - smoothMouseY) * 0.045;

      boatGroup.position.y = -0.22 + Math.sin(t * 1.35) * 0.07;
      boatGroup.rotation.z = Math.sin(t * 1.1) * 0.045;
      boatGroup.rotation.x = Math.cos(t * 0.95) * 0.03;

      palmCrowns.forEach((p) => {
        p.mesh.rotation.z = Math.sin(t * 1.25 + p.phase) * 0.045;
        p.mesh.rotation.x = Math.cos(t * 0.95 + p.phase) * 0.032;
      });

      const spArr = sparkGeo.attributes.position.array;
      for (let i = 0; i < sparkCount; i++) {
        const seed = sparkSeeds[i];
        const cycle = (t * seed.speed + seed.phase) % 4.2;
        spArr[i * 3] = seed.x + Math.sin(t * 0.9 + seed.phase) * 0.25;
        spArr[i * 3 + 1] = 0.8 + cycle * 0.95;
        spArr[i * 3 + 2] = seed.z + Math.cos(t * 0.8 + seed.phase) * 0.22;
      }
      sparkGeo.attributes.position.needsUpdate = true;

      cafeGlow.intensity = 2.8 + Math.sin(t * 2.2) * 0.2;

      const camX = -2.2 + scrollProgress * 3.8 + smoothMouseX * 1.45;
      const camY = 4.7 - scrollProgress * 0.95 - smoothMouseY * 0.6;
      const camZ = 15.8 - scrollProgress * 3.5;
      camera.position.set(camX, camY, camZ);

      const lookX = 0.6 + scrollProgress * 1.4 + smoothMouseX * 0.5;
      const lookY = 1.4 - smoothMouseY * 0.28;
      const lookZ = -3.0;
      camera.lookAt(lookX, lookY, lookZ);

      renderer.render(scene, camera);
    }

    animate();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRealisticTropical3D);
  } else {
    initRealisticTropical3D();
  }
})();
