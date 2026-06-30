/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BrickState {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  angle: number;
  angularVelocity: number;
  color: string;
  isStatic: boolean;
  opacity: number;
  scale: number;
  bounceCount: number;
}

export interface GameScore {
  bricksLaid: number;
  height: number;
  highScore: number;
  status: 'playing' | 'collapsed' | 'ready';
}

export interface CivilizationEra {
  id: string;
  year: string;
  title: string;
  bgGradient: string;
  copy: string;
  visualType: 'mesopotamia' | 'egypt' | 'rome' | 'industrial' | 'now';
}

export interface WeightComparisonItem {
  id: string;
  title: string;
  description: string;
  weightText: string;
  lifespanText: string;
  rubraCompareText: string;
  lifespanYears: number; // For visualization proportion
  rubraLifespanYears: number;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  isImagined: boolean;
  isSecret?: boolean;
}

export interface ProductEdition {
  id: string;
  name: string;
  price: number;
  description: string;
  delivery: string;
  imageAlt: string;
  tier: 'original' | 'provenance' | 'monument';
}
