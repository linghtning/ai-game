export type Vector2 = { x: number; y: number };

// ----------------------
// AI Configuration Types
// ----------------------

export enum PatternType {
  SPIRAL = 'SPIRAL',
  CIRCLE = 'CIRCLE',
  SPREAD = 'SPREAD',
  RANDOM = 'RANDOM',
  AIMED = 'AIMED'
}

export interface BossPhase {
  name: string;
  duration: number; // in frames (60fps)
  patternType: PatternType;
  bulletColor: string;
  bulletSpeed: number; // 2 - 10
  bulletSize: number; // 3 - 10
  fireRate: number; // frames between shots (5 - 60)
  density: number; // bullets per shot (1 - 36)
  spinSpeed?: number; // for spirals, degrees per frame
  spreadAngle?: number; // for spread shots
}

export interface BossConfig {
  name: string;
  description: string;
  visualColor: string; // The boss's main color (hex)
  phases: BossPhase[];
  hp: number;
}

// ----------------------
// Game Engine Types
// ----------------------

export interface Entity {
  id: string;
  pos: Vector2;
  velocity: Vector2;
  radius: number;
  color: string;
}

export interface Bullet extends Entity {
  damage: number;
  isEnemy: boolean;
}

export interface Particle extends Entity {
  life: number;
  maxLife: number;
}

export interface Player extends Entity {
  hp: number;
  maxHp: number;
  score: number;
  iframes: number;
}

export interface Boss extends Entity {
  hp: number;
  maxHp: number;
  currentPhaseIndex: number;
  phaseTimer: number;
  config: BossConfig;
}