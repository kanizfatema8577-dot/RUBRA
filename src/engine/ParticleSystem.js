/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * ParticleSystem
 * Manages ambient, physical dust particles representing kiln charcoal and fired
 * clay fragments drifting upwards and reacting smoothly to mouse proximity forces.
 */
export class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.maxParticles = 80;
    this.active = false;
    this.mouseX = 0;
    this.mouseY = 0;
    this.mouseRadius = 140;
    this.resizeHandler = this.resize.bind(this);
  }

  /**
   * Boot the system and create initial particle clouds
   */
  init() {
    this.active = true;
    this.resize();
    window.addEventListener('resize', this.resizeHandler);
    this.createParticles();
  }

  /**
   * Instantiate base list of particles
   */
  createParticles() {
    this.particles = [];
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push(this.generateParticle(true));
    }
  }

  /**
   * Generate an individual particle definition
   * @param {boolean} randomY 
   * @returns {Object}
   */
  generateParticle(randomY = false) {
    const w = this.canvas.width;
    const h = this.canvas.height;
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + 15,
      size: Math.random() * 2 + 0.6,
      speedX: (Math.random() - 0.5) * 0.35,
      speedY: -(Math.random() * 0.55 + 0.25), // continuous upward drift
      alpha: Math.random() * 0.45 + 0.15,
      maxAlpha: Math.random() * 0.6 + 0.2,
      colorType: Math.random() > 0.45 ? 'clay' : 'spark', // glowing red clay ember or light-dust
      wiggle: Math.random() * 100,
      wiggleSpeed: Math.random() * 0.02 + 0.006
    };
  }

  /**
   * Fit canvas dimensions to enclosing screen envelope
   */
  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    this.canvas.width = rect ? rect.width : window.innerWidth;
    this.canvas.height = rect ? rect.height : window.innerHeight;
  }

  /**
   * Update active mouse positions for physics interaction
   */
  setMouse(x, y) {
    this.mouseX = x;
    this.mouseY = y;
  }

  /**
   * Evaluate positions, velocities, and repulsion dynamics
   */
  update() {
    if (!this.active || !this.ctx) return;

    const w = this.canvas.width;
    const h = this.canvas.height;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      p.wiggle += p.wiggleSpeed;
      const wiggleOffset = Math.sin(p.wiggle) * 0.12;

      let vx = p.speedX + wiggleOffset;
      let vy = p.speedY;

      // Distance checking for cursor repulsion
      const dx = p.x - this.mouseX;
      const dy = p.y - this.mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < this.mouseRadius) {
        const force = (this.mouseRadius - dist) / this.mouseRadius;
        const angle = Math.atan2(dy, dx);
        // Push particles smoothly outward away from cursor path
        vx += Math.cos(angle) * force * 1.6;
        vy += Math.sin(angle) * force * 1.6;
      }

      p.x += vx;
      p.y += vy;

      // Wrap horizontal borders
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;

      // Regenerate if drifted completely above screen
      if (p.y < -15) {
        this.particles[i] = this.generateParticle(false);
      }
    }
  }

  /**
   * Render composite particle paths on viewport frame
   */
  draw() {
    if (!this.active || !this.ctx) return;
    const ctx = this.ctx;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

      if (p.colorType === 'spark') {
        // glowing kiln charcoal embers
        ctx.fillStyle = `rgba(193, 68, 14, ${p.alpha})`;
        ctx.shadowColor = '#ff7040';
        ctx.shadowBlur = p.size * 2.5;
      } else {
        // soft, dry clay particulate
        ctx.fillStyle = `rgba(165, 141, 128, ${p.alpha * 0.55})`;
        ctx.shadowBlur = 0;
      }

      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Shutdown handlers
   */
  destroy() {
    this.active = false;
    window.removeEventListener('resize', this.resizeHandler);
  }
}

export default ParticleSystem;
