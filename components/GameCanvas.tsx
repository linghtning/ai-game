import React, { useEffect, useRef } from 'react';
import { Vector2, BossConfig, Player, Boss, Bullet, Particle, PatternType } from '../types';
import { GAME_WIDTH, GAME_HEIGHT, PLAYER_RADIUS, PLAYER_FIRE_RATE } from '../constants';

interface GameCanvasProps {
  bossConfig: BossConfig;
  onGameOver: (score: number, win: boolean) => void;
  onScoreUpdate: (score: number, hp: number, maxHp: number, bossHp: number, bossMaxHp: number) => void;
  isPlaying: boolean;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ bossConfig, onGameOver, onScoreUpdate, isPlaying }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  
  // Game State Refs (Mutable for performance)
  const gameState = useRef({
    frames: 0,
    player: {
      id: 'p1',
      pos: { x: GAME_WIDTH / 2, y: GAME_HEIGHT - 100 },
      velocity: { x: 0, y: 0 },
      radius: PLAYER_RADIUS, // Hitbox
      color: '#60a5fa',
      hp: 100,
      maxHp: 100,
      score: 0,
      iframes: 0
    } as Player,
    boss: {
      id: 'boss',
      pos: { x: GAME_WIDTH / 2, y: 150 },
      velocity: { x: 0, y: 0 },
      radius: 40,
      color: bossConfig.visualColor,
      hp: bossConfig.hp,
      maxHp: bossConfig.hp,
      currentPhaseIndex: 0,
      phaseTimer: 0,
      config: bossConfig
    } as Boss,
    bullets: [] as Bullet[],
    particles: [] as Particle[],
    input: {
      left: false, right: false, up: false, down: false, shoot: false,
      mouseX: GAME_WIDTH / 2, mouseY: GAME_HEIGHT / 2
    }
  });

  // Initialization
  useEffect(() => {
    // Reset state on mount or new boss
    gameState.current.boss = {
      id: 'boss',
      pos: { x: GAME_WIDTH / 2, y: 150 },
      velocity: { x: 0, y: 0 },
      radius: 40,
      color: bossConfig.visualColor,
      hp: bossConfig.hp,
      maxHp: bossConfig.hp,
      currentPhaseIndex: 0,
      phaseTimer: 0,
      config: bossConfig
    };
    gameState.current.player.hp = 100;
    gameState.current.player.score = 0;
    gameState.current.player.iframes = 0;
    gameState.current.bullets = [];
    gameState.current.particles = [];
  }, [bossConfig]);

  // Input Listeners
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const scaleX = GAME_WIDTH / rect.width;
      const scaleY = GAME_HEIGHT / rect.height;
      
      gameState.current.input.mouseX = (e.clientX - rect.left) * scaleX;
      gameState.current.input.mouseY = (e.clientY - rect.top) * scaleY;
      gameState.current.input.shoot = true; // Auto shoot on mouse
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!canvasRef.current) return;
      e.preventDefault(); // Prevent scrolling
      const rect = canvasRef.current.getBoundingClientRect();
      const scaleX = GAME_WIDTH / rect.width;
      const scaleY = GAME_HEIGHT / rect.height;
      
      const touch = e.touches[0];
      gameState.current.input.mouseX = (touch.clientX - rect.left) * scaleX;
      gameState.current.input.mouseY = (touch.clientY - rect.top) * scaleY;
      gameState.current.input.shoot = true;
    };

    window.addEventListener('mousemove', handleMouseMove);
    canvasRef.current?.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      canvasRef.current?.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  // Main Loop
  const update = () => {
    if (!isPlaying) return;
    
    const state = gameState.current;
    state.frames++;

    // --- Update Player ---
    // Smooth follow mouse
    const dx = state.input.mouseX - state.player.pos.x;
    const dy = state.input.mouseY - state.player.pos.y;
    state.player.pos.x += dx * 0.15; // Smooth lag
    state.player.pos.y += dy * 0.15;
    
    // Clamp to screen
    state.player.pos.x = Math.max(10, Math.min(GAME_WIDTH - 10, state.player.pos.x));
    state.player.pos.y = Math.max(10, Math.min(GAME_HEIGHT - 10, state.player.pos.y));

    // Player Shooting
    if (state.input.shoot && state.frames % PLAYER_FIRE_RATE === 0) {
        state.bullets.push({
            id: `p-bullet-${state.frames}`,
            pos: { x: state.player.pos.x, y: state.player.pos.y - 15 },
            velocity: { x: 0, y: -20 },
            radius: 4,
            color: '#a5f3fc', // cyan-200
            damage: 10,
            isEnemy: false
        });
        
        // Double shot upgrade logic (visual) could go here
    }

    if (state.player.iframes > 0) state.player.iframes--;

    // --- Update Boss ---
    if (state.boss.hp > 0) {
        const boss = state.boss;
        const phase = boss.config.phases[boss.currentPhaseIndex];
        
        // Simple Boss Movement (Hover)
        boss.pos.x += Math.sin(state.frames * 0.02) * 2;
        boss.pos.y = 150 + Math.sin(state.frames * 0.03) * 20;

        // Phase Logic
        boss.phaseTimer++;
        if (boss.phaseTimer > phase.duration) {
            boss.currentPhaseIndex = (boss.currentPhaseIndex + 1) % boss.config.phases.length;
            boss.phaseTimer = 0;
        }

        // Firing Logic
        if (state.frames % phase.fireRate === 0) {
            spawnPattern(boss.pos, phase, state.frames, state.player.pos);
        }
    } else {
        // Boss Defeated Animation state or Trigger Game Over Win
        if (state.boss.hp <= 0 && state.particles.length === 0) { // Wait for explosions
             onGameOver(state.player.score, true);
             return; // Stop updating
        }
    }

    // --- Update Bullets ---
    for (let i = state.bullets.length - 1; i >= 0; i--) {
        const b = state.bullets[i];
        b.pos.x += b.velocity.x;
        b.pos.y += b.velocity.y;

        // Clean up off-screen
        if (b.pos.x < -50 || b.pos.x > GAME_WIDTH + 50 || b.pos.y < -50 || b.pos.y > GAME_HEIGHT + 50) {
            state.bullets.splice(i, 1);
            continue;
        }

        // Collision: Player Bullet vs Boss
        if (!b.isEnemy && state.boss.hp > 0) {
            const dist = Math.hypot(b.pos.x - state.boss.pos.x, b.pos.y - state.boss.pos.y);
            if (dist < state.boss.radius + b.radius) {
                state.boss.hp -= b.damage;
                state.player.score += 10;
                spawnParticles(b.pos, b.color, 3);
                state.bullets.splice(i, 1);
                
                // Boss death explosion trigger
                if (state.boss.hp <= 0) {
                     spawnParticles(state.boss.pos, state.boss.color, 100);
                     state.player.score += 5000;
                }
                continue;
            }
        }

        // Collision: Enemy Bullet vs Player
        if (b.isEnemy && state.player.hp > 0 && state.player.iframes === 0) {
            // Hitbox is small (grazing)
            const dist = Math.hypot(b.pos.x - state.player.pos.x, b.pos.y - state.player.pos.y);
            if (dist < state.player.radius + b.radius - 2) { // Tight hitbox
                state.player.hp -= 10;
                state.player.iframes = 60; // 1 sec invincibility
                spawnParticles(state.player.pos, '#ff0000', 10);
                state.bullets.splice(i, 1);
                
                if (state.player.hp <= 0) {
                    onGameOver(state.player.score, false);
                }
                continue;
            }
        }
    }

    // --- Update Particles ---
    for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.pos.x += p.velocity.x;
        p.pos.y += p.velocity.y;
        p.life--;
        p.radius *= 0.95; // Shrink
        if (p.life <= 0) state.particles.splice(i, 1);
    }

    // Sync UI less frequently
    if (state.frames % 10 === 0) {
        onScoreUpdate(
            state.player.score, 
            state.player.hp, 
            state.player.maxHp, 
            Math.max(0, state.boss.hp), 
            state.boss.maxHp
        );
    }
  };

  const spawnPattern = (origin: Vector2, phase: BossConfig['phases'][0], frame: number, target: Vector2) => {
    const { patternType, bulletSpeed, bulletColor, density, spreadAngle = 360, spinSpeed = 0, bulletSize } = phase;

    for (let i = 0; i < density; i++) {
        let angle = 0;
        let speed = bulletSpeed;

        switch (patternType) {
            case PatternType.CIRCLE:
                angle = (i / density) * (Math.PI * 2) + frame * 0.01;
                break;
            case PatternType.SPIRAL:
                // Changing starting angle over time creates spiral
                angle = (i / density) * (Math.PI * 2) + (frame * spinSpeed * 0.01745); 
                break;
            case PatternType.SPREAD:
                // Aim at player with spread
                const aimAngle = Math.atan2(target.y - origin.y, target.x - origin.x);
                const halfSpread = (spreadAngle * 0.01745) / 2;
                // Distribute i across the spread
                const offset = density > 1 ? (i / (density - 1) - 0.5) * 2 * halfSpread : 0;
                angle = aimAngle + offset;
                break;
            case PatternType.AIMED:
                // All bullets aimed directly at player with slight random variance
                const directAngle = Math.atan2(target.y - origin.y, target.x - origin.x);
                angle = directAngle + (Math.random() - 0.5) * 0.2;
                speed = bulletSpeed * (0.8 + Math.random() * 0.4);
                break;
            case PatternType.RANDOM:
                angle = Math.random() * Math.PI * 2;
                break;
            default: // Fallback
                angle = (i / density) * Math.PI * 2;
        }

        gameState.current.bullets.push({
            id: `b-${frame}-${i}`,
            pos: { ...origin },
            velocity: {
                x: Math.cos(angle) * speed,
                y: Math.sin(angle) * speed
            },
            radius: bulletSize,
            color: bulletColor,
            damage: 10,
            isEnemy: true
        });
    }
  };

  const spawnParticles = (pos: Vector2, color: string, count: number) => {
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3 + 1;
        gameState.current.particles.push({
            id: `p-${Math.random()}`,
            pos: { ...pos },
            velocity: {
                x: Math.cos(angle) * speed,
                y: Math.sin(angle) * speed
            },
            radius: Math.random() * 3 + 2,
            color: color,
            life: 30,
            maxLife: 30
        });
    }
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // --- Draw Boss ---
    const boss = gameState.current.boss;
    if (boss.hp > 0) {
        ctx.save();
        ctx.translate(boss.pos.x, boss.pos.y);
        
        // Aura
        const pulse = 1 + Math.sin(gameState.current.frames * 0.1) * 0.1;
        ctx.beginPath();
        ctx.arc(0, 0, boss.radius * 1.5 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = boss.color + '44'; // Transparent hex
        ctx.fill();

        // Core
        ctx.beginPath();
        ctx.arc(0, 0, boss.radius, 0, Math.PI * 2);
        ctx.fillStyle = boss.color;
        ctx.shadowColor = boss.color;
        ctx.shadowBlur = 20;
        ctx.fill();
        ctx.restore();
    }

    // --- Draw Player ---
    const p = gameState.current.player;
    if (p.hp > 0) {
        ctx.save();
        ctx.translate(p.pos.x, p.pos.y);
        
        // Invincibility Flash
        if (Math.floor(p.iframes / 5) % 2 === 0) {
            // Ship Body
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.moveTo(0, -15);
            ctx.lineTo(10, 10);
            ctx.lineTo(0, 5);
            ctx.lineTo(-10, 10);
            ctx.closePath();
            ctx.fill();

            // Hitbox (Graze point)
            ctx.beginPath();
            ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
        }
        ctx.restore();
    }

    // --- Draw Bullets ---
    gameState.current.bullets.forEach(b => {
        ctx.beginPath();
        ctx.arc(b.pos.x, b.pos.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        if (!b.isEnemy) {
            ctx.shadowColor = '#a5f3fc';
            ctx.shadowBlur = 10;
        }
        ctx.fill();
    });

    // --- Draw Particles ---
    gameState.current.particles.forEach(p => {
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.pos.x, p.pos.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.globalAlpha = 1;
    });
  };

  // Loop Setup
  useEffect(() => {
    const loop = () => {
      update();
      draw();
      requestRef.current = requestAnimationFrame(loop);
    };
    requestRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(requestRef.current!);
  });

  return (
    <div className="w-full h-full flex justify-center items-center bg-black overflow-hidden relative border-4 border-slate-800 rounded-xl shadow-2xl">
      <canvas 
        ref={canvasRef} 
        width={GAME_WIDTH} 
        height={GAME_HEIGHT}
        className="w-full h-full object-contain cursor-crosshair bg-[url('https://picsum.photos/800/900?grayscale&blur=2')] bg-cover"
      />
    </div>
  );
};

export default GameCanvas;