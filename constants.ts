import { BossConfig, PatternType } from './types';

export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 900;

export const PLAYER_SPEED = 5; // Keyboard speed (mouse uses direct position)
export const PLAYER_RADIUS = 6; // Hitbox size (smaller than visual)
export const PLAYER_FIRE_RATE = 5; // Frames between shots

export const DEFAULT_BOSS_HP = 5000;

// Default Boss if AI fails or for quick start
export const DEFAULT_BOSS_CONFIG: BossConfig = {
  name: "Training Drone",
  description: "A standard training unit with predictable patterns.",
  visualColor: "#ef4444",
  hp: 2000,
  phases: [
    {
      name: "Warmup Spiral",
      duration: 300,
      patternType: PatternType.SPIRAL,
      bulletColor: "#fca5a5",
      bulletSpeed: 4,
      bulletSize: 5,
      fireRate: 4,
      density: 2,
      spinSpeed: 5,
    },
    {
      name: "Burst Fire",
      duration: 300,
      patternType: PatternType.CIRCLE,
      bulletColor: "#fbbf24",
      bulletSpeed: 5,
      bulletSize: 6,
      fireRate: 40,
      density: 12,
    },
    {
      name: "Shotgun Spread",
      duration: 300,
      patternType: PatternType.SPREAD,
      bulletColor: "#a855f7",
      bulletSpeed: 6,
      bulletSize: 4,
      fireRate: 15,
      density: 5,
      spreadAngle: 60,
    }
  ]
};