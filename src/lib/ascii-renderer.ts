import { getShape, pointCount, type ShapeName } from './shapes.ts';

const RAMP = ':-=+*<>[]{}#%@';
const COLOR_STEPS = 5;
const FRAME_MS = 1000 / 30;
const MORPH_MS = 900;
const CAMERA_DISTANCE = 9;
// The shape rolls in place and sways. A full turn would show it edge-on, where
// a knot no longer reads as a knot.
const ROLL_SPEED = 0.35;
const SWAY = 0.35;
const BASE_PITCH = 0.45;

// Directional light from the upper left, slightly towards the viewer.
const LIGHT_X = -0.5;
const LIGHT_Y = 0.62;
const LIGHT_Z = 0.605;
// Lets the light wrap past the edge, so shaded areas keep some texture.
const LIGHT_WRAP = 0.3;

export interface AsciiRenderer {
  setShape: (name: ShapeName) => void;
  setPlaying: (playing: boolean) => void;
  resize: () => void;
  destroy: () => void;
}

export function createAsciiRenderer(
  canvas: HTMLCanvasElement,
  initialShape: ShapeName,
): AsciiRenderer | null {
  const context = canvas.getContext('2d');
  if (!context) return null;

  const start = getShape(initialShape);
  const positions = start.positions.slice();
  const normals = start.normals.slice();
  let fromPositions = positions;
  let fromNormals = normals;
  let target = start;
  let targetName = initialShape;
  let morphElapsed = MORPH_MS;

  // Glyph pixels, and the frame they are copied into. One putImageData per
  // frame is far cheaper than a drawImage call for every character.
  let atlas: Uint32Array | null = null;
  let frame: ImageData | null = null;
  let framePixels = new Uint32Array(0);
  let cellWidth = 1;
  let cellHeight = 1;
  let columns = 0;
  let rows = 0;
  let depth = new Float32Array(0);
  let nearest = new Int32Array(0);
  let pointStride = 1;

  let playing = false;
  let frameId = 0;
  let lastFrame = 0;
  let roll = 0;
  let yaw = 0;
  let pitchOffset = 0;
  let yawVelocity = 0;
  let tiltX = 0;
  let tiltY = 0;
  let tiltTargetX = 0;
  let tiltTargetY = 0;
  let dragPointer: number | null = null;
  let dragX = 0;
  let dragY = 0;
  let dragTime = 0;

  const buildAtlas = (fontSize: number, family: string) => {
    const styles = getComputedStyle(canvas);
    const deep = styles.getPropertyValue('--brand-deep');
    const brand = styles.getPropertyValue('--primary');
    const bright = styles.getPropertyValue('--foreground');
    const colors = [
      deep,
      `color-mix(in srgb, ${deep}, ${brand})`,
      brand,
      `color-mix(in srgb, ${brand}, ${bright})`,
      bright,
    ];

    const sheet = document.createElement('canvas');
    sheet.width = cellWidth * RAMP.length;
    sheet.height = cellHeight * COLOR_STEPS;
    const glyphs = sheet.getContext('2d', { willReadFrequently: true });
    if (!glyphs) return;
    glyphs.font = `600 semi-condensed ${fontSize}px ${family}`;
    glyphs.textAlign = 'center';
    glyphs.textBaseline = 'middle';
    colors.forEach((color, row) => {
      glyphs.fillStyle = color;
      [...RAMP].forEach((character, column) => {
        glyphs.fillText(
          character,
          (column + 0.5) * cellWidth,
          (row + 0.5) * cellHeight,
        );
      });
    });
    const { data } = glyphs.getImageData(0, 0, sheet.width, sheet.height);
    atlas = new Uint32Array(data.buffer);
  };

  const render = () => {
    if (!atlas || !frame) return;
    depth.fill(0);

    const pitch = BASE_PITCH + pitchOffset + tiltX;
    const turn = yaw + tiltY;
    const sinRoll = Math.sin(roll);
    const cosRoll = Math.cos(roll);
    const sinPitch = Math.sin(pitch);
    const cosPitch = Math.cos(pitch);
    const sinYaw = Math.sin(turn);
    const cosYaw = Math.cos(turn);
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const scale = Math.min(canvas.width, canvas.height) * 1.15;

    for (let point = 0; point < pointCount; point += pointStride) {
      const i = point * 3;
      const px = positions[i] * cosRoll - positions[i + 1] * sinRoll;
      const py = positions[i] * sinRoll + positions[i + 1] * cosRoll;
      const pz = positions[i + 2];
      const y = py * cosPitch - pz * sinPitch;
      const zPitched = py * sinPitch + pz * cosPitch;
      const x = px * cosYaw + zPitched * sinYaw;
      const z = zPitched * cosYaw - px * sinYaw;

      const inverseDepth = 1 / (CAMERA_DISTANCE - z);
      const column = Math.floor(
        (centerX + x * inverseDepth * scale) / cellWidth,
      );
      const row = Math.floor((centerY - y * inverseDepth * scale) / cellHeight);
      if (column < 0 || row < 0 || column >= columns || row >= rows) continue;

      const cell = row * columns + column;
      if (inverseDepth <= depth[cell]) continue;
      depth[cell] = inverseDepth;
      nearest[cell] = i;
    }

    framePixels.fill(0);
    const frameWidth = columns * cellWidth;
    const atlasWidth = RAMP.length * cellWidth;
    for (let cell = 0; cell < depth.length; cell++) {
      if (depth[cell] === 0) continue;
      const i = nearest[cell];
      const nx = normals[i] * cosRoll - normals[i + 1] * sinRoll;
      const ny = normals[i] * sinRoll + normals[i + 1] * cosRoll;
      const nz = normals[i + 2];
      const normalY = ny * cosPitch - nz * sinPitch;
      const nzPitched = ny * sinPitch + nz * cosPitch;
      const normalX = nx * cosYaw + nzPitched * sinYaw;
      const normalZ = nzPitched * cosYaw - nx * sinYaw;
      const facing = normalX * LIGHT_X + normalY * LIGHT_Y + normalZ * LIGHT_Z;
      const light = Math.max(0, (facing + LIGHT_WRAP) / (1 + LIGHT_WRAP));

      const brightness = Math.min(0.999, 0.04 + light * 0.96);
      const glyph = Math.floor(brightness * RAMP.length);
      const color = Math.floor(brightness * COLOR_STEPS);
      let from = color * cellHeight * atlasWidth + glyph * cellWidth;
      let to =
        Math.floor(cell / columns) * cellHeight * frameWidth +
        (cell % columns) * cellWidth;
      for (let line = 0; line < cellHeight; line++) {
        for (let x = 0; x < cellWidth; x++) {
          framePixels[to + x] = atlas[from + x];
        }
        from += atlasWidth;
        to += frameWidth;
      }
    }
    context.putImageData(frame, 0, 0);
  };

  const applyMorph = (progress: number) => {
    const eased =
      progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
    for (let i = 0; i < positions.length; i += 3) {
      for (let axis = i; axis < i + 3; axis++) {
        positions[axis] =
          fromPositions[axis] +
          (target.positions[axis] - fromPositions[axis]) * eased;
        normals[axis] =
          fromNormals[axis] +
          (target.normals[axis] - fromNormals[axis]) * eased;
      }
      const length =
        Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
      normals[i] /= length;
      normals[i + 1] /= length;
      normals[i + 2] /= length;
    }
  };

  const finishMorph = () => {
    morphElapsed = MORPH_MS;
    positions.set(target.positions);
    normals.set(target.normals);
  };

  const tick = (now: number) => {
    frameId = requestAnimationFrame(tick);
    const elapsed = now - lastFrame;
    // The small allowance stops 60 Hz timing jitter from halving the rate.
    if (elapsed < FRAME_MS - 2) return;
    lastFrame = now;
    const seconds = Math.min(elapsed, 100) / 1000;

    if (dragPointer === null) {
      roll += ROLL_SPEED * seconds;
      yaw += yawVelocity * seconds;
      // After a drag it settles on whichever side now faces the viewer.
      const rest = Math.round(yaw / Math.PI) * Math.PI + SWAY * Math.sin(roll);
      yaw += (rest - yaw) * (1 - Math.exp(-seconds * 0.8));
      yawVelocity *= Math.exp(-seconds * 2);
      pitchOffset *= Math.exp(-seconds * 0.8);
    }
    const follow = 1 - Math.exp(-seconds * 4);
    tiltX += (tiltTargetX - tiltX) * follow;
    tiltY += (tiltTargetY - tiltY) * follow;

    if (morphElapsed < MORPH_MS) {
      morphElapsed += seconds * 1000;
      if (morphElapsed >= MORPH_MS) finishMorph();
      else applyMorph(morphElapsed / MORPH_MS);
    }
    render();
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    dragPointer = event.pointerId;
    dragX = event.clientX;
    dragY = event.clientY;
    dragTime = event.timeStamp;
    yawVelocity = 0;
    canvas.setPointerCapture(event.pointerId);
  };

  const onPointerDrag = (event: PointerEvent) => {
    if (event.pointerId !== dragPointer) return;
    const movedYaw = (event.clientX - dragX) * 0.008;
    const seconds = Math.max(0.008, (event.timeStamp - dragTime) / 1000);
    yaw += movedYaw;
    yawVelocity = Math.max(-8, Math.min(8, movedYaw / seconds));
    pitchOffset = Math.max(
      -1.2,
      Math.min(1.2, pitchOffset + (event.clientY - dragY) * 0.006),
    );
    dragX = event.clientX;
    dragY = event.clientY;
    dragTime = event.timeStamp;
    if (!playing) render();
  };

  const onPointerEnd = (event: PointerEvent) => {
    if (event.pointerId !== dragPointer) return;
    dragPointer = null;
    // Holding still before letting go should not fling the shape.
    if (event.timeStamp - dragTime > 80) yawVelocity = 0;
  };

  const onPointerTilt = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    tiltTargetX = (event.clientY / window.innerHeight - 0.5) * 0.3;
    tiltTargetY = (event.clientX / window.innerWidth - 0.5) * 0.4;
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerDrag);
  canvas.addEventListener('pointerup', onPointerEnd);
  canvas.addEventListener('pointercancel', onPointerEnd);
  window.addEventListener('pointermove', onPointerTilt, { passive: true });

  return {
    setShape(name) {
      if (name === targetName) return;
      targetName = name;
      target = getShape(name);
      if (playing) {
        fromPositions = positions.slice();
        fromNormals = normals.slice();
        morphElapsed = 0;
      } else {
        finishMorph();
        render();
      }
    },
    setPlaying(next) {
      if (next === playing) return;
      playing = next;
      if (playing) {
        lastFrame = performance.now();
        frameId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frameId);
        yawVelocity = 0;
        if (morphElapsed < MORPH_MS) {
          finishMorph();
          render();
        }
      }
    },
    resize() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const small = height < 400;
      const fontSize = (small ? 7 : 9) * ratio;
      const family = getComputedStyle(canvas).fontFamily;

      context.font = `600 semi-condensed ${fontSize}px ${family}`;
      cellWidth = Math.max(1, Math.round(context.measureText('#').width));
      cellHeight = Math.max(1, Math.round(fontSize));
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      columns = Math.ceil(canvas.width / cellWidth);
      rows = Math.ceil(canvas.height / cellHeight);
      depth = new Float32Array(columns * rows);
      nearest = new Int32Array(columns * rows);
      // Whole cells only; the canvas crops what hangs over its edge.
      frame = context.createImageData(columns * cellWidth, rows * cellHeight);
      framePixels = new Uint32Array(frame.data.buffer);
      // An odd stride keeps the skipped points spread around the tube.
      pointStride = height < 300 ? 3 : 1;
      buildAtlas(fontSize, family);
      render();
    },
    destroy() {
      cancelAnimationFrame(frameId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerDrag);
      canvas.removeEventListener('pointerup', onPointerEnd);
      canvas.removeEventListener('pointercancel', onPointerEnd);
      window.removeEventListener('pointermove', onPointerTilt);
    },
  };
}
