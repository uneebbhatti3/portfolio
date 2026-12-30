'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { cn } from '@/lib/cn';
import type { Mood } from './bloop-mood';

export type BloopProps = {
  /** Which of the four moods to show. Changing it blends smoothly; nothing is rebuilt. */
  mood?: Mood;
  /** Size Bloop from the outside: the component fills its parent. */
  className?: string;
};

const MOODS: Mood[] = ['idle', 'listening', 'thinking', 'speaking'];
const SCREEN_W = 320;
const SCREEN_H = 200;
/** Indent and length of each line of code on the visor. */
const CODE = [
  [0, 120],
  [28, 170],
  [56, 110],
  [56, 150],
  [28, 70],
  [0, 40],
  [0, 150],
  [28, 120],
];

export default function Bloop({ mood = 'idle', className }: BloopProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  // The scene is built once. The mood is mirrored into a ref and read inside
  // the animation loop, so a change never restarts WebGL.
  const live = useRef(mood);
  useEffect(() => {
    live.current = mood;
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // no WebGL: render nothing
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    const el = renderer.domElement;
    el.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;display:block';
    host.appendChild(el);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    const textures: THREE.Texture[] = [];

    const makeCanvas = (width: number, height: number) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      textures.push(texture);
      return { g: canvas.getContext('2d')!, texture };
    };

    /* Studio reflections: a dark room with one softbox, for the glass visor */
    const room = makeCanvas(512, 256);
    room.g.fillStyle = '#15181b';
    room.g.fillRect(0, 0, 512, 256);
    room.g.fillStyle = '#ffffff';
    room.g.fillRect(330, 30, 120, 50);
    room.g.fillStyle = '#8b939b';
    room.g.fillRect(60, 60, 60, 110);
    room.texture.mapping = THREE.EquirectangularReflectionMapping;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromEquirectangular(room.texture);
    scene.environment = environment.texture;
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight(0xffffff, 0x50565d, 2));
    const key = new THREE.DirectionalLight(0xffffff, 3);
    key.position.set(-3, 4, 4);
    scene.add(key);
    // Keeps the dark hood readable on the near-black page.
    for (const x of [-3.5, 3.5]) {
      const rim = new THREE.DirectionalLight(0xffffff, 4);
      rim.position.set(x, 2, -2.5);
      scene.add(rim);
    }

    const cloth = new THREE.MeshStandardMaterial({
      color: '#2f343a',
      roughness: 0.9,
    });
    const lining = new THREE.MeshStandardMaterial({
      color: '#474d55',
      roughness: 0.85,
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#050607',
      roughness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    const shell = new THREE.MeshStandardMaterial({
      color: '#c3c8ce',
      roughness: 0.4,
    });
    const rubber = new THREE.MeshStandardMaterial({
      color: '#1b1e21',
      roughness: 0.6,
    });

    const figure = new THREE.Group();
    const head = new THREE.Group();
    head.position.y = 0.3;
    figure.add(head);
    scene.add(figure);

    const add = (
      parent: THREE.Object3D,
      geometry: THREE.BufferGeometry,
      material: THREE.Material,
      x = 0,
      y = 0,
      z = 0,
    ) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    };

    /* ---------- Hood ---------- */
    const hoodGeo = new THREE.SphereGeometry(1, 64, 48);
    const hoodPos = hoodGeo.attributes.position;
    for (let i = 0; i < hoodPos.count; i++) {
      const y = hoodPos.getY(i);
      let z = hoodPos.getZ(i) * 0.95;
      if (z > 0.45) z = 0.45 + (z - 0.45) * 0.4; // flat front for the opening
      if (y > 0.3) z -= (y - 0.3) * 0.35; // the top leans back
      hoodPos.setXYZ(
        i,
        hoodPos.getX(i) * (0.92 - 0.1 * y),
        y + Math.max(0, y - 0.4) * 0.22,
        z,
      );
    }
    hoodGeo.computeVertexNormals();
    add(head, hoodGeo, cloth);
    // The opening narrows to a peak above the visor, like a drawn hood.
    const outline = new THREE.CatmullRomCurve3(
      [
        [0, 0.66, 0.44],
        [0.42, 0.5, 0.52],
        [0.7, 0.1, 0.56],
        [0.6, -0.38, 0.58],
        [0, -0.58, 0.6],
        [-0.6, -0.38, 0.58],
        [-0.7, 0.1, 0.56],
        [-0.42, 0.5, 0.52],
      ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      true,
    );
    add(head, new THREE.TubeGeometry(outline, 96, 0.055, 12, true), lining);
    const shade = add(
      head,
      new THREE.SphereGeometry(1, 40, 24),
      rubber,
      0,
      0,
      0.5,
    );
    shade.scale.set(0.68, 0.6, 0.14);

    /* ---------- Visor ---------- */
    add(
      head,
      new RoundedBoxGeometry(1.24, 0.84, 0.5, 8, 0.24),
      glass,
      0,
      -0.04,
      0.48,
    );
    const screen = makeCanvas(SCREEN_W, SCREEN_H);
    add(
      head,
      new THREE.PlaneGeometry(1.04, 0.65),
      new THREE.MeshBasicMaterial({
        map: screen.texture,
        transparent: true,
        depthWrite: false,
      }),
      0,
      -0.04,
      0.735,
    );

    /* ---------- Headphones ---------- */
    const band = add(
      head,
      new THREE.TorusGeometry(1, 0.05, 14, 56, Math.PI),
      shell,
    );
    band.scale.set(0.97, 1.2, 1);
    band.rotation.x = -0.14;
    for (const side of [-1, 1]) {
      const cushion = add(
        head,
        new THREE.CylinderGeometry(0.31, 0.31, 0.16, 40),
        rubber,
        side * 0.92,
        -0.04,
        0,
      );
      const cap = add(
        head,
        new THREE.CylinderGeometry(0.27, 0.27, 0.12, 40),
        shell,
        side * 1.04,
        -0.04,
        0,
      );
      cushion.rotation.z = cap.rotation.z = Math.PI / 2;
    }

    /* ---------- Hoodie ---------- */
    const torso = new RoundedBoxGeometry(2.3, 0.9, 0.95, 10, 0.26);
    const torsoPos = torso.attributes.position;
    for (let i = 0; i < torsoPos.count; i++) {
      // Shoulders slope up to the neck.
      const rise = torsoPos.getY(i) / 0.9 + 0.5;
      torsoPos.setX(i, torsoPos.getX(i) * (1 - 0.42 * rise * rise));
    }
    torso.computeVertexNormals();
    add(figure, torso, cloth, 0, -1.08, -0.05);
    const collar = add(
      figure,
      new THREE.TorusGeometry(0.54, 0.12, 16, 48),
      lining,
      0,
      -0.7,
      0,
    );
    collar.rotation.x = Math.PI / 2 + 0.12;
    for (const x of [-0.3, 0.3]) {
      add(
        figure,
        new THREE.CapsuleGeometry(0.028, 0.26, 4, 10),
        shell,
        x,
        -0.98,
        0.5,
      );
    }
    const print = makeCanvas(256, 128);
    print.g.font = '700 92px ui-monospace, Consolas, Menlo, monospace';
    print.g.textAlign = 'center';
    print.g.textBaseline = 'middle';
    print.g.fillStyle = '#ffffff';
    print.g.fillText('</>', 128, 66);
    add(
      figure,
      new THREE.PlaneGeometry(0.5, 0.25),
      new THREE.MeshBasicMaterial({ map: print.texture, transparent: true }),
      0,
      -1.12,
      0.46,
    );

    /* ---------- State ---------- */
    const weights: Record<Mood, number> = {
      idle: 1,
      listening: 0,
      thinking: 0,
      speaking: 0,
    };
    const pointer = { x: 0, y: 0 };
    const glance = { x: 0, y: 0 };
    const gaze = { x: 0, y: 0 };
    let lastPointer = -10;
    let nextGlance = 2;
    let nextBlink = 2.5;
    let clock = 0;

    const drawScreen = (blink: number) => {
      const { g, texture } = screen;
      const { listening, thinking, speaking } = weights;
      g.clearRect(0, 0, SCREEN_W, SCREEN_H);
      g.fillStyle = '#f2f4f5';

      /* Eyes: narrow, with the top edge cut down towards the middle */
      g.globalAlpha = 1 - thinking;
      const height = (34 + 26 * listening) * (1 - 0.9 * blink);
      const cut = 7 * (1 - listening) * (1 - blink);
      const x = SCREEN_W / 2 + gaze.x * 22;
      const y = 100 - gaze.y * 14 - 24 * speaking;
      for (const side of [-1, 1]) {
        g.beginPath();
        g.moveTo(x + side * 34, y - height / 2 + cut);
        g.lineTo(x + side * 104, y - height / 2);
        g.lineTo(x + side * 104, y + height / 2);
        g.lineTo(x + side * 34, y + height / 2);
        g.fill();
      }

      /* Voice */
      g.globalAlpha = speaking;
      for (let i = -5; i <= 5; i++) {
        const wave = reduce
          ? 0.5
          : Math.abs(Math.sin(clock * 9 + i * 1.3) * Math.sin(clock * 4 + i));
        const bar = 6 + 40 * wave * (1 - Math.abs(i) / 8);
        g.fillRect(SCREEN_W / 2 + i * 17 - 5, 152 - bar / 2, 10, bar);
      }

      /* Code scrolling past */
      const row = 30;
      const scroll = reduce ? 0 : clock * 55;
      const first = Math.floor(scroll / row);
      for (let i = 0; i <= 7; i++) {
        const line = first + i;
        const [indent, length] = CODE[line % CODE.length];
        g.globalAlpha = thinking * (line % 3 ? 1 : 0.55);
        g.fillRect(48 + indent, i * row - (scroll % row) - 6, length, 13);
      }
      g.globalAlpha = 1;
      texture.needsUpdate = true;
    };

    /* ---------- Per-frame update ---------- */
    const update = (dt: number) => {
      clock += dt;
      const t = clock;
      const blend = 1 - Math.exp(-dt * 8);
      for (const mood of MOODS)
        weights[mood] +=
          ((mood === live.current ? 1 : 0) - weights[mood]) * blend;
      const { idle, listening, thinking, speaking } = weights;

      /* Follow the cursor; look around when nobody moves it */
      const following = t - lastPointer < 4;
      if (!following && !reduce && t > nextGlance) {
        glance.x = (Math.random() * 2 - 1) * 0.5;
        glance.y = (Math.random() * 2 - 1) * 0.2;
        nextGlance = t + 2.5 + Math.random() * 3;
      }
      const target = following ? pointer : glance;
      const ease = 1 - Math.exp(-dt * 6);
      gaze.x += (target.x * (1 - 0.7 * thinking) - gaze.x) * ease;
      gaze.y += (target.y * (1 - 0.7 * thinking) - gaze.y) * ease;

      /* A small nod to the music, heavier while talking, head down in code */
      const nod = reduce
        ? 0
        : (0.025 * idle + 0.02 * speaking) * Math.sin(t * 4.2);
      head.rotation.set(
        -gaze.y * 0.25 + nod + 0.14 * thinking,
        gaze.x * 0.55,
        -0.07 * listening,
      );
      figure.rotation.y = gaze.x * 0.12;

      if (t > nextBlink + 0.16) nextBlink = t + 2.5 + Math.random() * 4;
      drawScreen(
        t > nextBlink ? Math.sin(((t - nextBlink) / 0.16) * Math.PI) : 0,
      );
    };

    /* ---------- Input ---------- */
    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      // Normalise against the viewport so he follows the cursor across the page.
      const reach = Math.max(window.innerWidth, window.innerHeight) * 0.45;
      const clamp = (value: number) => Math.max(-1, Math.min(1, value));
      pointer.x = clamp((event.clientX - rect.left - rect.width / 2) / reach);
      pointer.y = clamp(-(event.clientY - rect.top - rect.height / 2) / reach);
      lastPointer = clock;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    /* ---------- Size, visibility, loop ---------- */
    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.set(0, 0.15, 5.65 * Math.max(1, 1 / camera.aspect));
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    let onScreen = true;
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    visibility.observe(host);

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      // The first frame's timestamp can predate `last`, and a negative step explodes.
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      if (!onScreen || document.hidden) return;
      update(dt);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      resizeObserver.disconnect();
      visibility.disconnect();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        object.material.dispose();
      });
      environment.dispose();
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      el.remove();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className={cn('relative size-full', className)}
      aria-hidden="true"
    />
  );
}
