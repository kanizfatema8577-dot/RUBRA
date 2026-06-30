/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';

interface Brick3DCanvasProps {
  onCrackClickCount?: (count: number) => void;
  isCrackedExternal?: boolean;
  onBrickClick?: (count: number) => void;
}

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface Face {
  indices: number[];
  normal: Point3D;
  colorType: 'front' | 'back' | 'top' | 'bottom' | 'left' | 'right';
}

export default function Brick3DCanvas({ onCrackClickCount, isCrackedExternal, onBrickClick }: Brick3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Interaction states
  const [clickCount, setClickCount] = useState(0);
  const [isCracked, setIsCracked] = useState(false);
  const [showStillStanding, setShowStillStanding] = useState(false);

  // Parallax angles
  const targetRotation = useRef({ pitch: 0.15, yaw: -0.4 });
  const currentRotation = useRef({ pitch: 0.15, yaw: -0.4 });

  // Gyroscope tracking
  const [hasGyro, setHasGyro] = useState(false);

  // Click tracking position for ripples
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number; opacity: number }[]>([]);

  // Smear trail particles (Egg 4)
  const trailParticles = useRef<{ x: number; y: number; alpha: number; vx: number; vy: number; size: number }[]>([]);
  const lastMousePos = useRef({ x: 0, y: 0, time: 0 });
  const swiftSwipes = useRef<{ time: number }[]>([]);
  const isSmearing = useRef(false);

  // Sync with external crack trigger
  useEffect(() => {
    if (isCrackedExternal !== undefined) {
      setIsCracked(isCrackedExternal);
      if (isCrackedExternal) {
        setShowStillStanding(true);
        setTimeout(() => setShowStillStanding(false), 3000);
      }
    }
  }, [isCrackedExternal]);

  // Handle click to crack (Egg 3)
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isCracked) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Ripple effect on click
    const newRipple = { id: Date.now(), x, y, opacity: 0.8 };
    setRipples((prev) => [...prev, newRipple]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
    }, 1000);

    const nextCount = clickCount + 1;
    setClickCount(nextCount);
    console.log('Brick clicked');
    if (onCrackClickCount) {
      onCrackClickCount(nextCount);
    }
    if (onBrickClick) {
      onBrickClick(nextCount);
    }

    if (nextCount === 9) {
      setIsCracked(true);
      setShowStillStanding(true);
      // Reassemble after 4 seconds
      setTimeout(() => {
        setIsCracked(false);
        setClickCount(0);
        setShowStillStanding(false);
        if (onCrackClickCount) onCrackClickCount(0);
      }, 4000);
    }
  };

  // Gyroscope effect
  useEffect(() => {
    const handleDeviceOrientation = (event: DeviceOrientationEvent) => {
      if (event.beta === null || event.gamma === null) return;
      setHasGyro(true);

      // Map phone tilt directly to rotations
      // beta (pitch: forward/backward tilt) maps to pitch rotation
      // gamma (roll: left/right tilt) maps to yaw rotation
      const betaRad = (event.beta - 45) * (Math.PI / 180) * 0.3; // Center around 45 deg tilt
      const gammaRad = event.gamma * (Math.PI / 180) * 0.3;

      targetRotation.current.pitch = Math.max(-0.6, Math.min(0.6, betaRad));
      targetRotation.current.yaw = Math.max(-0.8, Math.min(0.8, gammaRad));
    };

    // Request permissions for iOS if needed
    if (
      typeof window !== 'undefined' &&
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      typeof (DeviceOrientationEvent as any).requestPermission === 'function'
    ) {
      // Typically needs user interaction to activate, so we listen to first touch
      const requestGyro = () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (DeviceOrientationEvent as any)
          .requestPermission()
          .then((response: string) => {
            if (response === 'granted') {
              window.addEventListener('deviceorientation', handleDeviceOrientation);
            }
          })
          .catch(console.error);
        window.removeEventListener('touchstart', requestGyro);
      };
      window.addEventListener('touchstart', requestGyro);
      return () => window.removeEventListener('touchstart', requestGyro);
    } else {
      window.addEventListener('deviceorientation', handleDeviceOrientation);
    }

    return () => {
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
    };
  }, []);

  // Mouse move parallax
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (hasGyro) return; // Gyroscope overrides mouse parallax on mobile

      const width = window.innerWidth;
      const height = window.innerHeight;

      // Normalize to -0.5 to 0.5
      const mouseX = (e.clientX / width) - 0.5;
      const mouseY = (e.clientY / height) - 0.5;

      // Map to target angles (15° rotation on both axes is ~0.26 radians)
      targetRotation.current.yaw = mouseX * 0.6; // yaw
      targetRotation.current.pitch = mouseY * 0.4; // pitch

      // Smear trail detection (Egg 4)
      const now = performance.now();
      const last = lastMousePos.current;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      const dt = now - last.time;

      if (dt > 0) {
        const speed = Math.sqrt(dx * dx + dy * dy) / dt; // pixels per ms
        if (speed > 2.5) {
          // Swift mouse movement! Create smear particles
          for (let i = 0; i < 4; i++) {
            trailParticles.current.push({
              x: e.clientX,
              y: e.clientY,
              alpha: 0.8,
              vx: (Math.random() - 0.5) * 2 - dx * 0.05,
              vy: (Math.random() - 0.5) * 2 - dy * 0.05,
              size: Math.random() * 8 + 4,
            });
          }

          // Check if it's a "swipe" across the center width
          const crossedCenter = (last.x < width / 2 && e.clientX > width / 2) || (last.x > width / 2 && e.clientX < width / 2);
          if (crossedCenter) {
            swiftSwipes.current.push({ time: now });
            // Keep only swipes in last 1.5s
            swiftSwipes.current = swiftSwipes.current.filter((s) => now - s.time < 1500);

            if (swiftSwipes.current.length >= 3) {
              isSmearing.current = true;
              setTimeout(() => {
                isSmearing.current = false;
                swiftSwipes.current = [];
              }, 4000);
            }
          }
        }
      }

      lastMousePos.current = { x: e.clientX, y: e.clientY, time: now };
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [hasGyro]);

  // Main 3D Canvas rendering loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    // Resize handler
    const handleResize = () => {
      const container = containerRef.current;
      if (!container) return;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };

    const resizeObserver = new ResizeObserver(handleResize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    handleResize();

    // Brick original size (in 3D space units)
    // 3:1.2:1.5 ratio fits perfectly on screen
    const w = 120;
    const h = 40;
    const d = 55;

    // 8 core vertices representing the brick
    const baseVertices: Point3D[] = [
      { x: -w, y: -h, z: -d }, // 0
      { x: w, y: -h, z: -d },  // 1
      { x: w, y: h, z: -d },   // 2
      { x: -w, y: h, z: -d },  // 3
      { x: -w, y: -h, z: d },  // 4
      { x: w, y: -h, z: d },   // 5
      { x: w, y: h, z: d },    // 6
      { x: -w, y: h, z: d },   // 7
    ];

    // 6 faces of the rectangular prism
    const faces: Face[] = [
      { indices: [4, 5, 6, 7], normal: { x: 0, y: 0, z: 1 }, colorType: 'front' },
      { indices: [1, 0, 3, 2], normal: { x: 0, y: 0, z: -1 }, colorType: 'back' },
      { indices: [0, 1, 5, 4], normal: { x: 0, y: -1, z: 0 }, colorType: 'top' },
      { indices: [3, 2, 6, 7], normal: { x: 0, y: 1, z: 0 }, colorType: 'bottom' },
      { indices: [0, 4, 7, 3], normal: { x: -1, y: 0, z: 0 }, colorType: 'left' },
      { indices: [1, 5, 6, 2], normal: { x: 1, y: 0, z: 0 }, colorType: 'right' },
    ];

    // Ambient slow rotation angles
    let ambientPitch = 0.15;
    let ambientYaw = -0.4;
    let ambientTime = 0;

    // Light vector (from top-left front: normalized)
    const lightSource = { x: -0.6, y: -0.7, z: 0.35 };

    const render = () => {
      if (!canvas || !ctx) return;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // Smooth out ambient angles
      ambientTime += 0.005;
      ambientPitch = 0.12 + Math.sin(ambientTime) * 0.04;
      ambientYaw = -0.3 + Math.cos(ambientTime * 0.7) * 0.08;

      // Interpolate current rotation toward ambient + target parallax
      currentRotation.current.pitch += (targetRotation.current.pitch + ambientPitch - currentRotation.current.pitch) * 0.08;
      currentRotation.current.yaw += (targetRotation.current.yaw + ambientYaw - currentRotation.current.yaw) * 0.08;

      const pitch = currentRotation.current.pitch;
      const yaw = currentRotation.current.yaw;

      // 3D rotation function
      const rotatePoint = (p: Point3D): Point3D => {
        // Yaw (around Y)
        const cosY = Math.cos(yaw);
        const sinY = Math.sin(yaw);
        let x1 = p.x * cosY + p.z * sinY;
        let z1 = -p.x * sinY + p.z * cosY;

        // Pitch (around X)
        const cosP = Math.cos(pitch);
        const sinP = Math.sin(pitch);
        let y2 = p.y * cosP - z1 * sinP;
        let z2 = p.y * sinP + z1 * cosP;

        return { x: x1, y: y2, z: z2 };
      };

      // Transform all vertices
      const transformed: Point3D[] = baseVertices.map((v) => rotatePoint(v));

      // Handle split logic if cracked (Egg 3)
      let finalVerticesLeft = [...transformed];
      let finalVerticesRight = [...transformed];
      const crackOffset = isCracked ? 42 : 0; // split distance

      if (isCracked) {
        // Shift left half of vertices along local rotated left axis
        // Left vertices in original space: X is negative (0, 3, 4, 7)
        // Right vertices in original space: X is positive (1, 2, 5, 6)
        // Shift direction: approximate rotated X axis (which is [cosY, 0, -sinY])
        const shiftX = Math.cos(yaw) * crackOffset;
        const shiftZ = -Math.sin(yaw) * crackOffset;

        finalVerticesLeft = transformed.map((v, idx) => {
          if ([0, 3, 4, 7].includes(idx)) {
            return { x: v.x - shiftX * 0.7, y: v.y, z: v.z - shiftZ * 0.7 };
          }
          return v;
        });

        finalVerticesRight = transformed.map((v, idx) => {
          if ([1, 2, 5, 6].includes(idx)) {
            return { x: v.x + shiftX * 0.7, y: v.y, z: v.z + shiftZ * 0.7 };
          }
          return v;
        });
      }

      // Projection parameters
      const scale = Math.min(canvas.width, canvas.height) * 0.0016 + 1.25;
      const projDistance = 800;

      const projectPoint = (p: Point3D) => {
        const factor = projDistance / (p.z + projDistance);
        return {
          x: p.x * factor * scale + cx,
          y: p.y * factor * scale + cy,
        };
      };

      // Clear canvas with deep void
      ctx.fillStyle = '#080604';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // --- RENDER DUST PARTICLES AND SMEAR TRAILS IN THE BACKGROUND ---
      // Update & Render Quick Smear Trail (Egg 4)
      if (trailParticles.current.length > 0) {
        ctx.save();
        trailParticles.current.forEach((p, idx) => {
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= isSmearing.current ? 0.005 : 0.02; // Slower fade if full smear triggered
          p.size *= 0.98;

          if (p.alpha <= 0) {
            trailParticles.current.splice(idx, 1);
            return;
          }

          // Clay terracotta smear color
          ctx.fillStyle = `rgba(122, 46, 16, ${p.alpha * (isSmearing.current ? 0.9 : 0.4)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      // --- SHADOW PROJECTION ---
      // Real-time shadow falling on the ground below the brick
      // Ground plane is cy + 220
      const groundY = cy + Math.min(220, canvas.height * 0.35);
      ctx.save();
      ctx.beginPath();

      // Project each transformed vertex onto the ground plane from the top-left light source
      const shadowPoints = transformed.map((v) => {
        // Shift shadow based on vertex height and lighting source angle
        const dy = groundY - (v.y * scale + cy);
        const sx = (v.x * scale + cx) + dy * 0.45; // Stretched shadow to bottom-right
        const sy = groundY + (v.z * scale * 0.3); // Flattened depth
        return { x: sx, y: sy };
      });

      // Draw convex hull or just the bottom shadow footprint
      // To keep it simple and beautiful, draw a blended polygon of the bottom vertices
      const shadowIndices = [0, 1, 5, 6, 2, 3]; // Footprint vertices
      ctx.moveTo(shadowPoints[shadowIndices[0]].x, shadowPoints[shadowIndices[0]].y);
      for (let i = 1; i < shadowIndices.length; i++) {
        const p = shadowPoints[shadowIndices[i]];
        ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      // Dense, soft shadow color (fired warmth baked in)
      const grad = ctx.createRadialGradient(cx, groundY, 20, cx + 50, groundY, 220);
      grad.addColorStop(0, 'rgba(14, 10, 8, 0.9)');
      grad.addColorStop(0.3, 'rgba(8, 6, 4, 0.7)');
      grad.addColorStop(1, 'rgba(8, 6, 4, 0)');
      ctx.fillStyle = grad;
      ctx.filter = 'blur(16px)'; // Canvas soft blur filter (highly supported)
      ctx.fill();
      ctx.restore();

      // --- DRAW GLOW CORE (IF CRACKED - Egg 3) ---
      if (isCracked) {
        ctx.save();
        // Inner molten glow between left and right sides
        const centerLeft = projectPoint(finalVerticesLeft[1]); // connecting edges
        const centerRight = projectPoint(finalVerticesRight[0]);
        const centerLeftBottom = projectPoint(finalVerticesLeft[2]);
        const centerRightBottom = projectPoint(finalVerticesRight[3]);

        // Draw glowing molten polygon core
        ctx.beginPath();
        ctx.moveTo(centerLeft.x, centerLeft.y);
        ctx.lineTo(centerRight.x, centerRight.y);
        ctx.lineTo(centerRightBottom.x, centerRightBottom.y);
        ctx.lineTo(centerLeftBottom.x, centerLeftBottom.y);
        ctx.closePath();

        const glowGrad = ctx.createLinearGradient(centerLeft.x, centerLeft.y, centerRight.x, centerRight.y);
        glowGrad.addColorStop(0, '#C1440E');
        glowGrad.addColorStop(0.5, '#FF7040');
        glowGrad.addColorStop(1, '#C1440E');
        ctx.fillStyle = glowGrad;
        ctx.shadowColor = '#FF7040';
        ctx.shadowBlur = 40;
        ctx.fill();
        ctx.restore();
      }

      // --- FACES SHADING & RENDERING ---
      // We will render both halves if cracked, otherwise just normal brick faces
      const drawBrickHalf = (verticesToUse: Point3D[], isLeftHalf: boolean) => {
        // For rendering, sort faces by average Z depth of rotated vertices to handle overlap (Painter's Algorithm)
        const faceWithDepths = faces.map((face) => {
          const faceVertices = face.indices.map((idx) => verticesToUse[idx]);
          const avgZ = faceVertices.reduce((sum, v) => sum + v.z, 0) / 4;
          return { face, avgZ };
        });

        // Sort back to front (largest Z to smallest Z)
        faceWithDepths.sort((a, b) => b.avgZ - a.avgZ);

        faceWithDepths.forEach(({ face }) => {
          // Calculate rotated normal
          // Pitch & Yaw are applied to normal
          const cosY = Math.cos(yaw);
          const sinY = Math.sin(yaw);
          const cosP = Math.cos(pitch);
          const sinP = Math.sin(pitch);

          // Original local normal
          const ln = face.normal;

          // Rotated normal coordinates
          // Yaw
          let nx = ln.x * cosY + ln.z * sinY;
          let nz1 = -ln.x * sinY + ln.z * cosY;
          // Pitch
          let ny = ln.y * cosP - nz1 * sinP;
          let nz = ln.y * sinP + nz1 * cosP;

          // Backface culling: if normal.z < 0 (facing away from user in our depth setup), skip
          if (nz < -0.05) return;

          // Compute diffuse lighting (dot product with lightSource)
          const dot = nx * lightSource.x + ny * lightSource.y + nz * lightSource.z;
          // Normalize to [0.15, 0.95] for warm, rich contrast
          const diffuse = Math.max(0.15, Math.min(0.95, (dot + 1) / 2));

          // Project vertices of this face
          const p0 = projectPoint(verticesToUse[face.indices[0]]);
          const p1 = projectPoint(verticesToUse[face.indices[1]]);
          const p2 = projectPoint(verticesToUse[face.indices[2]]);
          const p3 = projectPoint(verticesToUse[face.indices[3]]);

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.closePath();

          // Clip to face so we can apply organic clay texture!
          ctx.clip();

          // Solid face color base (kiln fired warmth)
          // Low diffuse is shadow (char/terra), High is lit glow (kiln/glow)
          let r = Math.round(30 + diffuse * 170); // 30 -> 200
          let g = Math.round(20 + diffuse * 80);  // 20 -> 100
          let b = Math.round(16 + diffuse * 32);  // 16 -> 48

          // Highlight gold/glow touches for top face
          if (face.colorType === 'top') {
            r = Math.round(r * 1.15);
            g = Math.round(g * 1.1);
          }

          ctx.fillStyle = `rgb(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)})`;
          ctx.fill();

          // Organic clay pores and noise texture (Layer 1 Ambient feel)
          ctx.fillStyle = 'rgba(8, 6, 4, 0.25)';
          const faceWidth = Math.abs(p1.x - p0.x) || 100;
          const faceHeight = Math.abs(p2.y - p1.y) || 50;

          // Deterministic seed noise based on face color type to avoid jitter
          let noiseSeedVal = Number(face.indices.join(''));
          const randomSeeded = () => {
            const x = Math.sin(noiseSeedVal++) * 10000;
            return x - Math.floor(x);
          };

          // Draw hand-fired pits & pores
          for (let k = 0; k < 65; k++) {
            const px = p0.x + randomSeeded() * (p2.x - p0.x);
            const py = p0.y + randomSeeded() * (p2.y - p0.y);
            const size = randomSeeded() * 1.8 + 0.4;
            ctx.beginPath();
            ctx.arc(px, py, size, 0, Math.PI * 2);
            ctx.fill();
          }

          // Draw some organic hand-kneaded line cracks
          ctx.strokeStyle = 'rgba(8, 6, 4, 0.4)';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          const startX = p0.x + randomSeeded() * faceWidth * 0.5;
          const startY = p0.y + randomSeeded() * faceHeight * 0.5;
          ctx.moveTo(startX, startY);
          ctx.lineTo(startX + (randomSeeded() - 0.5) * 15, startY + (randomSeeded() - 0.5) * 15);
          ctx.stroke();

          // Specular hand-fired glaze highlight (Glow edge)
          if (diffuse > 0.6) {
            ctx.strokeStyle = `rgba(255, 112, 64, ${(diffuse - 0.6) * 0.5})`;
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }

          // Chamfered bezel outlines for realistic concrete/brick density
          ctx.strokeStyle = 'rgba(234, 224, 213, 0.08)';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.restore();
        });
      };

      if (isCracked) {
        // Draw separate left and right halves of the split brick
        drawBrickHalf(finalVerticesLeft, true);
        drawBrickHalf(finalVerticesRight, false);
      } else {
        // Draw normal solid single brick
        drawBrickHalf(transformed, false);
      }

      // --- CLICK RIPPLES & GLOW RING ---
      ripples.forEach((r) => {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 112, 64, ${r.opacity})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, (1 - r.opacity) * 120, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, [clickCount, isCracked, ripples]);

  return (
    <div ref={containerRef} id="brick-container" className="w-full h-full relative overflow-hidden select-none cursor-pointer">
      <canvas
        ref={canvasRef}
        id="brick-3d-canvas"
        className="w-full h-full block"
        onClick={handleCanvasClick}
      />

      {/* Easter Egg 3: "Still Standing" Molten Crack text */}
      {showStillStanding && (
        <div
          id="brick-molten-text"
          className="absolute inset-x-0 bottom-12 text-center pointer-events-none transition-all duration-1000"
        >
          <p className="font-serif italic text-4xl text-glow tracking-widest uppercase transition-all">
            Still standing.
          </p>
          <p className="font-mono text-[9px] text-dust tracking-[0.4em] uppercase mt-2">
            9 millennia in molten red
          </p>
        </div>
      )}

      {/* Guide label (Barely-visible) */}
      <div id="brick-interaction-hint" className="absolute top-4 left-4 font-mono text-[8px] text-dust tracking-[0.3em] uppercase opacity-40 select-none pointer-events-none">
        {hasGyro ? 'GYROSCOPE ACTIVE · TILT PHONE' : 'DRAG TO PARALLAX · CLICK 9 TIMES TO UNLEASH'}
      </div>
    </div>
  );
}
