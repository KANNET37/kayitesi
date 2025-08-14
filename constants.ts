
import { Coords } from './types';

export const BOARD_SIZE = 20;
export const INITIAL_SPEED_MS = 200;
export const MIN_SPEED_MS = 80;
export const SPEED_INCREMENT = 5;

export const INITIAL_SNAKE: Coords[] = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];

export const INITIAL_FOOD: Coords = { x: 15, y: 15 };

export const SCALE = 20; // Used for pixel calculations, should match Tailwind w-5/h-5 (20px)
