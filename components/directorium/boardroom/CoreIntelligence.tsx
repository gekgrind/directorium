"use client";

import { useEffect, useRef } from "react";

/**
 * Core Intelligence — the Hive Mind at the center of the AI Boardroom.
 *
 * Faithful React port of the supplied "Core Intelligence.dc.html" canvas
 * engine (temp/AI Boardroom Core Intelligence/). The math, buffers, palette
 * and render pipeline are preserved verbatim; only the host lifecycle
 * changed (DCLogic component → React ref effect), plus three
 * performance-safe presentation adjustments:
 *   - DPR capped at 2 (unchanged from source)
 *   - the rAF loop pauses while the canvas is off-screen
 *   - prefers-reduced-motion renders a single static frame
 */

export type CoreIntelligenceProps = {
  /** Neural activity: signal density. Source default 1.4, boardroom uses 1.6. */
  intensity?: number;
  palette?: "Spectrum" | "Cyan" | "Violet";
  /** Silhouette morph amount. Source default 1.4, boardroom uses 1.5. */
  morph?: number;
  spin?: number;
  /** Nominal radius multiplier (1 ≈ 192px). Boardroom uses 0.6. */
  scale?: number;
  showMembrane?: boolean;
  coreGlow?: number;
  /** Canvas clear colour; "transparent" composites over the page. */
  background?: string;
  className?: string;
};

type CoreProps = Required<Omit<CoreIntelligenceProps, "className">>;

type NeuralNode = {
  u: number[];
  n: number[];
  flash: number;
  fc: string | null;
};

type Edge = { a: number; b: number; len: number; w: number };

type Signal = {
  e: number;
  from: number;
  t: number;
  hops: number;
  v: number;
  c: string;
  trail: number[][];
  pos?: number[];
  dead?: boolean;
};

type Dust = {
  x: number;
  y: number;
  z: number;
  a: number;
  sp: number;
  ph: number;
};

type Shape = {
  a: number;
  b: number;
  c: number;
  n: number;
  m: number[];
  L: { x: number; y: number; z: number; amp: number }[];
  meanAmp: number;
  k: number;
  f: number;
};

class CoreEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private props: CoreProps;
  private raf = 0;
  private ro: ResizeObserver | null = null;
  private io: IntersectionObserver | null = null;
  private motionQuery: MediaQueryList;
  private onScreen = true;
  private t0 = 0;

  private w = 0;
  private h = 0;
  private dpr = 1;

  private rnd!: () => number;
  private _N = 0;
  private _sx!: Float32Array;
  private _sy!: Float32Array;
  private _sr!: Float32Array;
  private _dx!: Float32Array;
  private _dy!: Float32Array;
  private _dz!: Float32Array;
  private _fold!: Float32Array;
  private _hueB!: Uint8Array;
  private nodes: NeuralNode[] = [];
  private edges: Edge[] = [];
  private dust: Dust[] = [];
  private signals: Signal[] = [];
  private palettes: Record<string, string[]> = {};
  private _rgbCache: Record<string, number[]> = {};
  private _spr: Record<string, HTMLCanvasElement> = {};

  private surge = 0;
  private _zK = 1;
  private _last: number | undefined;
  private _nextBurst: number | undefined;
  private _aura: HTMLCanvasElement | undefined;
  private _bk: number[][] | undefined;
  private _bk2: number[][] | undefined;
  private _bkStr: string[] = [];
  private _offA: HTMLCanvasElement | undefined;
  private _offB: HTMLCanvasElement | undefined;
  private _shellTick = 0;
  private _eb: Path2D[] | undefined;

  constructor(canvas: HTMLCanvasElement, props: CoreProps) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("CoreIntelligence: 2d context unavailable");
    this.canvas = canvas;
    this.ctx = ctx;
    this.props = props;
    this.motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.build();
  }

  start() {
    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.canvas.parentNode as Element);
    this.io = new IntersectionObserver((entries) => {
      this.onScreen = entries[0]?.isIntersecting ?? true;
      if (this.onScreen && !this.reducedMotion()) this.play();
    });
    this.io.observe(this.canvas);
    this.motionQuery.addEventListener("change", this.onMotionChange);
    if (this.reducedMotion()) {
      // One static, fully composed frame — no loop.
      this.frame(12);
    } else {
      this.play();
    }
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.ro?.disconnect();
    this.io?.disconnect();
    this.motionQuery.removeEventListener("change", this.onMotionChange);
  }

  private reducedMotion() {
    return this.motionQuery.matches;
  }

  private onMotionChange = () => {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this._last = undefined;
    if (this.reducedMotion()) {
      this.frame(12);
    } else if (this.onScreen) {
      this.play();
    }
  };

  private play() {
    if (this.raf) return;
    this.t0 = performance.now();
    const loop = (now: number) => {
      this.raf = 0;
      if (!this.onScreen || this.reducedMotion()) return;
      this.frame((now - this.t0) / 1000);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------ */
  /* Everything below is the supplied engine, preserved.                 */
  /* ------------------------------------------------------------------ */

  private build() {
    let s = 20260803 >>> 0;
    const rnd = () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    this.rnd = rnd;

    // ---- membrane: evenly distributed directions on the unit sphere (Fibonacci)
    const N = 2600,
      GA = Math.PI * (3 - Math.sqrt(5));
    this._N = N;
    const shell: { d: number[]; fold: number; hue: number }[] = [];
    this._sx = new Float32Array(N);
    this._sy = new Float32Array(N);
    this._sr = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;

      const th = GA * i + rnd() * 0.55; // jitter breaks the lattice moiré
      const yj = Math.max(-1, Math.min(1, y + (rnd() - 0.5) * 0.004));
      const rj = Math.sqrt(Math.max(0, 1 - yj * yj));
      const d = [Math.cos(th) * rj, yj, Math.sin(th) * rj];
      // banded surface texture so the shell reads as a lit skin
      const fold =
        0.5 +
        0.5 * Math.sin(d[1] * 15 + Math.sin(d[0] * 8) * 1.5 + d[2] * 6);
      shell.push({ d, fold, hue: 0.5 + 0.5 * (d[0] * 0.6 + d[1] * 0.4) });
    }
    // flat buffers for the hot render path
    this._dx = new Float32Array(N);
    this._dy = new Float32Array(N);
    this._dz = new Float32Array(N);
    this._fold = new Float32Array(N);
    this._hueB = new Uint8Array(N);
    shell.forEach((sh, i) => {
      this._dx[i] = sh.d[0];
      this._dy[i] = sh.d[1];
      this._dz[i] = sh.d[2];
      this._fold[i] = sh.fold;
      this._hueB[i] = Math.min(2, (sh.hue * 3) | 0);
    });

    // ---- interior nodes, stored in unit-ball space so they morph with the shell
    const nodes: NeuralNode[] = [];
    while (nodes.length < 560) {
      const x = rnd() * 2 - 1,
        y = rnd() * 2 - 1,
        z = rnd() * 2 - 1;
      const L = Math.hypot(x, y, z);
      if (L > 0.94 || L < 0.02) continue;
      nodes.push({ u: [x, y, z], n: [], flash: 0, fc: null });
    }
    for (let i = 0; i < 70; i++) {
      const th = rnd() * 6.2832,
        ph = Math.acos(rnd() * 2 - 1),
        r = 0.22 * Math.pow(rnd(), 0.5);
      nodes.push({
        u: [
          Math.sin(ph) * Math.cos(th) * r,
          Math.cos(ph) * r,
          Math.sin(ph) * Math.sin(th) * r,
        ],
        n: [],
        flash: 0,
        fc: null,
      });
    }
    this.nodes = nodes;

    // edges via spatial-hash nearest neighbours (avoids the O(n²) mount hitch)
    const CELL = 0.34,
      grid = new Map<string, number[]>();
    const key3 = (x: number, y: number, z: number) =>
      ((x / CELL) | 0) + "," + ((y / CELL) | 0) + "," + ((z / CELL) | 0);
    nodes.forEach((nd, i) => {
      const k = key3(nd.u[0] + 2, nd.u[1] + 2, nd.u[2] + 2);
      let arr = grid.get(k);
      if (!arr) grid.set(k, (arr = []));
      arr.push(i);
    });
    const edges: Edge[] = [],
      seen = new Set<string>();
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i].u;
      const gx = ((a[0] + 2) / CELL) | 0,
        gy = ((a[1] + 2) / CELL) | 0,
        gz = ((a[2] + 2) / CELL) | 0;
      const d: [number, number][] = [];
      for (let ox = -1; ox <= 1; ox++)
        for (let oy = -1; oy <= 1; oy++)
          for (let oz = -1; oz <= 1; oz++) {
            const arr = grid.get(
              gx + ox + "," + (gy + oy) + "," + (gz + oz),
            );
            if (!arr) continue;
            for (const j of arr) {
              if (j === i) continue;
              const b = nodes[j].u;
              d.push([
                (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2,
                j,
              ]);
            }
          }
      d.sort((p, q) => p[0] - q[0]);
      for (let k = 0; k < 3 && k < d.length; k++) {
        const j = d[k][1],
          len = Math.sqrt(d[k][0]);
        if (len > 0.34) continue;
        const key = i < j ? i + ":" + j : j + ":" + i;
        if (seen.has(key)) continue;
        seen.add(key);
        edges.push({ a: i, b: j, len, w: 0.5 + rnd() * 0.9 });
        nodes[i].n.push(edges.length - 1);
        nodes[j].n.push(edges.length - 1);
      }
    }
    this.edges = edges;

    this.dust = Array.from({ length: 300 }, () => {
      const th = rnd() * 6.2832,
        ph = Math.acos(rnd() * 2 - 1),
        r = 1.15 + rnd() * 0.9;
      return {
        x: Math.sin(ph) * Math.cos(th) * r,
        y: Math.cos(ph) * r * 0.8,
        z: Math.sin(ph) * Math.sin(th) * r,
        a: 0.06 + rnd() * 0.22,
        sp: 0.3 + rnd() * 1.4,
        ph: rnd() * 6.3,
      };
    });

    this.signals = [];
    this.palettes = {
      Spectrum: [
        "#00D4FF",
        "#7DF9FF",
        "#B76CFF",
        "#FF4FD8",
        "#4DFFC3",
        "#FFC46B",
      ],
      Cyan: ["#00D4FF", "#7DF9FF", "#A9F1FF", "#3FE0E8"],
      Violet: ["#B76CFF", "#FF4FD8", "#7A5CFF", "#00D4FF"],
    };
    this._rgbCache = {};
  }

  private rgb(hex: string) {
    let c = this._rgbCache[hex];
    if (!c) {
      const v = parseInt(hex.slice(1), 16);
      c = this._rgbCache[hex] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
    }
    return c;
  }
  private rgba(hex: string, a: number) {
    const c = this.rgb(hex);
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
  }

  // pre-rendered radial bloom per colour — drawImage instead of a live gradient per pulse
  private sprite(hex: string) {
    let s = this._spr[hex];
    if (!s) {
      s = document.createElement("canvas");
      s.width = s.height = 64;
      const g = s.getContext("2d")!;
      const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      rg.addColorStop(0, this.rgba(hex, 0.95));
      rg.addColorStop(0.26, this.rgba(hex, 0.34));
      rg.addColorStop(1, this.rgba(hex, 0));
      g.fillStyle = rg;
      g.fillRect(0, 0, 64, 64);
      this._spr[hex] = s;
    }
    return s;
  }

  /* ---------- morphing superellipsoid ---------- */

  // smooth aperiodic wander in [-1,1]
  private wob(time: number, seed: number) {
    return (
      (Math.sin(time * 0.137 + seed) +
        0.62 * Math.sin(time * 0.231 + seed * 2.7) +
        0.44 * Math.sin(time * 0.079 + seed * 5.3) +
        0.3 * Math.sin(time * 0.311 + seed * 1.9)) /
      2.36
    );
  }

  /* Living shape: superellipsoid whose axes, squareness, orientation and surface
     lobes all wander independently. Axes are volume-normalised so the core keeps
     the same apparent size while its silhouette changes. */
  private shapeAt(time: number, amount: number): Shape {
    const k = Math.max(0, Math.min(1.4, amount));
    let a = 1 + 0.26 * k * this.wob(time, 1.3);
    let b = 1 + 0.26 * k * this.wob(time, 4.1);
    let c = 1 + 0.26 * k * this.wob(time, 7.9);
    const n = 2 + 2.4 * k * Math.max(0, this.wob(time, 11.2));
    // volume + squareness normalisation → apparent size stays put as the form changes
    const corner = Math.pow(3, 1 / n); // corner bulge for n > 2
    const norm = Math.cbrt(a * b * c) * (1 + corner) * 0.5;
    a /= norm;
    b /= norm;
    c /= norm;

    // the shape's own slowly tumbling frame → morphs in random directions
    const ry = time * 0.07 + 2.1 * this.wob(time, 13.7);
    const rp = 1.1 * this.wob(time, 17.3);
    const rr = 1.4 * this.wob(time, 23.1);
    const cy = Math.cos(ry),
      sy = Math.sin(ry),
      cp = Math.cos(rp),
      spp = Math.sin(rp),
      cr = Math.cos(rr),
      srr = Math.sin(rr);
    // m = Rz(rr)·Rx(rp)·Ry(ry), row-major
    const m = [
      cr * cy + srr * spp * sy,
      -srr * cp,
      cr * -sy + srr * spp * cy,
      srr * cy - cr * spp * sy,
      cr * cp,
      srr * -sy - cr * spp * cy,
      cp * sy,
      spp,
      cp * cy,
    ];

    // three drifting surface lobes, mean-compensated so size holds
    const L = [];
    for (let i = 0; i < 3; i++) {
      const s = 31 + i * 13;
      const th = time * 0.11 * (1 + i * 0.3) + i * 2.3,
        ph = 1.2 * this.wob(time, s);
      L.push({
        x: Math.cos(th) * Math.cos(ph),
        y: Math.sin(ph),
        z: Math.sin(th) * Math.cos(ph),
        amp: 0.085 * k * this.wob(time, s + 5),
      });
    }
    const meanAmp = (L[0].amp + L[1].amp + L[2].amp) * 0.33;
    const S: Shape = { a, b, c, n, m, L, meanAmp, k: 1, f: 1 };
    /* Hard size lock from ANALYTIC bounds on the radial profile (sampling missed the
       deepest lobe dents): superellipsoid extent is bounded by its axes and its corner
       bulge, lobe gain by the sum of its positive / negative amplitudes. */
    const axMin = Math.min(a, b, c),
      axMax = Math.max(a, b, c);
    const diag = Math.sqrt(3) * Math.pow(Math.pow(a, -n) + Math.pow(b, -n) + Math.pow(c, -n), -1 / n);
    const tMax = Math.max(axMax, diag),
      tMin = axMin;
    let gPos = 0,
      gNeg = 0;
    for (const l of L) {
      if (l.amp > 0) gPos += l.amp;
      else gNeg += l.amp;
    }
    const gMax = 1 - meanAmp + gPos,
      gMin = Math.max(0.2, 1 - meanAmp + gNeg);
    const mx = tMax * gMax,
      mn = tMin * gMin;
    // 1.0 = 4in nominal; bounds are conservative so the real form stays inside 3–5in
    S.k = 1.12 / mx;
    const lo = mn * S.k;
    S.f = lo < 0.8 ? Math.min(1, 0.2 / (1 - lo)) : 1; // keeps radius ≥ 0.80 → 3.2in
    return S;
  }

  private lobeGain(dx: number, dy: number, dz: number, S: Shape) {
    let g = 1 - S.meanAmp;
    for (let i = 0; i < 3; i++) {
      const l = S.L[i];
      const d = dx * l.x + dy * l.y + dz * l.z;
      if (d > 0) g += l.amp * d * d;
    }
    return g;
  }

  // radial scale that puts a unit world direction on the current surface
  private surf(d: number[], S: Shape) {
    const m = S.m;
    const lx = m[0] * d[0] + m[3] * d[1] + m[6] * d[2];
    const ly = m[1] * d[0] + m[4] * d[1] + m[7] * d[2];
    const lz = m[2] * d[0] + m[5] * d[1] + m[8] * d[2];
    const q =
      Math.pow(Math.abs(lx / S.a), S.n) +
      Math.pow(Math.abs(ly / S.b), S.n) +
      Math.pow(Math.abs(lz / S.c), S.n);
    const t = q <= 1e-9 ? 1 : Math.pow(q, -1 / S.n);
    const raw = t * this.lobeGain(d[0], d[1], d[2], S) * S.k;
    return 1 + (raw - 1) * S.f;
  }

  /* ---------- signals ---------- */

  private spawn(colors: string[]) {
    const i = Math.floor(this.rnd() * this.nodes.length);
    const nd = this.nodes[i];
    if (!nd.n.length) return;
    const ei = nd.n[Math.floor(this.rnd() * nd.n.length)];
    this.signals.push({
      e: ei,
      from: i,
      t: 0,
      hops: 14 + Math.floor(this.rnd() * 40),
      v: 0.55 + this.rnd() * 0.75,
      c: colors[Math.floor(this.rnd() * colors.length)],
      trail: [],
    });
  }

  // a burst of correlated firing every few seconds — the core "thinking"
  private burst(time: number, colors: string[]) {
    if (this._nextBurst === undefined) this._nextBurst = time + 1.2;
    if (time < this._nextBurst) return;
    this._nextBurst = time + 2.2 + this.rnd() * 4.5;
    if (this.signals.length > 90) return;
    this.surge = 1;
    const seed = Math.floor(this.rnd() * this.nodes.length);
    const hub = this.nodes[seed];
    const col = colors[Math.floor(this.rnd() * colors.length)];
    hub.flash = 1;
    hub.fc = col;
    for (const ei of hub.n) {
      this.signals.push({
        e: ei,
        from: seed,
        t: 0,
        hops: 20 + Math.floor(this.rnd() * 30),
        v: 0.9 + this.rnd() * 0.8,
        c: col,
        trail: [],
      });
    }
  }

  private step(dt: number, colors: string[], intensity: number) {
    this.surge = Math.max(0, (this.surge || 0) - dt * 0.9);
    const zk = this._zK ?? 1;
    const target = Math.round(
      30 * intensity * (0.35 + 0.65 * zk * zk) * (1 + 0.5 * this.surge),
    );
    let tries = 0;
    while (this.signals.length < target && tries++ < 6) this.spawn(colors);

    for (let i = this.signals.length - 1; i >= 0; i--) {
      const sg = this.signals[i];
      sg.t += (sg.v / Math.max(0.02, this.edges[sg.e].len)) * dt;
      while (sg.t >= 1) {
        const e = this.edges[sg.e];
        const at = e.a === sg.from ? e.b : e.a;
        const nd = this.nodes[at];
        nd.flash = 1;
        nd.fc = sg.c;
        if (--sg.hops <= 0) {
          sg.dead = true;
          break;
        }
        const opts = nd.n.filter((x) => x !== sg.e);
        if (!opts.length) {
          sg.dead = true;
          break;
        }
        sg.e = opts[Math.floor(this.rnd() * opts.length)];
        sg.from = at;
        sg.t -= 1;
      }
      if (sg.dead) {
        this.signals.splice(i, 1);
        continue;
      }
      const e = this.edges[sg.e];
      const A = this.nodes[e.a === sg.from ? e.a : e.b].u,
        Bn = this.nodes[e.a === sg.from ? e.b : e.a].u;
      const t = Math.max(0, Math.min(1, sg.t));
      sg.pos = [
        A[0] + (Bn[0] - A[0]) * t,
        A[1] + (Bn[1] - A[1]) * t,
        A[2] + (Bn[2] - A[2]) * t,
      ];
      sg.trail.unshift(sg.pos);
      if (sg.trail.length > 14) sg.trail.pop();
    }
    for (const n of this.nodes)
      if (n.flash > 0) n.flash = Math.max(0, n.flash - dt * 3.2);
  }

  /* ---------- render ---------- */

  private frame(time: number) {
    const ctx = this.ctx,
      cv = this.canvas;
    if (!ctx || !cv) return;
    const p = this.props;
    const colors = this.palettes[p.palette] || this.palettes.Spectrum;
    const intensity = p.intensity ?? 1;
    const morph = p.morph ?? 1;
    const dt = Math.max(0, Math.min(0.05, time - (this._last ?? time)));
    this._last = time;
    this._zK = Math.min(192 * (p.scale ?? 1), Math.min(this.w, this.h) * 0.42) / 192;
    this.burst(time, colors);
    this.step(dt, colors, intensity);
    const surge = this.surge || 0;

    const W = this.w,
      H = this.h,
      dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = p.background || "#081527";
    if (bg === "transparent") ctx.clearRect(0, 0, W, H);
    else {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
    }

    const SH = this.shapeAt(time, morph);

    const spin = p.spin ?? 1;
    const yaw = time * 0.16 * spin + 0.5;
    const pitch = 0.1 + Math.sin(time * 0.11) * 0.13;
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch);
    // heartbeat: a double-beat swell layered over slow breathing
    const hb = (time * 0.62) % 1;
    const beat =
      0.016 * Math.exp(-(hb * 9) * (hb * 9)) +
      0.01 * Math.exp(-((hb - 0.19) * 9) * ((hb - 0.19) * 9));
    const breathe = 1 + 0.01 * Math.sin(time * 0.7) + beat + 0.012 * surge;
    // physical size lock: ~4in diameter at 96 CSS px/in (3–5in band), clamped to fit
    const S =
      Math.min(192 * (p.scale ?? 1), Math.min(W, H) * 0.42) * breathe;
    const zK = S / 192; // every draw size is authored at S=192 and scaled by this
    const CX = W / 2,
      CY = H / 2,
      CAM = 3.4;

    const rot = (x: number, y: number, z: number) => {
      const x1 = x * cy + z * sy,
        z1 = -x * sy + z * cy;
      return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
    };
    const project = (r: number[]) => {
      const k = CAM / (CAM - r[2]);
      return [CX + r[0] * S * k, CY - r[1] * S * k, r[2], k];
    };
    // unit-ball point → morphed world point
    // smooth spatial drift so the interior never sits still (edges stay joined)
    const jt = time * 1.15;
    const toWorld = (u0: number[]) => {
      const u = [
        u0[0] + 0.016 * Math.sin(jt + u0[1] * 6.1 + u0[2] * 2.3),
        u0[1] + 0.016 * Math.sin(jt * 0.87 + u0[2] * 5.7 + u0[0] * 2.9),
        u0[2] + 0.016 * Math.sin(jt * 1.09 + u0[0] * 6.4 + u0[1] * 2.1),
      ];
      const L = Math.hypot(u[0], u[1], u[2]);
      if (L < 1e-6) return [0, 0, 0];
      const d = [u[0] / L, u[1] / L, u[2] / L];
      const t = this.surf(d, SH) * L;
      return [d[0] * t, d[1] * t, d[2] * t];
    };
    const projU = (u: number[]) => {
      const w = toWorld(u);
      return project(rot(w[0], w[1], w[2]));
    };

    ctx.globalCompositeOperation = "lighter";

    // ---- outer aura
    const glow = p.coreGlow ?? 1;
    if (glow > 0) {
      if (!this._aura) {
        const a = (this._aura = document.createElement("canvas"));
        a.width = a.height = 128;
        const g = a.getContext("2d")!;
        const rg = g.createRadialGradient(64, 64, 18, 64, 64, 64);
        rg.addColorStop(0, "rgba(60,170,255,1)");
        rg.addColorStop(0.45, "rgba(120,90,255,0.45)");
        rg.addColorStop(1, "rgba(60,170,255,0)");
        g.fillStyle = rg;
        g.fillRect(0, 0, 128, 128);
      }
      const R = S * 1.5;
      ctx.globalAlpha =
        0.11 *
        glow *
        (0.82 + 0.18 * Math.sin(time * 1.05) + 2.2 * beat + 0.35 * surge);
      ctx.drawImage(this._aura, CX - R, CY - R, R * 2, R * 2);
      ctx.globalAlpha = 1;
    }

    // ---- ambient dust
    for (const d of this.dust) {
      const q = project(
        rot(d.x, d.y + Math.sin(time * d.sp * 0.3 + d.ph) * 0.03, d.z),
      );
      const a =
        d.a * (0.45 + 0.55 * Math.sin(time * d.sp + d.ph)) * (0.4 + 0.36 * q[3]);
      if (a <= 0.01) continue;
      ctx.fillStyle = "rgba(150,210,255," + a.toFixed(3) + ")";
      const r = 1.4 * q[3] * zK;
      ctx.fillRect(q[0] - r, q[1] - r, r * 2, r * 2);
    }

    /* ---- membrane: transform once per frame, then batch-fill by (alpha, hue) bucket.
       Buckets keep fillStyle assignments at ~AB*HB per pass instead of one per point. */
    const AB = 12,
      HB = 3,
      NB = AB * HB;
    if (!this._bk) {
      this._bk = [];
      this._bk2 = [];
      for (let i = 0; i < NB; i++) {
        this._bk.push([]);
        this._bk2.push([]);
      }
      this._bkStr = new Array(NB * 2);
      for (let ai = 0; ai < AB; ai++)
        for (let hi = 0; hi < HB; hi++) {
          const hu = (hi + 0.5) / HB;
          const cr = Math.round(120 + 70 * hu),
            cg = Math.round(195 - 20 * hu);
          const a = ((ai + 1) / AB) * 0.42;
          this._bkStr[ai * HB + hi] =
            "rgba(" + cr + "," + cg + ",255," + a.toFixed(3) + ")";
          this._bkStr[NB + (ai * HB + hi)] =
            "rgba(" + cr + "," + cg + ",255," + (a * 0.5).toFixed(3) + ")";
        }
    }
    // one allocation-free transform pass; classify into front/back × bucket at the same time
    const px = this._sx,
      py = this._sy,
      sr = this._sr;
    const bkF = this._bk,
      bkB = this._bk2!;
    for (let i = 0; i < NB; i++) {
      bkF[i].length = 0;
      bkB[i].length = 0;
    }
    if (p.showMembrane !== false) {
      const SA = SH.a,
        SB = SH.b,
        SC = SH.c,
        SN = SH.n,
        M = SH.m;
      const L0 = SH.L[0],
        L1 = SH.L[1],
        L2 = SH.L[2],
        mA = SH.meanAmp,
        SK = SH.k,
        SF = SH.f;
      const dx = this._dx,
        dy = this._dy,
        dz = this._dz,
        fold = this._fold,
        hueB = this._hueB;
      // thin the shell as the orb shrinks so the skin stays translucent, not a rind
      const stride = Math.max(1, Math.round(1 / Math.max(0.12, zK * zK)));
      for (let i = 0; i < dx.length; i += stride) {
        const wdx = dx[i],
          wdy = dy[i],
          wdz = dz[i];
        // into the shape's tumbling frame
        const ux = M[0] * wdx + M[3] * wdy + M[6] * wdz;
        const uy = M[1] * wdx + M[4] * wdy + M[7] * wdz;
        const uz = M[2] * wdx + M[5] * wdy + M[8] * wdz;
        const ax = Math.abs(ux / SA),
          ay = Math.abs(uy / SB),
          az = Math.abs(uz / SC);
        const qx = Math.pow(ax, SN),
          qy = Math.pow(ay, SN),
          qz = Math.pow(az, SN);
        let t = Math.pow(qx + qy + qz, -1 / SN);
        let gL = 1 - mA;
        let dd = wdx * L0.x + wdy * L0.y + wdz * L0.z;
        if (dd > 0) gL += L0.amp * dd * dd;
        dd = wdx * L1.x + wdy * L1.y + wdz * L1.z;
        if (dd > 0) gL += L1.amp * dd * dd;
        dd = wdx * L2.x + wdy * L2.y + wdz * L2.z;
        if (dd > 0) gL += L2.amp * dd * dd;
        t = 1 + (t * gL * SK - 1) * SF;
        // local surface point → world (shape frame is M)
        const lx = ux * t,
          ly = uy * t,
          lz = uz * t;
        const wx = M[0] * lx + M[1] * ly + M[2] * lz;
        const wy = M[3] * lx + M[4] * ly + M[5] * lz;
        const wz = M[6] * lx + M[7] * ly + M[8] * lz;
        // surface normal: |v|^(n-1) = |v|^n / |v|, reusing the terms above
        let glx = ((ax > 1e-6 ? qx / ax : 0) / SA) * (ux < 0 ? -1 : 1);
        let gly = ((ay > 1e-6 ? qy / ay : 0) / SB) * (uy < 0 ? -1 : 1);
        let glz = ((az > 1e-6 ? qz / az : 0) / SC) * (uz < 0 ? -1 : 1);
        const gl = Math.sqrt(glx * glx + gly * gly + glz * glz) || 1;
        glx /= gl;
        gly /= gl;
        glz /= gl;
        const gx = M[0] * glx + M[1] * gly + M[2] * glz;
        const gy = M[3] * glx + M[4] * gly + M[5] * glz;
        const gz = M[6] * glx + M[7] * gly + M[8] * glz;
        // rotate point
        const rx = wx * cy + wz * sy,
          rz1 = -wx * sy + wz * cy;
        const rz = wy * sp + rz1 * cp,
          ry = wy * cp - rz1 * sp;
        // rotate normal
        const nx = gx * cy + gz * sy,
          nz1 = -gx * sy + gz * cy;
        const nz = gy * sp + nz1 * cp,
          ny = gy * cp - nz1 * sp;
        const k = CAM / (CAM - rz);
        px[i] = CX + rx * S * k;
        py[i] = CY - ry * S * k;
        const rim = 1 - (nz < 0 ? -nz : nz);
        const r25 = rim * rim * Math.sqrt(rim); // ≈ rim^2.5
        // shimmer travelling across the skin
        const sh = 0.8 + 0.2 * Math.sin(time * 1.6 + wdy * 5.5 - wdx * 3.1);
        let a = (0.05 + 0.34 * r25) * (0.4 + 0.6 * fold[i]) * sh * (1 + 0.5 * surge);
        const spec = nx * -0.45 + ny * 0.6 + nz * 0.66;
        if (spec > 0) {
          const s2 = spec * spec;
          a += 0.07 * s2 * s2 * spec;
        }
        sr[i] = (0.85 + 0.75 * rim) * k * zK;
        let ai = (a * (AB / 0.42) + 0.5) | 0;
        if (ai > AB) ai = AB;
        if (ai < 1) ai = 1;
        (rz > 0 ? bkF : bkB)[(ai - 1) * HB + hueB[i]].push(i);
      }
    }
    /* The membrane rasterises into two half-resolution offscreen layers (back / front)
       that are refreshed every other frame and blitted — thousands of additive rects
       are far too expensive to raster at full res every frame. */
    const OS = 0.5,
      BOX = Math.ceil(S * 1.2);
    const ow = Math.max(2, Math.round(BOX * 2 * OS));
    if (!this._offA) {
      this._offA = document.createElement("canvas");
      this._offB = document.createElement("canvas");
    }
    if (this._offA.width !== ow) {
      this._offA.width = this._offB!.width = ow;
      this._offA.height = this._offB!.height = ow;
      this._shellTick = 0;
    }
    const ca = this._offA.getContext("2d")!,
      cb = this._offB!.getContext("2d")!;
    const refresh = (this._shellTick = (this._shellTick || 0) + 1) % 3 === 1;
    if (p.showMembrane !== false && refresh) {
      [ca, cb].forEach((g) => {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, ow, ow);
        g.setTransform(OS, 0, 0, OS, -(CX - BOX) * OS, -(CY - BOX) * OS);
        g.globalCompositeOperation = "lighter";
      });
      for (let pass = 0; pass < 2; pass++) {
        const g = pass === 0 ? ca : cb,
          bk = pass === 0 ? bkB : bkF,
          off = pass === 0 ? NB : 0;
        for (let b = 0; b < NB; b++) {
          const list = bk[b];
          if (!list.length) continue;
          g.fillStyle = this._bkStr[off + b];
          g.beginPath();
          for (let j = 0; j < list.length; j++) {
            const i = list[j],
              r = sr[i] * 1.5;
            g.rect(px[i] - r, py[i] - r, r * 2, r * 2);
          }
          g.fill();
        }
      }
    }
    const drawShell = (front: boolean) => {
      ctx.drawImage(
        front ? this._offB! : this._offA!,
        CX - BOX,
        CY - BOX,
        BOX * 2,
        BOX * 2,
      );
    };

    if (p.showMembrane !== false) {
      const bodyR = S * 0.94;
      const body = ctx.createRadialGradient(
        CX - S * 0.18,
        CY - S * 0.2,
        0,
        CX,
        CY,
        bodyR,
      );
      body.addColorStop(0, "rgba(126,196,255,0.10)");
      body.addColorStop(0.5, "rgba(86,150,225,0.07)");
      body.addColorStop(0.8, "rgba(58,112,190,0.03)");
      body.addColorStop(1, "rgba(40,90,160,0)");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.ellipse(CX, CY, bodyR, bodyR, 0, 0, 6.2832);
      ctx.fill();
      drawShell(false);
    }

    // ---- neural network: 6 depth bands, one stroke call each (near bands drawn last)
    const pts = this.nodes.map((n) => projU(n.u));
    const DB = 6;
    if (!this._eb) {
      this._eb = [];
      for (let i = 0; i < DB; i++) this._eb.push(new Path2D());
    }
    const eb = this._eb;
    for (let i = 0; i < DB; i++) eb[i] = new Path2D();
    for (let i = 0; i < this.edges.length; i++) {
      const e = this.edges[i],
        A = pts[e.a],
        Bq = pts[e.b];
      let d = ((((A[2] + Bq[2]) / 2 + 1) / 2) * DB) | 0;
      if (d < 0) d = 0;
      else if (d >= DB) d = DB - 1;
      eb[d].moveTo(A[0], A[1]);
      eb[d].lineTo(Bq[0], Bq[1]);
    }
    ctx.lineCap = "round";
    for (let b = 0; b < DB; b++) {
      const depth = (b + 0.5) / DB;
      ctx.strokeStyle =
        "rgba(" +
        Math.round(150 + 60 * depth) +
        "," +
        Math.round(210 + 30 * depth) +
        ",255," +
        (0.05 + 0.22 * depth * depth).toFixed(3) +
        ")";
      ctx.lineWidth = 0.75 * (0.5 + depth) * zK;
      ctx.stroke(eb[b]);
    }

    // ---- firing signals
    for (const sg of this.signals) {
      if (!sg.pos) continue;
      // trail in 3 tapered chunks — one stroke each instead of one per segment
      const c = this.rgb(sg.c),
        TL = sg.trail.length,
        CH = 3,
        seg = Math.ceil(TL / CH);
      let prev = projU(sg.trail[0]);
      const depth0 = (prev[2] + 1) / 2;
      for (let ch = 0; ch < CH; ch++) {
        const f = 1 - ch / CH;
        ctx.strokeStyle =
          "rgba(" +
          c[0] +
          "," +
          c[1] +
          "," +
          c[2] +
          "," +
          (f * (0.25 + 0.6 * depth0)).toFixed(3) +
          ")";
        ctx.lineWidth = (3.6 * f + 0.5) * (0.55 + 0.65 * depth0) * zK;
        ctx.beginPath();
        ctx.moveTo(prev[0], prev[1]);
        const end = Math.min(TL, (ch + 1) * seg);
        for (let i = ch * seg + 1; i < end; i++) {
          prev = projU(sg.trail[i]);
          ctx.lineTo(prev[0], prev[1]);
        }
        ctx.stroke();
      }
      const q = projU(sg.pos);
      const depth = (q[2] + 1) / 2;
      const R = (14 + 16 * depth) * q[3] * zK;
      ctx.globalAlpha = 0.5 + 0.45 * depth;
      ctx.drawImage(this.sprite(sg.c), q[0] - R, q[1] - R, R * 2, R * 2);
      ctx.globalAlpha = 1;
      ctx.fillStyle =
        "rgba(255,255,255," + (0.5 + 0.4 * depth).toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(q[0], q[1], 1.1 * q[3] * zK, 0, 6.2832);
      ctx.fill();
    }

    // ---- synapse flashes
    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      if (n.flash <= 0.14) continue;
      const q = pts[i],
        depth = (q[2] + 1) / 2;
      const R = (9 + 9 * depth) * q[3] * zK;
      ctx.globalAlpha = 0.75 * n.flash * (0.4 + 0.6 * depth);
      ctx.drawImage(this.sprite(n.fc || "#7DF9FF"), q[0] - R, q[1] - R, R * 2, R * 2);
    }
    ctx.globalAlpha = 1;

    if (p.showMembrane !== false) drawShell(true);
    ctx.globalCompositeOperation = "source-over";
  }

  private resize() {
    const cv = this.canvas;
    const parent = cv.parentNode as Element | null;
    if (!parent) return;
    const r = parent.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = Math.max(320, r.width);
    this.h = Math.max(320, r.height);
    cv.width = Math.round(this.w * this.dpr);
    cv.height = Math.round(this.h * this.dpr);
  }
}

export default function CoreIntelligence({
  intensity = 1.4,
  palette = "Spectrum",
  morph = 1.4,
  spin = 0.8,
  scale = 1,
  showMembrane = true,
  coreGlow = 1.2,
  background = "#081527",
  className,
}: CoreIntelligenceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new CoreEngine(canvas, {
      intensity,
      palette,
      morph,
      spin,
      scale,
      showMembrane,
      coreGlow,
      background,
    });
    engine.start();
    return () => engine.destroy();
    // The boardroom passes static props; the engine reads them once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ display: "block", width: "100%", height: "100%" }}
      aria-hidden="true"
    />
  );
}
