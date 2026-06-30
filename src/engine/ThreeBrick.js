/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { eventBus } from '../core/EventBus.js';
import { stateManager } from '../core/StateManager.js';

/**
 * ThreeBrick
 * Fully-realized 3D WebGL renderer leveraging Three.js. Sets up custom physical materials, 
 * procedurally generates organic porous clay texture maps to prevent image load 404s, 
 * manages dual-half split geometry, and simulates a pulse-glowing molten core.
 */
export class ThreeBrick {
  static isEventsSubscribed = false;
  static activeInstance = null;

  constructor(container) {
    this.container = container;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.brickLeft = null;
    this.brickRight = null;
    this.moltenCore = null;
    this.lights = {};
    
    // Lerp-smoothed rotation angles
    this.rotation = { pitch: 0.15, yaw: -0.4 };
    this.targetRotation = { pitch: 0.15, yaw: -0.4 };
    
    // Animation/split states
    this.isCracked = false;
    this.crackOffset = 0;
    this.targetCrackOffset = 0;
    this.crackCount = 0;
    this.isPaused = false;
    
    this.frameId = null;
    this.resizeHandler = this.onResize.bind(this);
  }

  /**
   * Set up WebGL canvas context and initialize scene elements
   */
  init() {
    try {
      const width = this.container.clientWidth || window.innerWidth;
      const height = this.container.clientHeight || window.innerHeight;

      // 1. Scene setup
      this.scene = new THREE.Scene();
      this.scene.background = null; // transparent background overlay to merge with body visual style

      // 2. Camera setup
      this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
      this.camera.position.z = 300;

      // 3. WebGL Renderer
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
      
      this.container.innerHTML = '';
      this.container.appendChild(this.renderer.domElement);

      // 4. Create procedural texture vectors (protects against missing asset 404s)
      const clayTextures = this.generateProceduralClayTextures();

      // 5. Construct structural brick geometry halves
      this.createBeveledBrick(clayTextures);

      // 6. Set up realistic high-end lighting rigs
      this.setupLighting();

      // 7. Bind resize mechanics
      window.addEventListener('resize', this.resizeHandler);

      // 8. Event wiring
      this.setupEvents();

      // 9. Kick off render engine loop
      this.animate();
    } catch (error) {
      console.error("ThreeBrick.init() failed with error:", error);
    }
  }

  /**
   * Dynamic procedural texture mapping to render authentic earthy clay blocks
   */
  generateProceduralClayTextures() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Solid baseline brick-terracotta
    ctx.fillStyle = '#6e2b10';
    ctx.fillRect(0, 0, 1024, 1024);

    let seed = 12345;
    const random = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };

    // Layer 1: Hand-fired cloud patterns
    for (let i = 0; i < 45; i++) {
      const cx = random() * 1024;
      const cy = random() * 1024;
      const r = random() * 220 + 90;
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
      grad.addColorStop(0, 'rgba(110, 43, 16, 0.85)');
      grad.addColorStop(0.5, 'rgba(84, 31, 10, 0.55)');
      grad.addColorStop(1, 'rgba(62, 23, 7, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layer 2: Black soot and iron oxide highlights
    for (let i = 0; i < 30; i++) {
      const cx = random() * 1024;
      const cy = random() * 1024;
      const r = random() * 100 + 40;
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
      grad.addColorStop(0, 'rgba(25, 12, 8, 0.75)');
      grad.addColorStop(1, 'rgba(25, 12, 8, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layer 3: Fired pits, pores, and dry clay grains
    ctx.fillStyle = 'rgba(15, 8, 4, 0.45)';
    for (let i = 0; i < 5000; i++) {
      const px = random() * 1024;
      const py = random() * 1024;
      const size = random() * 2.0 + 0.4;
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grains of fine sand
    ctx.fillStyle = 'rgba(240, 190, 160, 0.18)';
    for (let i = 0; i < 1200; i++) {
      const px = random() * 1024;
      const py = random() * 1024;
      const size = random() * 1.6 + 0.2;
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    }

    const colorTexture = new THREE.CanvasTexture(canvas);
    colorTexture.wrapS = THREE.RepeatWrapping;
    colorTexture.wrapT = THREE.RepeatWrapping;

    // Create companion Bump Map
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 1024;
    bumpCanvas.height = 1024;
    const bCtx = bumpCanvas.getContext('2d');
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, 1024, 1024);

    seed = 12345; // reset seed to align bump structures with color layout
    bCtx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    for (let i = 0; i < 45; i++) {
      const cx = random() * 1024;
      const cy = random() * 1024;
      const r = random() * 220 + 90;
      const grad = bCtx.createRadialGradient(cx, cy, 10, cx, cy, r);
      grad.addColorStop(0, 'rgba(0,0,0,0.45)');
      grad.addColorStop(1, 'rgba(128,128,128,0)');
      bCtx.fillStyle = grad;
      bCtx.beginPath();
      bCtx.arc(cx, cy, r, 0, Math.PI * 2);
      bCtx.fill();
    }

    // High frequency sand pits
    bCtx.fillStyle = '#0a0a0a';
    for (let i = 0; i < 5000; i++) {
      const px = random() * 1024;
      const py = random() * 1024;
      const size = random() * 2.0;
      bCtx.fillRect(px, py, size, size);
    }

    bCtx.fillStyle = '#f5f5f5';
    for (let i = 0; i < 1200; i++) {
      const px = random() * 1024;
      const py = random() * 1024;
      const size = random() * 1.4;
      bCtx.fillRect(px, py, size, size);
    }

    const bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;

    return { colorTexture, bumpTexture };
  }

  /**
   * Instantiate left and right brick splits sharing pivot origins
   */
  createBeveledBrick(textures) {
    const brickMat = new THREE.MeshStandardMaterial({
      map: textures.colorTexture,
      bumpMap: textures.bumpTexture,
      bumpScale: 1.6,
      roughness: 0.92,
      metalness: 0.1,
    });

    // Total envelope: 120 width x 45 height x 55 depth
    const halfW = 60;
    const h = 45;
    const d = 55;

    // LEFT HALF
    const leftGeom = new THREE.BoxGeometry(halfW, h, d, 2, 2, 2);
    // Shift geometry points so local pivot coordinates sit directly at split face
    const posLeft = leftGeom.attributes.position;
    for (let i = 0; i < posLeft.count; i++) {
      posLeft.setX(i, posLeft.getX(i) - halfW / 2);
    }
    posLeft.needsUpdate = true;
    leftGeom.computeVertexNormals();

    this.brickLeft = new THREE.Mesh(leftGeom, brickMat);
    this.brickLeft.castShadow = true;
    this.brickLeft.receiveShadow = true;
    this.scene.add(this.brickLeft);

    // RIGHT HALF
    const rightGeom = new THREE.BoxGeometry(halfW, h, d, 2, 2, 2);
    // Shift geometry points so local pivot coordinates sit directly at split face
    const posRight = rightGeom.attributes.position;
    for (let i = 0; i < posRight.count; i++) {
      posRight.setX(i, posRight.getX(i) + halfW / 2);
    }
    posRight.needsUpdate = true;
    rightGeom.computeVertexNormals();

    this.brickRight = new THREE.Mesh(rightGeom, brickMat);
    this.brickRight.castShadow = true;
    this.brickRight.receiveShadow = true;
    this.scene.add(this.brickRight);

    // MOLTEN GLOW CORE (Nested between left/right boundaries)
    const moltenGeom = new THREE.BoxGeometry(2, h - 1.5, d - 1.5);
    const moltenMat = new THREE.MeshStandardMaterial({
      color: 0xff3a00,
      emissive: 0xff3a00,
      emissiveIntensity: 5.5,
      roughness: 0.25,
    });
    this.moltenCore = new THREE.Mesh(moltenGeom, moltenMat);
    this.moltenCore.scale.set(0.001, 1, 1);
    this.moltenCore.visible = false;
    this.scene.add(this.moltenCore);
  }

  /**
   * Set up cinematic warm and cool multi-point light stages
   */
  setupLighting() {
    // Warm low environment amber ambient
    const ambient = new THREE.AmbientLight(0xff5511, 0.25);
    this.scene.add(ambient);
    this.lights.ambient = ambient;

    // Fired-kiln spot casting realistic shadows from upper left front
    const spotlight = new THREE.SpotLight(0xff4c00, 30.0);
    spotlight.position.set(-160, 190, 210);
    spotlight.angle = Math.PI / 4.2;
    spotlight.penumbra = 0.85;
    spotlight.castShadow = true;
    spotlight.shadow.bias = -0.001;
    spotlight.shadow.mapSize.width = 1024;
    spotlight.shadow.mapSize.height = 1024;
    this.scene.add(spotlight);
    this.lights.spotlight = spotlight;

    // Cool rim backlight contrast (representing ambient stone cellar/foundations)
    const coolRim = new THREE.DirectionalLight(0xaaccff, 3.2);
    coolRim.position.set(190, 110, -90);
    this.scene.add(coolRim);
    this.lights.coolRim = coolRim;

    // Low-height warm floor bounce fill
    const fillLight = new THREE.DirectionalLight(0x421d0a, 1.4);
    fillLight.position.set(0, -140, 70);
    this.scene.add(fillLight);
    this.lights.fillLight = fillLight;
  }

  /**
   * Hook event buses to update parallax coordinates and handle split triggers exactly once
   */
  setupEvents() {
    ThreeBrick.activeInstance = this;

    if (ThreeBrick.isEventsSubscribed) {
      return;
    }

    eventBus.on('gyro:move', ({ pitch, yaw }) => {
      if (ThreeBrick.activeInstance) {
        ThreeBrick.activeInstance.targetRotation.pitch = pitch * 0.42 + 0.15;
        ThreeBrick.activeInstance.targetRotation.yaw = yaw * 0.58 - 0.4;
      }
    });

    eventBus.on('cursor:move', ({ x, y }) => {
      if (ThreeBrick.activeInstance) {
        ThreeBrick.activeInstance.targetRotation.yaw = x * 0.62 - 0.4;
        ThreeBrick.activeInstance.targetRotation.pitch = y * 0.42 + 0.15;
      }
    });

    eventBus.on('brick:hit', (payload) => {
      if (ThreeBrick.activeInstance) {
        const count = payload ? payload.count : 0;
        ThreeBrick.activeInstance.crackCount = count;
        ThreeBrick.activeInstance.triggerImpactShake();

        if (count >= 9) {
          ThreeBrick.activeInstance.triggerCrackSplit(true);
        } else {
          ThreeBrick.activeInstance.triggerCrackSplit(false);
        }
      }
    });

    ThreeBrick.isEventsSubscribed = true;
  }

  /**
   * Create an instantaneous physical wobble on clicks
   */
  triggerImpactShake() {
    if (!this.brickLeft || !this.brickRight) {
      return;
    }
    const shake = 3.5;
    const initialYLeft = this.brickLeft.position.y;
    const initialYRight = this.brickRight.position.y;

    this.brickLeft.position.y += (Math.random() - 0.5) * shake;
    this.brickRight.position.y += (Math.random() - 0.5) * shake;

    setTimeout(() => {
      if (this.brickLeft) this.brickLeft.position.y = initialYLeft;
      if (this.brickRight) this.brickRight.position.y = initialYRight;
    }, 75);
  }

  /**
   * Adjust targeted split distance
   */
  triggerCrackSplit(shouldSplit) {
    this.isCracked = shouldSplit;
    if (shouldSplit) {
      this.targetCrackOffset = 26; // open distance
      stateManager.set('isBrickCracked', true);
    } else {
      this.targetCrackOffset = 0;
      stateManager.set('isBrickCracked', false);
    }
  }

  /**
   * Pause the active WebGL rendering loop
   */
  pauseRendering() {
    this.isPaused = true;
    if (this.frameId) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
  }

  /**
   * Resume the active WebGL rendering loop on tab focus
   */
  resumeRendering() {
    if (this.isPaused) {
      this.isPaused = false;
      this.animate();
    }
  }

  onResize() {
    if (!this.container || !this.renderer) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  /**
   * Main render loop executing frame-by-frame integrations
   */
  animate() {
    if (this.isPaused) return;
    this.frameId = requestAnimationFrame(this.animate.bind(this));

    // 1. Lerp rotation towards target coordinates
    this.rotation.pitch += (this.targetRotation.pitch - this.rotation.pitch) * 0.08;
    this.rotation.yaw += (this.targetRotation.yaw - this.rotation.yaw) * 0.08;

    if (this.brickLeft && this.brickRight && this.moltenCore) {
      this.brickLeft.rotation.x = this.rotation.pitch;
      this.brickLeft.rotation.y = this.rotation.yaw;

      this.brickRight.rotation.x = this.rotation.pitch;
      this.brickRight.rotation.y = this.rotation.yaw;

      this.moltenCore.rotation.x = this.rotation.pitch;
      this.moltenCore.rotation.y = this.rotation.yaw;
    }

    // Trace crackOffset changes to verify animation trigger path to renderer update
    const prevCrackOffset = this.crackOffset;
    
    // 2. Lerp split distance separation
    this.crackOffset += (this.targetCrackOffset - this.crackOffset) * 0.12;

    if (this.brickLeft && this.brickRight && this.moltenCore) {
      const cosY = Math.cos(this.rotation.yaw);
      const sinY = Math.sin(this.rotation.yaw);

      const shiftX = cosY * this.crackOffset * 0.7;
      const shiftZ = -sinY * this.crackOffset * 0.7;

      this.brickLeft.position.x = -shiftX;
      this.brickLeft.position.z = -shiftZ;

      this.brickRight.position.x = shiftX;
      this.brickRight.position.z = shiftZ;

      // Pulse molten core parameters
      if (this.crackOffset > 0.4) {
        this.moltenCore.visible = true;
        this.moltenCore.scale.set(this.crackOffset * 0.52, 1, 1.05);
        
        const pulse = 4.0 + Math.sin(performance.now() * 0.012) * 2.2;
        this.moltenCore.material.emissiveIntensity = pulse;
      } else {
        this.moltenCore.visible = false;
      }
    }

    // 3. Render stage
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  /**
   * Tear down and deallocate WebGL rendering contexts cleanly
   */
  destroy() {
    window.removeEventListener('resize', this.resizeHandler);
    if (this.frameId) {
      cancelAnimationFrame(this.frameId);
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
    this.container.innerHTML = '';
    if (ThreeBrick.activeInstance === this) {
      ThreeBrick.activeInstance = null;
    }
  }
}

export default ThreeBrick;
