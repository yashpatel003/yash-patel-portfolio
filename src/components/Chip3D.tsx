import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AdditiveBlending, AmbientLight, BoxGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight,
  Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, PointLight, Scene, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Vector3, WebGLRenderer,
  type Material, type BufferGeometry, type Texture,
} from 'three';
import { PINS, SLOTS, type McuTarget } from '../data/mcu';

/* ------------------------------------------------------------------
   3D hero scene: a PCB with a QFP-packaged MCU. The active target's buses
   glow cyan and carry moving signal pulses; switching target spins the chip
   and re-prints its die. Drag to rotate (horizontal drag — vertical scroll
   still works on touch). Renders only while on-screen.
   ------------------------------------------------------------------ */

const CX = 260, CY = 210, S = 1 / 40;           // SVG schematic → world units
const toX = (x: number) => (x - CX) * S;
const toZ = (y: number) => (y - CY) * S;
const BOARD_TOP = 0;
const COPPER_OFF = new Color('#3A3F4B');
const VIA_OFF = new Color('#8A7A55');

/** Read the site's colour tokens so the scene follows the CSS theme. */
function palette() {
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
  return {
    cyan: v('--cyan', '#06B6D4'),
    accent: v('--amber', '#06B6D4'),
    text: v('--text', '#F4F4F5'),
    muted: v('--muted', '#A1A1AA'),
    board: v('--bg-2', '#0D0D11'),
    chipHi: v('--chip-hi', '#18181E'),
    chipLo: v('--chip-lo', '#0D0D11'),
  };
}
type Palette = ReturnType<typeof palette>;

/** Parse the schematic's simple path syntax (M x y / L x y / H x / V y) into world-space points. */
function parsePath(d: string): Vector3[] {
  const pts: Vector3[] = [];
  let x = 0, y = 0;
  const re = /([MLHV])\s*(-?[\d.]+)(?:\s+(-?[\d.]+))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(d))) {
    const [, c, a, b] = m;
    if (c === 'M' || c === 'L') { x = +a; y = +(b ?? 0); }
    else if (c === 'H') x = +a;
    else y = +a;
    pts.push(new Vector3(toX(x), BOARD_TOP + 0.016, toZ(y)));
  }
  return pts;
}

function dieTexture(t: McuTarget, pal: Palette): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, pal.chipHi);
  grad.addColorStop(1, pal.chipLo);
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(148,163,184,0.10)';
  g.lineWidth = 1;
  for (let i = 0; i <= 512; i += 24) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  g.fillStyle = pal.accent;
  g.beginPath(); g.arc(44, 44, 11, 0, Math.PI * 2); g.fill();
  g.textAlign = 'center';
  g.fillStyle = pal.muted;
  g.font = '500 30px "JetBrains Mono Variable", monospace';
  g.fillText(t.vendor.split('').join(' '), 256, 160);
  g.fillStyle = pal.text;
  const size = t.part.length > 7 ? 74 : 88;
  g.font = `700 ${size}px "Space Grotesk Variable", sans-serif`;
  g.fillText(t.part, 256, 285);
  g.fillStyle = pal.muted;
  g.font = '500 26px "JetBrains Mono Variable", monospace';
  g.fillText(t.die, 256, 350);
  g.fillStyle = 'rgba(148,163,184,0.45)';
  g.font = '500 20px "JetBrains Mono Variable", monospace';
  g.fillText('YP-FW · 2026', 256, 450);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function boardTexture(pal: Palette): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 848;
  const g = c.getContext('2d')!;
  g.fillStyle = pal.board;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = 'rgba(148,163,184,0.07)';
  for (let x = 16; x < c.width; x += 32) for (let y = 16; y < c.height; y += 32) g.fillRect(x, y, 2, 2);
  g.strokeStyle = 'rgba(148,163,184,0.18)';
  g.lineWidth = 2;
  g.strokeRect(14, 14, c.width - 28, c.height - 28);
  g.fillStyle = 'rgba(203,213,225,0.35)';
  g.font = '600 22px "JetBrains Mono Variable", monospace';
  g.fillText('YP-FW-01  REV A', 40, c.height - 36);
  g.textAlign = 'right';
  g.fillText('U1', c.width / 2 + 180, c.height / 2 - 170);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function glowTexture(cyan: Color): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  const [cr, cg, cb] = [cyan.r, cyan.g, cyan.b].map((x) => Math.round(x * 255));
  r.addColorStop(0.25, `rgba(${cr},${cg},${cb},0.9)`);
  r.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

interface Line {
  pts: Vector3[];
  cum: number[];
  len: number;
  copper: MeshStandardMaterial;
  via: MeshStandardMaterial;
  pulses: Group[];
  burst: Group;
  k: number;        // current activation 0..1
  on: boolean;      // target activation
  viaPos: Vector3;
  labelPos: Vector3;
}

function pointAt(l: Line, u: number, out: Vector3) {
  const d = u * l.len;
  let i = 1;
  while (i < l.cum.length - 1 && l.cum[i] < d) i++;
  const a = l.pts[i - 1], b = l.pts[i];
  const seg = l.cum[i] - l.cum[i - 1] || 1;
  return out.lerpVectors(a, b, Math.min(1, Math.max(0, (d - l.cum[i - 1]) / seg)));
}

interface Props { target: McuTarget; index: number; txTick?: number; fallback?: ReactNode }

export default function Chip3D({ target, index, txTick = 0, fallback }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const api = useRef<{ setTarget: (t: McuTarget, animate: boolean) => void; burst: () => void } | null>(null);
  const [failed, setFailed] = useState(false);
  const [labelText, setLabelText] = useState<string[]>(() => SLOTS.map(() => ''));
  const targetRef = useRef(target);
  const first = useRef(true);

  useEffect(() => {
    const host = wrap.current;
    if (!host) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.domElement.className = 'chip3d__canvas';
    host.prepend(renderer.domElement);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends BufferGeometry | Material | Texture>(x: T) => { disposables.push(x); return x; };

    const pal = palette();
    const CYAN = new Color(pal.cyan);
    const scene = new Scene();
    const camera = new PerspectiveCamera(32, 1, 0.1, 100);
    const rig = new Group();           // rotated by drag / pointer
    scene.add(rig);

    /* lights */
    scene.add(new AmbientLight(0xffffff, 0.35));
    scene.add(new HemisphereLight(0xbfdbfe, 0x0b0e14, 0.55));
    const key = new DirectionalLight(0xffffff, 1.6);
    key.position.set(-5, 10, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
    key.shadow.radius = 4;
    scene.add(key);
    const rim = new DirectionalLight(0xfbbf24, 0.35);
    rim.position.set(6, 3, -6);
    scene.add(rim);
    const glow = new PointLight(CYAN, 0, 9, 1.6);
    glow.position.set(0, 1.4, 0);
    rig.add(glow);

    /* board */
    const boardTex = track(boardTexture(pal));
    const boardSide = track(new MeshStandardMaterial({ color: '#0B1018', roughness: 0.9 }));
    const boardTop = track(new MeshStandardMaterial({ map: boardTex, roughness: 0.85, metalness: 0.05 }));
    const board = new Mesh(track(new BoxGeometry(13.6, 0.22, 11.2)), [boardSide, boardSide, boardTop, boardSide, boardSide, boardSide]);
    board.position.y = BOARD_TOP - 0.11;
    board.receiveShadow = true;
    rig.add(board);

    const holeGeo = track(new CylinderGeometry(0.2, 0.2, 0.02, 24));
    const holeMat = track(new MeshStandardMaterial({ color: '#C9A227', metalness: 0.8, roughness: 0.35 }));
    for (const [x, z] of [[-6.3, -5.1], [6.3, -5.1], [-6.3, 5.1], [6.3, 5.1]]) {
      const h = new Mesh(holeGeo, holeMat);
      h.position.set(x, BOARD_TOP + 0.01, z);
      rig.add(h);
    }

    /* passive components for realism */
    const capGeo = track(new BoxGeometry(0.34, 0.18, 0.18));
    const capBody = track(new MeshStandardMaterial({ color: '#8B7355', roughness: 0.6 }));
    const capEnd = track(new MeshStandardMaterial({ color: '#C0C7D1', metalness: 0.9, roughness: 0.3 }));
    const endGeo = track(new BoxGeometry(0.07, 0.19, 0.19));
    const caps: [number, number, number][] = [[2.8, -2.7, 0], [3.35, -2.7, 0], [2.8, 2.7, 0], [-2.8, -2.7, Math.PI / 2], [-3.3, -2.7, Math.PI / 2], [2.8, 3.2, 0]];
    for (const [x, z, r] of caps) {
      const g = new Group();
      const body = new Mesh(capGeo, capBody);
      body.castShadow = true;
      g.add(body);
      for (const s of [-1, 1]) { const e = new Mesh(endGeo, capEnd); e.position.x = s * 0.17; g.add(e); }
      g.position.set(x, BOARD_TOP + 0.09, z);
      g.rotation.y = r;
      rig.add(g);
    }
    const xtal = new Mesh(track(new BoxGeometry(0.9, 0.28, 0.42)), track(new MeshStandardMaterial({ color: '#D1D5DB', metalness: 0.85, roughness: 0.28 })));
    xtal.position.set(-3.0, BOARD_TOP + 0.14, 2.75);
    xtal.castShadow = true;
    rig.add(xtal);

    /* traces, vias, pulses */
    const segGeo = track(new BoxGeometry(1, 0.03, 0.1));
    const jointGeo = track(new CylinderGeometry(0.05, 0.05, 0.03, 12));
    const viaGeo = track(new CylinderGeometry(0.16, 0.16, 0.05, 24));
    const viaHoleGeo = track(new CylinderGeometry(0.06, 0.06, 0.06, 16));
    const viaHoleMat = track(new MeshBasicMaterial({ color: '#05070A' }));
    const dotGeo = track(new SphereGeometry(0.06, 12, 12));
    const dotMat = track(new MeshBasicMaterial({ color: '#E0F2FE' }));
    const glowTex = track(glowTexture(CYAN));
    const spriteMat = track(new SpriteMaterial({ map: glowTex, color: CYAN, blending: AdditiveBlending, depthWrite: false, transparent: true }));

    const lines: Line[] = SLOTS.map((s) => {
      const pts = parsePath(s.d);
      const copper = track(new MeshStandardMaterial({ color: COPPER_OFF.clone(), metalness: 0.7, roughness: 0.35, emissive: CYAN, emissiveIntensity: 0 }));
      const via = track(new MeshStandardMaterial({ color: VIA_OFF.clone(), metalness: 0.85, roughness: 0.3, emissive: CYAN, emissiveIntensity: 0 }));
      const cum = [0];
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        const len = a.distanceTo(b);
        cum.push(cum[i - 1] + len);
        const seg = new Mesh(segGeo, copper);
        seg.scale.x = len;
        seg.position.lerpVectors(a, b, 0.5);
        seg.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
        rig.add(seg);
        if (i < pts.length - 1) { const j = new Mesh(jointGeo, copper); j.position.copy(b); rig.add(j); }
      }
      const end = pts[pts.length - 1];
      const v = new Mesh(viaGeo, via);
      v.position.set(end.x, BOARD_TOP + 0.025, end.z);
      rig.add(v);
      const vh = new Mesh(viaHoleGeo, viaHoleMat);
      vh.position.copy(v.position);
      rig.add(vh);

      const pulses = [0, 1].map(() => {
        const g = new Group();
        g.add(new Mesh(dotGeo, dotMat));
        const sp = new Sprite(spriteMat);
        sp.scale.set(0.55, 0.55, 1);
        g.add(sp);
        g.visible = false;
        rig.add(g);
        return g;
      });
      const burst = new Group();
      burst.add(new Mesh(dotGeo, dotMat));
      const bs = new Sprite(spriteMat);
      bs.scale.set(1.3, 1.3, 1);
      burst.add(bs);
      burst.visible = false;
      rig.add(burst);
      return {
        pts, cum, len: cum[cum.length - 1], copper, via, pulses, burst, k: 0, on: false,
        viaPos: v.position.clone(),
        labelPos: new Vector3(toX(s.label[0]), BOARD_TOP + 0.05, toZ(s.label[1])),
      };
    });

    /* QFP package */
    const chip = new Group();
    rig.add(chip);
    const pkg = new Mesh(track(new BoxGeometry(4, 0.42, 4)), track(new MeshStandardMaterial({ color: '#141A26', roughness: 0.55, metalness: 0.2 })));
    pkg.position.y = BOARD_TOP + 0.27;
    pkg.castShadow = true;
    chip.add(pkg);
    const dieMat = track(new MeshStandardMaterial({ roughness: 0.45, metalness: 0.1 }));
    const die = new Mesh(track(new PlaneGeometry(3.3, 3.3)), dieMat);
    die.rotation.x = -Math.PI / 2;
    die.position.y = BOARD_TOP + 0.485;
    chip.add(die);
    const pinGeo = track(new BoxGeometry(0.11, 0.06, 0.32));
    const pinMat = track(new MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.95, roughness: 0.25 }));
    for (const p of PINS) {
      const o = (180 + p - CX) * S;   // offset along edge
      for (const [x, z, r] of [[o, -2.12, 0], [o, 2.12, 0], [-2.12, o, Math.PI / 2], [2.12, o, Math.PI / 2]] as const) {
        const pin = new Mesh(pinGeo, pinMat);
        pin.position.set(x, BOARD_TOP + 0.05, z);
        pin.rotation.y = r;
        chip.add(pin);
      }
    }

    let dieTex: CanvasTexture | null = null;
    const printDie = (t: McuTarget) => {
      dieTex?.dispose();
      dieTex = dieTexture(t, pal);
      dieMat.map = dieTex;
      dieMat.needsUpdate = true;
    };

    /* target switching: spin the chip, re-print mid-spin, then light new buses */
    const t0 = performance.now();
    const clock = { getElapsedTime: () => (performance.now() - t0) / 1000 };
    let spinStart = -1;
    let burstStart = -1;
    let pending: McuTarget | null = null;
    const applyBuses = (t: McuTarget) => {
      const map = new Map(t.buses.map((b) => [b.slot, b.label]));
      lines.forEach((l, i) => { l.on = map.has(i as never); });
      setLabelText((prev) => prev.map((txt, i) => map.get(i as never) ?? txt));
    };
    api.current = {
      setTarget: (t, animate) => {
        if (!animate) { printDie(t); applyBuses(t); return; }
        pending = t;
        spinStart = clock.getElapsedTime();
        lines.forEach((l) => { l.on = false; });
      },
      burst: () => { burstStart = clock.getElapsedTime(); },
    };

    /* sizing */
    const fit = () => {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const dist = camera.aspect < 1.05 ? 22 / camera.aspect ** 0.7 : 21;
      camera.position.set(0, dist * 0.72, dist * 0.7);
      camera.lookAt(0, -0.6, 0.35);
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(fit);
    ro.observe(host);
    fit();

    /* interaction */
    const view = { yaw: -0.2, pitch: 0, tYaw: -0.2, tPitch: 0 };
    let drag: { x: number; y: number; yaw: number; pitch: number; id: number } | null = null;
    let hoverX = 0, hoverY = 0;
    const canvas = renderer.domElement;
    const onDown = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY, yaw: view.tYaw, pitch: view.tPitch, id: e.pointerId };
      canvas.setPointerCapture(e.pointerId);
      host.dataset.dragging = '';
    };
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      hoverX = ((e.clientX - r.left) / r.width - 0.5) * 2;
      hoverY = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!drag || e.pointerId !== drag.id) return;
      view.tYaw = Math.max(-1.2, Math.min(1.2, drag.yaw + (e.clientX - drag.x) * 0.008));
      view.tPitch = Math.max(-0.3, Math.min(0.35, drag.pitch + (e.clientY - drag.y) * 0.004));
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      delete host.dataset.dragging;
    };
    const onLeave = () => { hoverX = 0; hoverY = 0; };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('pointerleave', onLeave);

    /* loop (only while visible) */
    const tmp = new Vector3();
    let raf = 0, visible = true, last = 0;
    const SPIN = 0.9;

    const frame = () => {
      raf = 0;
      if (!visible || document.hidden) return;
      const t = clock.getElapsedTime();
      const dt = Math.min(0.05, t - last);
      last = t;

      // spin + lift on target change
      if (spinStart >= 0) {
        const p = Math.min(1, (t - spinStart) / SPIN);
        const e = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
        chip.rotation.y = e * Math.PI * 2;
        chip.position.y = Math.sin(p * Math.PI) * 0.9;
        if (pending && p >= 0.5) { printDie(pending); applyBuses(pending); pending = null; }
        if (p >= 1) { spinStart = -1; chip.rotation.y = 0; chip.position.y = 0; }
      } else {
        chip.position.y = Math.sin(t * 1.3) * 0.04;
      }

      // view: drag target, else gentle hover follow + idle sway
      if (!drag) {
        view.tYaw += ((-0.2 + hoverX * 0.18 + Math.sin(t * 0.35) * 0.08) - view.tYaw) * 0.02;
        view.tPitch += ((hoverY * 0.08) - view.tPitch) * 0.03;
      }
      view.yaw += (view.tYaw - view.yaw) * 0.12;
      view.pitch += (view.tPitch - view.pitch) * 0.12;
      rig.rotation.set(view.pitch, view.yaw, 0);

      // buses
      let totalK = 0;
      lines.forEach((l, i) => {
        l.k += ((l.on ? 1 : 0) - l.k) * Math.min(1, dt * 6);
        totalK += l.k;
        l.copper.color.copy(COPPER_OFF).lerp(CYAN, l.k * 0.85);
        l.copper.emissiveIntensity = l.k * (0.55 + Math.sin(t * 3 + i) * 0.12);
        l.via.color.copy(VIA_OFF).lerp(CYAN, l.k);
        l.via.emissiveIntensity = l.k * 0.8;
        l.pulses.forEach((g, j) => {
          g.visible = l.k > 0.05;
          if (!g.visible) return;
          const u = ((t * 0.45 + j * 0.5 + i * 0.137) % 1);
          pointAt(l, u, g.position);
          g.position.y += 0.04;
          const fade = Math.sin(u * Math.PI);
          g.scale.setScalar(l.k * (0.6 + fade * 0.6));
        });
        // "Simulate TX": one bright packet races chip → via on every active bus
        const bp = burstStart >= 0 ? (t - burstStart) / 0.75 : 2;
        l.burst.visible = l.on && bp <= 1;
        if (l.burst.visible) {
          pointAt(l, bp, l.burst.position);
          l.burst.position.y += 0.06;
          l.burst.scale.setScalar(0.8 + Math.sin(bp * Math.PI) * 0.7);
        }
        if (l.on && bp > 0.85 && bp < 1.35) l.via.emissiveIntensity = 2.2 - Math.abs(bp - 1.05) * 3;
        const el = labels.current[i];
        if (el) {
          tmp.copy(l.labelPos).applyMatrix4(rig.matrixWorld).project(camera);
          const hw = el.offsetWidth / 2 + 4, hh = el.offsetHeight / 2 + 4;
          const x = Math.min(host.clientWidth - hw, Math.max(hw, (tmp.x * 0.5 + 0.5) * host.clientWidth));
          const y = Math.min(host.clientHeight - hh, Math.max(hh, (-tmp.y * 0.5 + 0.5) * host.clientHeight));
          el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
          el.style.opacity = String(Math.max(0, (l.k - 0.2) / 0.8));
        }
      });
      glow.intensity = (totalK / 4) * (2.2 + Math.sin(t * 2.2) * 0.4);

      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && visible && !document.hidden) { last = clock.getElapsedTime(); raf = requestAnimationFrame(frame); } };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: '80px' });
    io.observe(host);
    const onVis = () => kick();
    document.addEventListener('visibilitychange', onVis);

    // fonts may load after first print — re-print once they're ready
    api.current.setTarget(targetRef.current, false);
    document.fonts?.ready.then(() => dieTex && printDie(targetRef.current));
    host.dataset.ready = '';
    kick();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      dieTex?.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      canvas.remove();
      api.current = null;
    };
  }, []);

  // keep the latest target available to the scene setup, and animate changes
  const firstTx = useRef(true);
  useEffect(() => {
    if (firstTx.current) { firstTx.current = false; return; }
    api.current?.burst();
  }, [txTick]);

  useEffect(() => {
    targetRef.current = target;
    if (first.current) { first.current = false; return; }
    api.current?.setTarget(target, true);
  }, [index, target]);

  if (failed) return <>{fallback}</>;

  return (
    <div ref={wrap} className="chip3d">
      <div className="chip3d__labels" aria-hidden="true">
        {SLOTS.map((s, i) => (
          <span key={i} ref={(el) => { labels.current[i] = el; }} className={`chip3d__label chip3d__label--${s.anchor}`}>
            {labelText[i]}
          </span>
        ))}
      </div>
    </div>
  );
}
