export enum TreeState {
  CHAOS = 'CHAOS',
  FORMED = 'FORMED'
}

export interface HandData {
  gesture: 'OPEN' | 'CLOSED' | 'NONE';
  position: {
    x: number; // -1 to 1
    y: number; // -1 to 1
  };
}

export interface OrnamentData {
  chaosPos: [number, number, number];
  treePos: [number, number, number];
  color: string;
  scale: number;
  type: 'box' | 'sphere' | 'light';
}

export interface PolaroidData {
  chaosPos: [number, number, number];
  treePos: [number, number, number];
  imageUrl: string;
  rotation: [number, number, number];
}
