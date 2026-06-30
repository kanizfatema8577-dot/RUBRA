/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Matter from 'matter-js';
import { eventBus } from '../core/EventBus.js';
import { rubraSynth } from '../utils/audio';
import { GameState } from '../core/GameState.js';

const { Engine, World, Bodies, Composite, Body, Events } = Matter;

const ENABLE_EFFECTS = true;

/**
 * PhysicsGame Class
 * Implements rigid body dynamics using Matter.js for the RUBRA stacking experience.
 * Employs a custom 2D Canvas renderer to achieve a high-fidelity visual aesthetic
 * with chamfered highlights, dust particle systems, alignment rings, and screen shake.
 */
export class PhysicsGame {
  /**
   * @param {HTMLCanvasElement} canvas - Canvas element to render on
   * @param {Object} options - Configuration overrides
   */
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    
    this.width = canvas.width;
    this.height = canvas.height;
    
    // Physics variables
    this.engine = null;
    this.world = null;
    this.ground = null;
    
    // Game entities
    this.fallingBrick = null; // Active dynamic Matter.js body
    this.stackedBricks = [];  // Array of settled Matter.js bodies
    
    // State metrics
    this.precisionCombo = 0;
    this.gameStatus = 'ready'; // 'ready' | 'playing' | 'collapsed'
    this.gameMessage = 'TAP TO INITIATE';
    
    // Initialize single GameState object
    GameState.score = 0;
    GameState.bricksPlaced = 0;
    GameState.towerHeight = 0;
    GameState.isRunning = false;
    
    // Interactive components
    this.dropper = { x: 100, dir: 1, speed: 2.2 };
    this.mobileSliderVal = 50;
    this.isMobile = false;
    
    // Visual effects
    this.cameraY = 0;
    this.targetCameraY = 0;
    this.screenShake = 0;
    this.screenShakeTimer = 0;
    this.particles = [];
    this.glows = [];
    
    this.animationId = null;
    
    // Check screen response
    this.checkMobile();
  }

  /**
   * Screen check
   */
  checkMobile() {
    this.isMobile = (('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.matchMedia('(pointer: coarse)').matches) && window.innerWidth < 768;
  }

  /**
   * Boot engine, configure event handlers, and enter the render loop
   */
  init() {
    try {
      // 1. Initialize Matter.js Engine with absolute gravity
      this.engine = Engine.create();
      this.world = this.engine.world;
      this.world.gravity.y = 1.2; // intense physical realism

      // 2. Establish bedrock ground body (static physical floor)
      const groundHeight = 50;
      this.ground = Bodies.rectangle(
        this.width / 2, 
        this.height - groundHeight / 2, 
        this.width * 2, 
        groundHeight, 
        { 
          isStatic: true,
          friction: 1.0, 
          frictionStatic: 1.0,
          label: 'ground' 
        }
      );
      Composite.add(this.world, this.ground);

      // 3. Configure Collision Event Handling
      Events.on(this.engine, 'collisionStart', (e) => this.handleCollision(e));

      // 4. Fire Loop
      this.gameStatus = 'ready';
      this.animate();
      
      // Broadcast status
      eventBus.emit('game-status-changed', this.gameStatus);
    } catch (err) {
      console.error('PhysicsGame: Error during physics initialization:', err);
    }
  }

  /**
   * Complete reset of game parameters
   */
  reset() {
    try {
      if (this.engine && this.world) {
        // Safe check to avoid undefined method calls
        if (typeof Composite !== 'undefined' && typeof Composite.clear === 'function') {
          Composite.clear(this.world, false);
        } else if (typeof World !== 'undefined' && typeof World.clear === 'function') {
          World.clear(this.world, false);
        }
        
        if (typeof Engine !== 'undefined' && typeof Engine.clear === 'function') {
          Engine.clear(this.engine);
        }
      }

      this.stackedBricks = [];
      this.fallingBrick = null;
      this.particles = [];
      this.glows = [];
      
      this.cameraY = 0;
      this.targetCameraY = 0;
      this.screenShake = 0;
      
      GameState.score = 0;
      GameState.bricksPlaced = 0;
      GameState.towerHeight = 0;
      GameState.isRunning = true;
      this.precisionCombo = 0;
      
      this.dropper = { x: this.width / 2, dir: 1, speed: 2.4 };
      this.gameStatus = 'playing';
      this.gameMessage = 'DROP WITH PRECISION';

      // Build fresh bedrock ground
      const groundHeight = 50;
      this.ground = Bodies.rectangle(
        this.width / 2, 
        this.height - groundHeight / 2, 
        this.width * 2, 
        groundHeight, 
        { 
          isStatic: true, 
          friction: 1.0, 
          frictionStatic: 1.0,
          label: 'ground' 
        }
      );
      Composite.add(this.world, this.ground);

      // Trigger reset audio
      rubraSynth.playClick();
      
      eventBus.emit('game-status-changed', this.gameStatus);
      console.log('score', GameState.score);
      eventBus.emit('score-updated', { 
        score: GameState.score, 
        bricks: GameState.bricksPlaced, 
        height: GameState.towerHeight 
      });
    } catch (err) {
      console.error('PhysicsGame: Error during reset:', err);
    }
  }

  /**
   * Release a new physical brick from the dropper altitude
   */
  dropBrick() {
    if (this.gameStatus !== 'playing') return;
    if (this.fallingBrick) return; // Wait until active settles

    // Play tactile click sound
    rubraSynth.playClick();

    const bw = 90;
    const bh = 30;

    // Determine drop position based on desktop slide or mobile slider
    let dropX = this.dropper.x;
    if (this.isMobile) {
      dropX = (this.mobileSliderVal / 100) * (this.width - 120) + 60;
    }

    // Spawn falling brick dynamic body slightly above viewport depending on camera
    const dropY = 85 - this.cameraY;

    this.fallingBrick = Bodies.rectangle(dropX, dropY, bw, bh, {
      friction: 0.95,
      frictionStatic: 1.0,
      restitution: 0.05,
      density: 0.02,
      label: 'falling-brick'
    });

    // Provide a subtle horizontal velocity carry to simulate momentum on desktop
    if (!this.isMobile) {
      Body.setVelocity(this.fallingBrick, { 
        x: this.dropper.speed * 0.4 * this.dropper.dir, 
        y: 1.5 
      });
    }

    Composite.add(this.world, this.fallingBrick);
  }

  /**
   * Matter.js collision interceptor
   */
  handleCollision(event) {
    if (this.gameStatus !== 'playing') return;

    const pairs = event.pairs;
    for (const pair of pairs) {
      const { bodyA, bodyB } = pair;

      // Detect if active falling brick collided with floor or stacked elements
      if (this.fallingBrick && (bodyA === this.fallingBrick || bodyB === this.fallingBrick)) {
        const other = bodyA === this.fallingBrick ? bodyB : bodyA;

        if (other === this.ground || this.stackedBricks.includes(other)) {
          this.lockBrick(this.fallingBrick, other);
          break;
        }
      }
    }
  }

  /**
   * Lock brick into stack collection and trigger physics impacts
   * @param {Matter.Body} brick - Falling brick
   * @param {Matter.Body} surface - Landing surface
   */
  lockBrick(brick, surface) {
    // 1. Settle active reference
    this.fallingBrick = null;
    this.stackedBricks.push(brick);

    // 2. Play acoustic landing thump
    const alignDiff = surface === this.ground ? 0 : Math.abs(brick.position.x - surface.position.x);
    const impactVolume = Math.max(0.4, 1.1 - alignDiff * 0.015);
    if (surface !== this.ground && alignDiff < 8) {
      // Perfect stack (will trigger playPrecisionChime via eventBus)
    } else {
      // Normal stack landing sound
      rubraSynth.playNormalStack(impactVolume);
      
      // Block cut sound (when overhanging/cut)
      if (surface !== this.ground && alignDiff >= 8) {
        rubraSynth.playBlockCut();
      }
    }

    // 3. Screen shake based on precision accuracy
    if (ENABLE_EFFECTS) {
      if (surface !== this.ground && alignDiff < 8) {
        // Subtle screen shake only on perfect stacks. Very small, duration under 120ms.
        this.screenShake = 2.5;
        this.screenShakeTimer = Date.now();
      } else {
        this.screenShake = 0;
        this.screenShakeTimer = 0;
      }
    } else {
      this.screenShake = surface === this.ground ? 4.0 : Math.max(1.0, 9.0 - alignDiff * 0.12);
    }

    // 4. Update Game State
    GameState.score++;
    GameState.bricksPlaced++;
    const currentHeight = parseFloat((GameState.score * 0.065).toFixed(3));
    GameState.towerHeight = currentHeight;
    this.dropper.speed = Math.min(6.8, 2.4 + GameState.score * 0.14); // speed up over progress

    // 5. Emit physical landing dust & visual particles
    if (ENABLE_EFFECTS) {
      if (surface !== this.ground && alignDiff < 8) {
        // Perfect stack: colorful particles (20–30 particles, fade out naturally, 60 FPS loop)
        this.createPerfectParticles(brick.position.x, brick.position.y);
      } else {
        // Normal stack: smaller particle burst
        this.createNormalParticles(brick.position.x, brick.position.y + 15);

        // When a block is cut/overhanging: small debris particles fall with gravity
        if (surface !== this.ground && alignDiff >= 8) {
          const vxDir = brick.position.x > surface.position.x ? 1 : -1;
          const debrisX = brick.position.x + (vxDir * 45);
          this.createDebrisParticles(debrisX, brick.position.y + 15, vxDir);
        }
      }
    } else {
      this.createDustParticles(brick.position.x, brick.position.y + 15);
    }

    // 6. Evaluate alignment precision (Combo bonus logic)
    if (surface !== this.ground) {
      if (alignDiff < 8) {
        // Perfect landing! Create golden halo ring visual
        this.glows.push({
          x: brick.position.x,
          y: brick.position.y,
          radius: 12,
          maxRadius: 120,
          alpha: 1.0,
          color: '#C4935A' // Gold
        });

        if (ENABLE_EFFECTS) {
          brick.isPerfect = true;
        }

        this.precisionCombo += 1;
        this.gameMessage = 'PERFECT ALIGNMENT';
        
        // Broadcast alignment
        eventBus.emit('precision-combo', this.precisionCombo);
      } else {
        this.precisionCombo = 0;
        this.gameMessage = 'SECURE CONTACT';
      }
    } else {
      this.gameMessage = 'FOUNDATION INITIATED';
    }

    // 7. Push camera upward as stack grows
    const topY = this.getHighestY();
    const midScreen = this.height * 0.55;
    if (topY < midScreen) {
      this.targetCameraY = midScreen - topY;
    }

    // 8. Broadcast game score updates
    console.log('score', GameState.score);
    eventBus.emit('score-updated', { 
      score: GameState.score, 
      bricks: GameState.bricksPlaced, 
      height: GameState.towerHeight 
    });
  }

  /**
   * Locate physical crest of stacked tower
   */
  getHighestY() {
    if (this.stackedBricks.length === 0) return this.height - 50;
    let highest = this.height - 50;
    for (const b of this.stackedBricks) {
      if (b.position.y < highest) {
        highest = b.position.y;
      }
    }
    return highest;
  }

  /**
   * Trigger physical collapse / Game over state
   */
  handleCollapse(quote) {
    this.gameStatus = 'collapsed';
    GameState.isRunning = false;
    this.gameMessage = quote || 'Rome was not built in a day.';

    // Sound boom
    rubraSynth.playThud(1.3, 1.4);

    eventBus.emit('game-status-changed', this.gameStatus);
  }

  /**
   * Handle brick missing the stack entirely
   */
  handleMiss() {
    if (this.fallingBrick) {
      Composite.remove(this.world, this.fallingBrick);
      this.fallingBrick = null;
    }
    
    // Settle stack as is or collapse if stack completely empty
    if (this.stackedBricks.length === 0) {
      this.handleCollapse('A structural miss.');
    } else {
      this.handleCollapse('Your tower has lost its balance.');
    }
  }

  /**
   * Check if any landed bricks slid off the screen (Matter.js collapse detection)
   */
  checkStackCollapse() {
    if (this.gameStatus !== 'playing') return;

    for (let i = 0; i < this.stackedBricks.length; i++) {
      const b = this.stackedBricks[i];
      // If a brick slides or falls off below screen or far outside lateral boundaries
      if (b.position.y > this.height + 150 || b.position.x < -100 || b.position.x > this.width + 100) {
        // Play structural break sound
        rubraSynth.playCreak();
        
        // Remove from list
        this.stackedBricks.splice(i, 1);
        Composite.remove(this.world, b);

        // Recalculate score
        GameState.score = this.stackedBricks.length;
        GameState.towerHeight = parseFloat((GameState.score * 0.065).toFixed(3));
        console.log('score', GameState.score);
        eventBus.emit('score-updated', { 
          score: GameState.score, 
          bricks: GameState.bricksPlaced, 
          height: GameState.towerHeight 
        });

        // Trigger immediate game over if stack fully collapsed
        if (this.stackedBricks.length === 0) {
          this.handleCollapse('Total structural failure.');
        }
        break;
      }
    }
  }

  /**
   * Generate lightweight dust particle cloud on impacts
   */
  createDustParticles(x, y) {
    const count = 18;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 80,
        y: y,
        vx: (Math.random() - 0.5) * 4.5,
        vy: -Math.random() * 2.8 - 0.5,
        size: Math.random() * 4 + 1.2,
        alpha: 1.0,
        color: '#7A2E10' // Terra dust
      });
    }
  }

  /**
   * Generate colorful particles for perfect stack (20-30 particles, fade naturally)
   */
  createPerfectParticles(x, y) {
    const count = Math.floor(Math.random() * 11) + 20; // 20-30 particles
    const colors = ['#C4935A', '#FF7040', '#C1440E', '#EAE0D5', '#FFD700', '#FF8C00'];
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 60,
        y: y,
        vx: (Math.random() - 0.5) * 5.0,
        vy: -Math.random() * 3.5 - 1.0,
        size: Math.random() * 3.5 + 1.5,
        alpha: 1.0,
        decay: Math.random() * 0.015 + 0.01, // natural fade out
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  /**
   * Generate smaller particle burst for normal stacks (8-12 particles)
   */
  createNormalParticles(x, y) {
    const count = Math.floor(Math.random() * 4) + 8; // 8-12 particles
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 50,
        y: y,
        vx: (Math.random() - 0.5) * 3.0,
        vy: -Math.random() * 2.0 - 0.5,
        size: Math.random() * 3 + 1.2,
        alpha: 1.0,
        decay: Math.random() * 0.025 + 0.02,
        color: '#7A2E10' // Terra dust
      });
    }
  }

  /**
   * Generate small debris particles that fall with gravity when cut/overhanging (5-8 particles)
   */
  createDebrisParticles(x, y, vxDir) {
    const count = Math.floor(Math.random() * 4) + 5; // 5-8 particles
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y,
        vx: vxDir * (Math.random() * 2.0 + 0.5) + (Math.random() - 0.5) * 0.5,
        vy: -Math.random() * 1.5, // slightly upwards/outwards, then gravity pulls down
        size: Math.random() * 3 + 2, // slightly chunkier debris
        alpha: 1.0,
        decay: Math.random() * 0.012 + 0.008, // slow fade as they fall
        color: '#7A2E10', // brick red
        isDebris: true // render as small squares
      });
    }
  }

  /**
   * Physics step & custom rendering tick loop
   */
  animate() {
    const loop = () => {
      this.ctx.fillStyle = '#1E1410'; // Rich charcoal background
      this.ctx.fillRect(0, 0, this.width, this.height);

      // Perform physics calculations
      this.updatePhysics();

      // Screen shake offsets
      let shakeX = 0;
      let shakeY = 0;
      if (this.screenShake > 0.1) {
        const elapsed = this.screenShakeTimer ? (Date.now() - this.screenShakeTimer) : 0;
        if (ENABLE_EFFECTS && elapsed > 120) {
          this.screenShake = 0;
        } else {
          shakeX = (Math.random() - 0.5) * this.screenShake;
          shakeY = (Math.random() - 0.5) * this.screenShake;
          this.screenShake *= ENABLE_EFFECTS ? 0.6 : 0.88; // rapid decay
        }
      }

      this.ctx.save();
      this.ctx.translate(shakeX, shakeY);

      // Interpolate camera scroll smooth easing
      this.cameraY += (this.targetCameraY - this.cameraY) * 0.08;

      // 1. Draw architectural grid lines
      this.ctx.strokeStyle = '#3D2E28'; // Ash grid lines
      this.ctx.lineWidth = 0.5;
      for (let x = 30; x < this.width; x += 40) {
        this.ctx.beginPath();
        this.ctx.moveTo(x, 0);
        this.ctx.lineTo(x, this.height);
        this.ctx.stroke();
      }
      for (let y = 30; y < this.height; y += 40) {
        const adjustedY = y + (this.cameraY % 40);
        this.ctx.beginPath();
        this.ctx.moveTo(0, adjustedY);
        this.ctx.lineTo(this.width, adjustedY);
        this.ctx.stroke();
      }

      // 2. Draw bedrock floor
      this.ctx.fillStyle = '#3D2E28'; // Ash bedrock solid floor
      this.ctx.fillRect(0, this.height - 50 + this.cameraY, this.width, 100);
      this.ctx.strokeStyle = '#7A2E10'; // Terra crust line
      this.ctx.lineWidth = 2.5;
      this.ctx.beginPath();
      this.ctx.moveTo(0, this.height - 50 + this.cameraY);
      this.ctx.lineTo(this.width, this.height - 50 + this.cameraY);
      this.ctx.stroke();

      // 3. Render active dropper marker line
      if (this.gameStatus === 'playing') {
        this.ctx.strokeStyle = 'rgba(234, 224, 213, 0.14)';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(60, 85);
        this.ctx.lineTo(this.width - 60, 85);
        this.ctx.stroke();

        let dropX = this.dropper.x;
        if (this.isMobile) {
          dropX = (this.mobileSliderVal / 100) * (this.width - 120) + 60;
        }
        
        // Golden/Kiln core drop point
        this.ctx.fillStyle = '#C1440E';
        this.ctx.beginPath();
        this.ctx.arc(dropX, 85, 5, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.strokeStyle = '#FF7040';
        this.ctx.stroke();
      }

      // 4. Render Stacked Bricks
      this.stackedBricks.forEach((b) => {
        this.ctx.save();
        this.ctx.translate(b.position.x, b.position.y + this.cameraY);
        this.ctx.rotate(b.angle);

        if (ENABLE_EFFECTS && b.isPerfect) {
          this.ctx.save();
          this.ctx.shadowColor = '#FF7040';
          this.ctx.shadowBlur = 14 + Math.sin(Date.now() * 0.007) * 4;
          this.ctx.fillStyle = 'rgba(193, 68, 14, 0.22)';
          this.ctx.fillRect(-45, -15, 90, 30);
          this.ctx.restore();
        }

        // Solid brick shape
        this.ctx.fillStyle = '#7A2E10'; // Terra brick core
        this.ctx.fillRect(-45, -15, 90, 30);

        // Organic chamfered highlight border
        this.ctx.strokeStyle = 'rgba(234, 224, 213, 0.08)';
        this.ctx.lineWidth = 1.5;
        this.ctx.strokeRect(-45, -15, 90, 30);

        // Architectural clay textures (micro-dots)
        this.ctx.fillStyle = 'rgba(8, 6, 4, 0.2)';
        for (let j = 0; j < 6; j++) {
          this.ctx.fillRect(-45 + (j * 15) % 90, -15 + (j * 7) % 30, 2, 2);
        }

        this.ctx.restore();
      });

      // 5. Render Active Falling Brick
      if (this.fallingBrick) {
        this.ctx.save();
        this.ctx.translate(this.fallingBrick.position.x, this.fallingBrick.position.y + this.cameraY);
        this.ctx.rotate(this.fallingBrick.angle);

        // Intense Kiln-Red thermal glow
        this.ctx.fillStyle = '#C1440E';
        this.ctx.shadowColor = '#C1440E';
        this.ctx.shadowBlur = 12;
        this.ctx.fillRect(-45, -15, 90, 30);

        // Gold border glow line
        this.ctx.strokeStyle = '#FF7040';
        this.ctx.lineWidth = 1.5;
        this.ctx.strokeRect(-45, -15, 90, 30);

        this.ctx.restore();
      }

      // 6. Draw perfect alignment rings (Gold halos)
      this.glows.forEach((g, idx) => {
        g.radius += (g.maxRadius - g.radius) * 0.12;
        g.alpha -= 0.03;

        if (g.alpha <= 0) {
          this.glows.splice(idx, 1);
          return;
        }

        this.ctx.save();
        this.ctx.strokeStyle = g.color;
        this.ctx.globalAlpha = g.alpha;
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(g.x, g.y + this.cameraY, g.radius, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.restore();
      });
      this.ctx.globalAlpha = 1.0;

      // 7. Draw physical dust clouds & debris
      this.particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08; // gravity pull
        
        const decay = p.decay || 0.024;
        p.alpha -= decay;

        if (p.alpha <= 0) {
          this.particles.splice(idx, 1);
          return;
        }

        this.ctx.save();
        this.ctx.fillStyle = p.color;
        this.ctx.globalAlpha = p.alpha;
        if (p.isDebris) {
          this.ctx.fillRect(p.x - p.size / 2, p.y + this.cameraY - p.size / 2, p.size, p.size);
        } else {
          this.ctx.fillRect(p.x, p.y + this.cameraY, p.size, p.size);
        }
        this.ctx.restore();
      });
      this.ctx.globalAlpha = 1.0;

      this.ctx.restore(); // Undo screenShake translate

      this.animationId = requestAnimationFrame(loop);
    };

    loop();
  }

  /**
   * Update internal physics clock & positions
   */
  updatePhysics() {
    if (this.gameStatus !== 'playing') return;

    // Step physics engine (16.66ms for 60 FPS)
    Engine.update(this.engine, 16.666);

    // Dynamic desktop dropper sweep slider
    if (!this.isMobile) {
      this.dropper.x += this.dropper.speed * this.dropper.dir;
      const margin = 70;
      if (this.dropper.x >= this.width - margin) {
        this.dropper.dir = -1;
      } else if (this.dropper.x <= margin) {
        this.dropper.dir = 1;
      }
    }

    // Monitor active falling bounds
    if (this.fallingBrick) {
      if (this.fallingBrick.position.y > this.height + 200) {
        this.handleMiss();
      }
    }

    // Monitor pile tumble sliding
    this.checkStackCollapse();
  }

  /**
   * Safely detach listeners and wipe out loops
   */
  destroy() {
    try {
      if (this.animationId) {
        cancelAnimationFrame(this.animationId);
      }
      if (this.engine && this.world) {
        if (typeof Composite !== 'undefined' && typeof Composite.clear === 'function') {
          Composite.clear(this.world, false);
        } else if (typeof World !== 'undefined' && typeof World.clear === 'function') {
          World.clear(this.world, false);
        }
        
        if (typeof Engine !== 'undefined' && typeof Engine.clear === 'function') {
          Engine.clear(this.engine);
        }
      }
    } catch (err) {
      console.error('PhysicsGame: Error during destroy:', err);
    }
  }
}

export default PhysicsGame;
