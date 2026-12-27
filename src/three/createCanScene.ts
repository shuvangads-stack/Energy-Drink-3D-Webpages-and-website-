import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type { FlavourSpec } from '../data/flavours';
import { computeCanChoreography, lerp, lerpHex } from '../utils/choreography';
import {
  createCanBumpAndRoughnessMaps,
  createCanLabelTexture,
  createContactShadowTexture,
} from './canTextures';

export interface CanSceneController {
  setProgress: (progress: number) => void;
  setReducedMotion: (reduced: boolean) => void;
  setPointerOffset: (nx: number, ny: number) => void;
  nudgeSpin: (deltaY: number) => void;
  forceRender: () => void;
  dispose: () => void;
}

// Reusable scratch math objects outside render loops (zero GC per frame)
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _dummy = new THREE.Object3D();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createCanScene(
  container: HTMLElement,
  flavours: FlavourSpec[],
  onContextLost?: () => void
): CanSceneController {
  const isSoftwareGl = detectSoftwareGl();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.setAttribute('aria-hidden', 'true');
  container.innerHTML = '';
  container.appendChild(canvas);

  const scene = new THREE.Scene();

  // Studio environment reflections (critical for brushed aluminum & glossy condensation beads)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
  camera.position.set(0, 0.14, 7.6);

  // Studio lighting rig: warm key + cool hemi fill + dynamic flavour-tinted rim & softboxes
  const hemi = new THREE.HemisphereLight(0xf6f9ff, 0xf0e0d4, 0.85);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff6eb, 2.15);
  keyLight.position.set(4.5, 5.8, 5.4);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3.5;
    keyLight.shadow.camera.right = 3.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(flavours[0].palette.rimLight, 1.9);
  rimLight.position.set(-4.6, 2.4, -2.5);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(flavours[0].palette.fillLight, 0.9);
  fillLight.position.set(-3.8, -0.6, 4.2);
  scene.add(fillLight);

  const topHighlight = new THREE.DirectionalLight(0xffffff, 1.15);
  topHighlight.position.set(0.5, 6.5, 1.5);
  scene.add(topHighlight);

  // Elongated studio softbox panels for crisp vertical highlights down the curved aluminum body
  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const stripLeft = new THREE.RectAreaLight(0xffffff, 3.8, 0.8, 5.5);
    stripLeft.position.set(-2.9, 0.3, 3.0);
    stripLeft.lookAt(0, 0, 0);
    scene.add(stripLeft);

    const stripRight = new THREE.RectAreaLight(0xfff8ee, 2.8, 0.75, 5.5);
    stripRight.position.set(3.2, 0.2, 2.6);
    stripRight.lookAt(0, 0, 0);
    scene.add(stripRight);
  }

  // Generate high-DPI procedural can wrap textures (one per flavour)
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const labelTextures = flavours.map((f) => createCanLabelTexture(f, maxAniso));
  const { bumpMap, roughnessMap } = createCanBumpAndRoughnessMaps(maxAniso);

  // Composite 8-part sleek 330ml aluminum can THREE.Group
  const canGroup = new THREE.Group();
  const canPivot = new THREE.Group();
  canGroup.add(canPivot);
  scene.add(canGroup);

  const radius = 0.72;
  const bodyHalfH = 1.18;

  // Shared brushed metal PBR material for rims, lid, neck, pull-tab, and bottom
  const aluminumMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6e9ee,
    metalness: 0.96,
    roughness: 0.18,
    clearcoat: 0.3,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1.15,
    bumpMap,
    bumpScale: 0.0022,
  });

  const darkCreaseMat = new THREE.MeshStandardMaterial({
    color: 0x8f97a1,
    metalness: 0.88,
    roughness: 0.36,
  });

  // Part 1: Main contoured sleeve body with custom dual-texture wipe PBR shader
  const sleevePts = [
    new THREE.Vector2(radius * 0.985, -bodyHalfH),
    new THREE.Vector2(radius, -bodyHalfH + 0.06),
    new THREE.Vector2(radius, bodyHalfH - 0.08),
    new THREE.Vector2(radius * 0.985, bodyHalfH),
  ];
  const sleeveGeo = new THREE.LatheGeometry(sleevePts, 64, -Math.PI, Math.PI * 2);
  sleeveGeo.computeVertexNormals();
  sleeveGeo.computeTangents();

  const wipeUniforms = {
    uMapA: { value: labelTextures[0] },
    uMapB: { value: labelTextures[1 % labelTextures.length] },
    uBlend: { value: 0.0 },
  };

  const sleeveMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: labelTextures[0],
    metalness: 0.12,
    roughness: 0.62,
    roughnessMap,
    bumpMap,
    bumpScale: 0.006,
    clearcoat: 0.52,
    clearcoatRoughness: 0.18,
    envMapIntensity: 0.42,
  });

  sleeveMat.onBeforeCompile = (shader) => {
    shader.uniforms.uMapA = wipeUniforms.uMapA;
    shader.uniforms.uMapB = wipeUniforms.uMapB;
    shader.uniforms.uBlend = wipeUniforms.uBlend;

    shader.fragmentShader =
      `uniform sampler2D uMapA;\nuniform sampler2D uMapB;\nuniform float uBlend;\n` +
      shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #ifdef USE_MAP
        float wipeWave = vMapUv.y * 0.72 + sin(vMapUv.x * 6.2831853 + 0.5) * 0.14 + 0.14;
        float wipeEdge = smoothstep(wipeWave - 0.14, wipeWave + 0.14, uBlend * 1.32 - 0.16);
        vec4 texA = texture2D(uMapA, vMapUv);
        vec4 texB = texture2D(uMapB, vMapUv);
        diffuseColor *= mix(texA, texB, wipeEdge);
      #endif
      `
    );
  };
  sleeveMat.customProgramCacheKey = () => 'pepp-can-wipe-v2';

  const sleeveMesh = new THREE.Mesh(sleeveGeo, sleeveMat);
  sleeveMesh.castShadow = !isSoftwareGl;
  sleeveMesh.receiveShadow = !isSoftwareGl;
  canPivot.add(sleeveMesh);

  // Part 2: Tapered metallic top shoulder neck
  const neckPts = [
    new THREE.Vector2(radius * 0.985, bodyHalfH - 0.004),
    new THREE.Vector2(radius * 0.955, bodyHalfH + 0.09),
    new THREE.Vector2(radius * 0.87, bodyHalfH + 0.21),
    new THREE.Vector2(radius * 0.815, bodyHalfH + 0.275),
    new THREE.Vector2(radius * 0.835, bodyHalfH + 0.31),
  ];
  const neckGeo = new THREE.LatheGeometry(neckPts, 56);
  const neckMesh = new THREE.Mesh(neckGeo, aluminumMat);
  canPivot.add(neckMesh);

  // Part 3: Double-seam top metallic rim ring
  const topRimGeo = new THREE.TorusGeometry(radius * 0.815, 0.032, 16, 56);
  topRimGeo.rotateX(Math.PI / 2);
  const topRimMesh = new THREE.Mesh(topRimGeo, aluminumMat);
  topRimMesh.position.y = bodyHalfH + 0.32;
  canPivot.add(topRimMesh);

  // Part 4: Recessed flat brushed aluminum top lid
  const lidGeo = new THREE.CylinderGeometry(radius * 0.79, radius * 0.79, 0.025, 48);
  const lidMesh = new THREE.Mesh(lidGeo, aluminumMat);
  lidMesh.position.y = bodyHalfH + 0.295;
  canPivot.add(lidMesh);

  // Part 5: Embossed drinking opening score recess
  const scoreGeo = new THREE.CylinderGeometry(0.18, 0.16, 0.012, 24);
  const scoreMesh = new THREE.Mesh(scoreGeo, darkCreaseMat);
  scoreMesh.position.set(0, bodyHalfH + 0.312, 0.2);
  scoreMesh.scale.set(1.15, 1, 1.35);
  canPivot.add(scoreMesh);

  // Part 6: Beveled stay-on aluminum pull tab (ExtrudeGeometry with real hole!)
  const tabShape = new THREE.Shape();
  tabShape.moveTo(-0.095, -0.14);
  tabShape.quadraticCurveTo(-0.115, 0.08, -0.085, 0.22);
  tabShape.quadraticCurveTo(0, 0.29, 0.085, 0.22);
  tabShape.quadraticCurveTo(0.115, 0.08, 0.095, -0.14);
  tabShape.quadraticCurveTo(0, -0.2, -0.095, -0.14);

  const tabHole = new THREE.Path();
  tabHole.absellipse(0, 0.11, 0.052, 0.068, 0, Math.PI * 2, false, 0);
  tabShape.holes.push(tabHole);

  const tabGeo = new THREE.ExtrudeGeometry(tabShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 3,
  });
  tabGeo.rotateX(Math.PI / 2);
  const tabMesh = new THREE.Mesh(tabGeo, aluminumMat);
  tabMesh.position.set(0, bodyHalfH + 0.335, -0.06);
  canPivot.add(tabMesh);

  // Part 7: Center pull-tab rivet post
  const rivetGeo = new THREE.CylinderGeometry(0.036, 0.04, 0.03, 18);
  const rivetMesh = new THREE.Mesh(rivetGeo, darkCreaseMat);
  rivetMesh.position.set(0, bodyHalfH + 0.326, -0.02);
  canPivot.add(rivetMesh);

  // Part 8: Contoured bottom taper & recessed standing foot ring
  const basePts = [
    new THREE.Vector2(radius * 0.985, -bodyHalfH + 0.004),
    new THREE.Vector2(radius * 0.945, -bodyHalfH - 0.11),
    new THREE.Vector2(radius * 0.85, -bodyHalfH - 0.215),
    new THREE.Vector2(radius * 0.78, -bodyHalfH - 0.255),
    new THREE.Vector2(radius * 0.72, -bodyHalfH - 0.255),
    new THREE.Vector2(radius * 0.63, -bodyHalfH - 0.18),
    new THREE.Vector2(0, -bodyHalfH - 0.12),
  ];
  const baseGeo = new THREE.LatheGeometry(basePts, 56);
  const baseMesh = new THREE.Mesh(baseGeo, aluminumMat);
  canPivot.add(baseMesh);

  // Realistic glistening 3D Condensation Dew Beads (subtle reflective droplets clinging tightly to aluminum)
  const dropCount = 120;
  const dropGeo = new THREE.SphereGeometry(0.011, 10, 8);
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: 0xdcebf7,
    metalness: 0.78,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.56,
    reflectivity: 1.0,
  });
  const droplets = new THREE.InstancedMesh(dropGeo, dropMat, dropCount);
  let seed = 9187;
  const nextRand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < dropCount; i++) {
    const theta = nextRand() * Math.PI * 2;
    const y = (nextRand() - 0.5) * (bodyHalfH * 1.88);
    const sx = 0.7 + nextRand() * 1.4;
    const sy = sx * (1.1 + nextRand() * 0.65); // gravity-stretched dewdrop
    const sz = 0.36 + nextRand() * 0.22; // hugged flush against sleeve
    const rSurface = radius + 0.001;
    _dummy.position.set(Math.sin(theta) * rSurface, y, Math.cos(theta) * rSurface);
    _dummy.rotation.set(0, theta, 0);
    _dummy.scale.set(sx, sy, sz);
    _dummy.updateMatrix();
    droplets.setMatrixAt(i, _dummy.matrix);
  }
  droplets.instanceMatrix.needsUpdate = true;
  droplets.computeBoundingSphere();
  canPivot.add(droplets);

  // Subtle floating effervescence halo bubbles around the can (24 delicate tiny spheres)
  const bubbleCount = 24;
  const bubbleGeo = new THREE.SphereGeometry(0.026, 12, 10);
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.6,
    roughness: 0.05,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.34,
  });
  const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, bubbleCount);
  const bubbleMeta: Array<{ angle: number; dist: number; y: number; speed: number; scale: number }> = [];
  for (let i = 0; i < bubbleCount; i++) {
    const angle = (i / bubbleCount) * Math.PI * 2 + nextRand() * 0.4;
    const dist = 1.05 + nextRand() * 0.72;
    const y = (nextRand() - 0.5) * 2.9;
    const speed = 0.16 + nextRand() * 0.24;
    const scale = 0.5 + nextRand() * 1.1;
    bubbleMeta.push({ angle, dist, y, speed, scale });
    _dummy.position.set(Math.sin(angle) * dist, y, Math.cos(angle) * dist * 0.7);
    _dummy.scale.setScalar(scale);
    _dummy.updateMatrix();
    bubbles.setMatrixAt(i, _dummy.matrix);
  }
  bubbles.instanceMatrix.needsUpdate = true;
  bubbles.computeBoundingSphere();
  canGroup.add(bubbles);

  // Soft radial contact shadow floating below the can for grounded studio depth
  const shadowTex = createContactShadowTexture();
  const shadowGeo = new THREE.PlaneGeometry(2.3, 2.3);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.position.set(0, -1.72, 0);
  canGroup.add(contactShadow);

  // Mutable animation state
  let targetProgress = 0;
  let currentProgress = 0;
  let reducedMotion = false;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let dragSpinOffset = 0;
  let targetDragSpin = 0;
  let isDisposed = false;
  let frameId = 0;
  let renderBusy = false;
  let renderDirty = false;
  let lastTime = performance.now();
  let elapsed = 0;

  function updateDimensions() {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 768 ? 8.8 : 7.4;
    camera.updateProjectionMatrix();
  }

  function applyChoreography(dt: number) {
    const isMobile = container.clientWidth < 768;

    // Smooth scroll progress damping
    if (reducedMotion || isSoftwareGl) {
      currentProgress = lerp(currentProgress, targetProgress, isSoftwareGl ? 0.55 : 1);
      if (Math.abs(currentProgress - targetProgress) < 0.002) {
        currentProgress = targetProgress;
      }
    } else {
      const k = 1 - Math.exp(-8.5 * dt);
      currentProgress = lerp(currentProgress, targetProgress, k);
      if (Math.abs(currentProgress - targetProgress) < 0.0004) {
        currentProgress = targetProgress;
      }
    }

    const pLerp = reducedMotion ? 1 : 1 - Math.exp(-7 * dt);
    smoothPointerX = lerp(smoothPointerX, reducedMotion ? 0 : pointerX, pLerp);
    smoothPointerY = lerp(smoothPointerY, reducedMotion ? 0 : pointerY, pLerp);
    dragSpinOffset = lerp(dragSpinOffset, targetDragSpin, reducedMotion ? 1 : 1 - Math.exp(-8 * dt));

    const pose = computeCanChoreography(currentProgress, flavours.length, isMobile, reducedMotion);

    // Subtle organic hover breathing (suppressed in reduced motion)
    const bob = reducedMotion ? 0 : Math.sin(elapsed * 1.45) * 0.055;
    const sway = reducedMotion ? 0 : Math.sin(elapsed * 0.85) * 0.035;

    canGroup.position.set(pose.posX, pose.posY + bob, pose.posZ);
    canGroup.scale.setScalar(pose.scale);
    canPivot.rotation.set(
      pose.rotX + smoothPointerY * 0.14,
      pose.rotY + dragSpinOffset + smoothPointerX * 0.28 + sway,
      pose.rotZ - smoothPointerX * 0.06
    );

    // Grounded contact shadow subtly tightens & softens with bob/transition height
    const lift = Math.max(0, pose.posY + bob + 0.06);
    contactShadow.position.y = -1.78 - bob * 0.65;
    const shScale = Math.max(0.75, 1.0 - lift * 0.35);
    contactShadow.scale.set(shScale, 1, shScale);
    shadowMat.opacity = Math.max(0.24, 0.56 - lift * 0.45);

    // Seamless dual-texture wipe across sleeve wrap
    const texA = labelTextures[pose.fromIndex] || labelTextures[0];
    const texB = labelTextures[pose.toIndex] || labelTextures[0];
    wipeUniforms.uMapA.value = texA;
    wipeUniforms.uMapB.value = texB;
    wipeUniforms.uBlend.value = pose.blend;

    // Smooth lighting colour temperature morph per flavour world
    const fA = flavours[pose.fromIndex] || flavours[0];
    const fB = flavours[pose.toIndex] || flavours[0];
    _colorA.set(lerpHex(fA.palette.rimLight, fB.palette.rimLight, pose.blend));
    rimLight.color.copy(_colorA);
    _colorB.set(lerpHex(fA.palette.fillLight, fB.palette.fillLight, pose.blend));
    fillLight.color.copy(_colorB);

    // Float subtle effervescence bubbles upward around the chilled can
    for (let i = 0; i < bubbleCount; i++) {
      const m = bubbleMeta[i];
      const by = reducedMotion ? m.y : (((m.y + 1.55 + elapsed * m.speed) % 3.1) - 1.55);
      const ang = m.angle + (reducedMotion ? 0 : elapsed * 0.14);
      _dummy.position.set(
        Math.sin(ang) * m.dist,
        by,
        Math.cos(ang) * m.dist * 0.68
      );
      _dummy.scale.setScalar(m.scale * (reducedMotion ? 0.85 : 0.9 + Math.sin(elapsed * 2 + i) * 0.12));
      _dummy.updateMatrix();
      bubbles.setMatrixAt(i, _dummy.matrix);
    }
    bubbles.instanceMatrix.needsUpdate = true;

    const settling =
      Math.abs(currentProgress - targetProgress) > 0.002 ||
      Math.abs(dragSpinOffset - targetDragSpin) > 0.002;
    return settling;
  }

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (isDisposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function requestRender() {
    if (isDisposed) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = requestAnimationFrame((now) => {
      if (isDisposed) return;
      renderDirty = false;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;
      const settling = applyChoreography(dt);
      renderer.render(scene, camera);

      const done = () => {
        renderBusy = false;
        if (isDisposed) return;
        if (renderDirty || settling || (!isSoftwareGl && !reducedMotion)) {
          requestRender();
        }
      };

      if (isSoftwareGl) {
        afterDraw(done);
      } else {
        done();
      }
    });
  }

  function handleResize() {
    updateDimensions();
    requestRender();
  }

  function handleContextLost(e: Event) {
    e.preventDefault();
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
    onContextLost?.();
  }

  updateDimensions();
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }
  applyChoreography(0.016);
  renderer.render(scene, camera);
  requestRender();

  window.addEventListener('resize', handleResize);
  canvas.addEventListener('webglcontextlost', handleContextLost, false);

  return {
    setProgress(progress: number) {
      targetProgress = progress;
      requestRender();
    },
    setReducedMotion(reduced: boolean) {
      reducedMotion = reduced;
      if (reduced) {
        pointerX = 0;
        pointerY = 0;
      }
      requestRender();
    },
    setPointerOffset(nx: number, ny: number) {
      if (reducedMotion || isSoftwareGl) return;
      pointerX = nx;
      pointerY = ny;
      requestRender();
    },
    nudgeSpin(deltaY: number) {
      targetDragSpin += deltaY;
      requestRender();
    },
    forceRender() {
      currentProgress = targetProgress;
      dragSpinOffset = targetDragSpin;
      applyChoreography(0.016);
      requestRender();
    },
    dispose() {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);

      sleeveGeo.dispose();
      neckGeo.dispose();
      topRimGeo.dispose();
      lidGeo.dispose();
      scoreGeo.dispose();
      tabGeo.dispose();
      rivetGeo.dispose();
      baseGeo.dispose();
      dropGeo.dispose();
      bubbleGeo.dispose();
      shadowGeo.dispose();

      sleeveMat.dispose();
      aluminumMat.dispose();
      darkCreaseMat.dispose();
      dropMat.dispose();
      bubbleMat.dispose();
      shadowMat.dispose();

      labelTextures.forEach((t) => t.dispose());
      bumpMap.dispose();
      roughnessMap.dispose();
      shadowTex.dispose();
      envRT.dispose();
      renderer.dispose();
    },
  };
}
