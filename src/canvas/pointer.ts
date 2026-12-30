export type Point = {
  x: number;
  y: number;
};

export type ViewportState = {
  x: number;
  y: number;
  scale: number;
};

export type TrackedPointer = {
  pointerId: number;
  pointerType: string;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
};

export type PointerTracker = {
  down(
    pointerId: number,
    pointerType: string,
    x: number,
    y: number,
    isPrimary?: boolean,
  ): void;
  move(pointerId: number, x: number, y: number): void;
  up(pointerId: number): void;
  clear(): void;
  commitPinchStep(): void;
  isPinching(): boolean;
  getPinchPair(): [TrackedPointer, TrackedPointer] | null;
  hasActivePen(): boolean;
  touchCount(): number;
};

export const MIN_SCALE = 0.1;
export const MAX_SCALE = 4;

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function computePinchTransform(
  viewport: ViewportState,
  p1Prev: Point,
  p2Prev: Point,
  p1Curr: Point,
  p2Curr: Point,
  minScale = MIN_SCALE,
  maxScale = MAX_SCALE,
): ViewportState {
  const prevDist = Math.hypot(p2Prev.x - p1Prev.x, p2Prev.y - p1Prev.y);
  const currDist = Math.hypot(p2Curr.x - p1Curr.x, p2Curr.y - p1Curr.y);
  const prevMidX = (p1Prev.x + p2Prev.x) / 2;
  const prevMidY = (p1Prev.y + p2Prev.y) / 2;
  const currMidX = (p1Curr.x + p2Curr.x) / 2;
  const currMidY = (p1Curr.y + p2Curr.y) / 2;

  const ratio = prevDist > 0 ? currDist / prevDist : 1;
  const nextScale = clamp(viewport.scale * ratio, minScale, maxScale);

  const worldMidX = (prevMidX - viewport.x) / viewport.scale;
  const worldMidY = (prevMidY - viewport.y) / viewport.scale;

  return {
    x: currMidX - worldMidX * nextScale,
    y: currMidY - worldMidY * nextScale,
    scale: nextScale,
  };
}

export function createPointerTracker(): PointerTracker {
  const touchPointers = new Map<number, TrackedPointer>();
  const penPointers = new Map<number, TrackedPointer>();
  const otherPointers = new Map<number, TrackedPointer>();

  function bucketFor(pointerType: string): Map<number, TrackedPointer> {
    if (pointerType === "touch") return touchPointers;
    if (pointerType === "pen") return penPointers;
    return otherPointers;
  }

  return {
    down(
      pointerId: number,
      pointerType: string,
      x: number,
      y: number,
      isPrimary?: boolean,
    ): void {
      // A primary touch only starts when no other touch is active; drop any
      // stale touch entries whose pointerup/pointercancel was missed.
      if (pointerType === "touch" && isPrimary === true) {
        touchPointers.clear();
      }
      bucketFor(pointerType).set(pointerId, {
        pointerId,
        pointerType,
        x,
        y,
        prevX: x,
        prevY: y,
      });
    },

    move(pointerId: number, x: number, y: number): void {
      const entry =
        touchPointers.get(pointerId) ??
        penPointers.get(pointerId) ??
        otherPointers.get(pointerId);
      if (!entry) return;
      entry.prevX = entry.x;
      entry.prevY = entry.y;
      entry.x = x;
      entry.y = y;
    },

    up(pointerId: number): void {
      touchPointers.delete(pointerId);
      penPointers.delete(pointerId);
      otherPointers.delete(pointerId);
    },

    clear(): void {
      touchPointers.clear();
      penPointers.clear();
      otherPointers.clear();
    },

    commitPinchStep(): void {
      for (const entry of touchPointers.values()) {
        entry.prevX = entry.x;
        entry.prevY = entry.y;
      }
    },

    isPinching(): boolean {
      return touchPointers.size >= 2 && penPointers.size === 0;
    },

    getPinchPair(): [TrackedPointer, TrackedPointer] | null {
      if (touchPointers.size < 2 || penPointers.size > 0) {
        return null;
      }
      const iter = touchPointers.values();
      const first = iter.next().value;
      const second = iter.next().value;
      if (!first || !second) return null;
      return [first, second];
    },

    hasActivePen(): boolean {
      return penPointers.size > 0;
    },

    touchCount(): number {
      return touchPointers.size;
    },
  };
}
