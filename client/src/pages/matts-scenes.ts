import * as T from "three";
import { createCanvasRenderer } from "./matts-canvas-renderer";

type Kind = "plastic" | "paper" | "cardboard" | "bottle";
export type SceneSpec = { kind: Kind; lines: string[]; direction?: number };

export const scenes: Record<string, SceneSpec> = {
  XxI3Ll0: { kind: "plastic", direction: -1, lines: ["A LOS ARGENTINOS", "NOS ENCANTA", "OPINAR"] },
  arsX0KC: { kind: "plastic", direction: 1, lines: ["MUCHAS VECES", "SIN SABER DE", "LO QUE HABLAMOS"] },
  "1sJKSKl": { kind: "plastic", direction: -1, lines: ["EL PREJUICIO", "LLEGA ANTES", "QUE LA MORDIDA"] },
  Tgr4DKy: { kind: "paper", lines: ["POR ESO"] },
  zEgCjfC: { kind: "paper", lines: ["PORQUE PARA", "HABLAR DE ESTE", "PANCHITO,", "PRIMERO TENÉS", "QUE PROBARLO."] },
  lrl72vO: { kind: "cardboard", lines: ["UNA IDEA PARA QUE TODOS", "SIGAN HABLANDO DE MATT’S,", "PERO ESTA VEZ,", "CON LA BOCA LLENA."] },
  K06PHq3: { kind: "cardboard", lines: ["QUEREMOS QUE HABLEN", "DEL PRODUCTO, MIENTRAS", "LO ESTÁN COMIENDO."] },
  gCSZ3p7: { kind: "bottle", lines: ["Y DEMOSTRAR QUE,", "MÁS ALLÁ DE LOS", "PREJUICIOS,", "REALMENTE VALE", "LA PENA."] },
};

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { v = clamp(v); return v * v * (3 - 2 * v); };
const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
};
function texture(c: HTMLCanvasElement) {
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function lettering(spec: SceneSpec) {
  const c = canvas(1024, 640);
  const ctx = c.getContext("2d")!;
  const paper = spec.kind === "paper";
  const bottle = spec.kind === "bottle";
  const cardboard = spec.kind === "cardboard";
  if (paper) {
    ctx.fillStyle = "#fff3da"; ctx.fillRect(0, 0, c.width, c.height);
    for (let y = 0; y < c.height; y += 6) {
      ctx.fillStyle = y % 12 ? "#e5d7bf" : "#fff9ef";
      ctx.fillRect(0, y, c.width, 1);
    }
    ctx.strokeStyle = "#d4c4aa"; ctx.lineWidth = 4; ctx.setLineDash([3, 6]);
    ctx.strokeRect(22, 22, c.width - 44, c.height - 44); ctx.setLineDash([]);
  }
  const color = bottle ? "#61220c" : paper ? "#ad2017" : cardboard ? "#ffe7a6" : "#ffbc38";
  const size = spec.lines.length === 1 ? 210 : cardboard ? 75 : spec.lines.length >= 5 ? 77 : 97;
  ctx.font = `italic 900 ${size}px "Trebuchet MS", Arial, sans-serif`;
  ctx.textBaseline = "middle";
  const lineHeight = size * 1.09;
  const glyphs: { letter: string; x: number; y: number; scale: number }[] = [];
  spec.lines.forEach((line, row) => {
    const width = ctx.measureText(line).width;
    const scale = Math.min(1, 880 / width);
    let x = (1024 - width * scale) / 2;
    const y = 335 + (row - (spec.lines.length - 1) / 2) * lineHeight;
    for (const letter of Array.from(line)) {
      if (letter !== " ") glyphs.push({ letter, x, y, scale });
      x += ctx.measureText(letter).width * scale;
    }
  });
  const paint = (from: number, end: number) => {
    for (let i = from; i < end; i++) {
      const { letter, x, y, scale } = glyphs[i];
      ctx.save(); ctx.translate(x, y + Math.sin(i * 2) * 3); ctx.scale(scale, 1);
      ctx.rotate(Math.sin(i * 3) * .024);
      ctx.lineJoin = "round";
      ctx.strokeStyle = bottle ? "#9a4d20" : paper ? "#7c1712" : "#9b5319";
      ctx.lineWidth = bottle ? 8 : 4;
      ctx.shadowColor = "#4b190e66"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 5;
      ctx.strokeText(letter, 0, 0);
      ctx.shadowColor = "transparent";
      const highlight = ctx.createLinearGradient(0, -size * .45, 0, size * .45);
      highlight.addColorStop(0, bottle ? "#a85021" : paper ? "#ec4932" : "#fff1a1");
      highlight.addColorStop(.45, color);
      highlight.addColorStop(1, color);
      ctx.fillStyle = highlight; ctx.fillText(letter, 0, 0); ctx.restore();
    }
  };
  if (!bottle) paint(0, glyphs.length);
  const map = texture(c);
  let count = 0;
  return { map, writingPoint(progress: number) {
    return glyphs[Math.min(glyphs.length - 1, Math.floor(clamp(progress) * glyphs.length))];
  }, draw(progress: number) {
    const end = Math.round(clamp(progress) * glyphs.length);
    if (end === count) return;
    if (end < count) { ctx.clearRect(0, 0, c.width, c.height); count = 0; }
    paint(count, end); count = end; map.needsUpdate = true;
  }};
}

function roundedRing(w: number, h: number, r: number, z: number) {
  const points: T.Vector3[] = [];
  for (let corner = 0; corner < 4; corner++) {
    const x = corner === 0 || corner === 3 ? w / 2 - r : -w / 2 + r;
    const y = corner < 2 ? h / 2 - r : -h / 2 + r;
    for (let i = 0; i <= 12; i++) {
      const a = (corner + i / 12) * Math.PI / 2;
      points.push(new T.Vector3(x + r * Math.cos(a), y + r * Math.sin(a), z));
    }
  }
  return points;
}

function tray(card: boolean) {
  const rings = [
    roundedRing(5.05, 2.94, .34, .02),
    roundedRing(5.83, 3.58, .46, .48),
    roundedRing(5.78, 3.57, .44, .57),
    roundedRing(5.52, 3.32, .4, .54),
    roundedRing(4.94, 2.87, .34, .10),
  ];
  const n = rings[0].length;
  const verts = rings.flatMap(row => row.flatMap(v => [v.x, v.y, v.z]));
  const uv = rings.flatMap((row, y) => row.flatMap((_, i) => [i / (n - 1), y / (rings.length - 1)]));
  const sides = new T.BufferGeometry();
  const indices: number[] = [];
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < n; i++) {
      const a = r * n + i, b = r * n + (i + 1) % n;
      indices.push(a, b, a + n, b, b + n, a + n);
    }
  }
  sides.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  sides.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  sides.setIndex(indices); sides.computeVertexNormals();
  const tint = card ? "#bc9157" : "#e63421";
  const sideMaterial = new T.MeshStandardMaterial({ color: tint, side: T.DoubleSide, roughness: card ? .9 : .26 });
  if (card) {
    const print = canvas(768, 64), ctx = print.getContext("2d")!;
    ctx.fillStyle = "#d4ad78"; ctx.fillRect(0, 0, 768, 64);
    for (let y = 47; y < 64; y += 9) for (let x = 0; x < 768; x += 18) {
      if ((Math.floor(x / 18) + Math.floor(y / 9)) % 2) {
        ctx.fillStyle = "#b74534"; ctx.fillRect(x, y, 18, 9);
      }
    }
    sideMaterial.color.set("white"); sideMaterial.map = texture(print);
  }
  const obj = new T.Group();
  obj.add(new T.Mesh(sides, sideMaterial));
  const outline = new T.Shape(rings[4].map(v => new T.Vector2(v.x, v.y)));
  const floor = new T.Mesh(new T.ShapeGeometry(outline), new T.MeshStandardMaterial({
    color: card ? "#d1ab77" : "#c32c1e", roughness: card ? .89 : .35, side: T.DoubleSide,
  }));
  floor.position.z = .095; obj.add(floor);
  const rim = new T.CatmullRomCurve3(rings[2], true);
  obj.add(new T.Mesh(new T.TubeGeometry(rim, 100, card ? .037 : .068, 8, true), new T.MeshStandardMaterial({
    color: card ? "#f0d29c" : "#f34b2b", roughness: card ? .82 : .23,
  })));
  return obj;
}

function groundShadow() {
  const c = canvas(96, 96), ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(48, 48, 5, 48, 48, 47);
  g.addColorStop(0, "#542c19a0"); g.addColorStop(.59, "#542c1950"); g.addColorStop(1, "#542c1900");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 96, 96);
  const material = new T.MeshBasicMaterial({ map: texture(c), transparent: true, depthWrite: false, opacity: .7 });
  const mesh = new T.Mesh(new T.PlaneGeometry(7, 4.7), material);
  mesh.position.set(.15, -.2, -.32);
  return mesh;
}

function createBottle() {
  const profile = [[0, -1.5], [.43, -1.5], [.51, -1.39], [.5, -.98], [.47, -.6], [.47, .28], [.43, .56], [.30, .78], [.18, .96], [.14, 1.09], [.14, 1.47], [.18, 1.49], [.18, 1.57], [.11, 1.57], [.11, 1.47]];
  const bottle = new T.Group();
  bottle.add(new T.Mesh(new T.LatheGeometry(profile.map(([x,y]) => new T.Vector2(x,y)), 48),
    new T.MeshPhysicalMaterial({ color: "#8e461c", roughness: .17, metalness: .17, clearcoat: 1, side: T.DoubleSide })));
  const band = new T.Mesh(new T.CylinderGeometry(.474, .474, .71, 48, 1, true),
    new T.MeshStandardMaterial({ color: "#bb301f", roughness: .45, side: T.DoubleSide }));
  band.position.y = -.26; bottle.add(band);
  const ink = canvas(512, 128), ctx = ink.getContext("2d")!;
  ctx.font = "italic bold 105px Georgia"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff2d7"; ctx.fillText("COLA", 256, 65);
  const label = new T.Mesh(new T.PlaneGeometry(.78, .24), new T.MeshBasicMaterial({ map: texture(ink), transparent: true, depthWrite: false }));
  label.position.set(0, -.26, .485); bottle.add(label);
  for (const [y, size] of [[1.51, .158], [-1.31, .506], [.46, .451]]) {
    const ring = new T.Mesh(new T.TorusGeometry(size, .024, 8, 42), new T.MeshStandardMaterial({color:"#bf7b35", roughness:.26}));
    ring.rotation.x = Math.PI / 2; ring.position.y = y; bottle.add(ring);
  }
  return bottle;
}

export function createScene(spec: SceneSpec) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(35, 16 / 9, .1, 60);
  camera.position.set(0, -2.6, 9.3);
  camera.lookAt(0, 0, 0);
  scene.add(new T.HemisphereLight("#fff6df", "#9a6751", 2.05));
  const key = new T.DirectionalLight("#fff2d8", 2.05);
  key.position.set(-3, 4, 8); scene.add(key);
  const rim = new T.DirectionalLight("#fffdfa", .85);
  rim.position.set(4, -4, 5); scene.add(rim);
  const shadow = groundShadow(); scene.add(shadow);
  const art = lettering(spec);

  let update: (progress: number) => void;
  if (spec.kind === "plastic" || spec.kind === "cardboard") {
    const card = spec.kind === "cardboard";
    const prop = tray(card);
    const text = new T.Mesh(new T.PlaneGeometry(4.85, 2.83),
      new T.MeshBasicMaterial({ map: art.map, transparent: true, depthWrite: false }));
    text.position.z = .13; prop.add(text);
    if (card) {
      const crumbGeo = new T.IcosahedronGeometry(.05, 0);
      const crumbMat = new T.MeshStandardMaterial({ color: "#bd752e", roughness: .85 });
      for (let i = 0; i < 17; i++) {
        const crumb = new T.Mesh(crumbGeo, crumbMat);
        crumb.position.set(Math.cos(i * 2.4) * (1.92 + .28 * Math.sin(i)), Math.sin(i * 2.4) * 1.13, .13);
        crumb.scale.setScalar(.45 + .45 * (Math.sin(i * 11) + 1));
        crumb.rotation.set(i, i * 2, i * 3); prop.add(crumb);
      }
    }
    scene.add(prop);
    update = progress => {
      const t = smooth(progress);
      if (card) {
        const p = clamp(progress / .84);
        const drop = p * p;
        const settle = smooth((progress - .84) / .16);
        prop.position.set(.26 * (1 - t), 3.4 * (1 - drop) - .05 * Math.sin(Math.PI * settle), 1.7 * (1 - drop));
        prop.rotation.set(.39 * (1 - drop), -.20 * (1 - drop), -.14 * (1 - drop) + .02);
        shadow.material.opacity = .8 * smooth((p - .2) / .8);
      } else {
        const direction = spec.direction ?? -1;
        prop.position.x = direction * 7.5 * (1 - t);
        prop.rotation.set(.08 * (1 - t), -direction * .27 * (1 - t), direction * .13 * (1 - t) + .025);
        shadow.position.x = prop.position.x + .15;
        shadow.material.opacity = .75 * smooth(progress / .32);
      }
    };
  } else if (spec.kind === "paper") {
    const paper = new T.PlaneGeometry(5.45, 3.42, 22, 30);
    const surface = new T.Mesh(paper, new T.MeshStandardMaterial({
      map: art.map, roughness: .96, side: T.DoubleSide,
    }));
    surface.frustumCulled = false;
    scene.add(surface);
    const pos = paper.getAttribute("position");
    const uv = paper.getAttribute("uv");
    update = progress => {
      const t = smooth(progress);
      const open = .09 + .91 * t;
      const fold = 1 - t;
      for (let i = 0; i < pos.count; i++) {
        const u = uv.getX(i) - .5, v = 1 - uv.getY(i);
        const wrapped = Math.max(0, v - open);
        const radius = Math.max(.074, .25 + .13 * (1 - t) - .18 * wrapped);
        const angle = wrapped * 3.42 / radius;
        const rumple = .055 * Math.sin(u * 31 + v * 22) * Math.cos(v * 13);
        const x = u * 5.45 * (1 - fold * .72 * Math.pow(v, .3)) + .24 * fold * Math.sin(v * 9);
        const y = 1.71 * t - Math.min(v, open) * 3.42 - Math.sin(angle) * radius + fold * .10 * Math.cos(u * 18 + v * 14);
        const z = .16 + radius * (1 - Math.cos(angle)) + rumple + .27 * fold * Math.sin(u * 15 + v * 22) ** 2;
        pos.setXYZ(i, x, y, z);
      }
      pos.needsUpdate = true; paper.computeVertexNormals();
      shadow.scale.set(.38 + .62 * t, .25 + .75 * t, 1);
      shadow.material.opacity = .72;
    };
  } else {
    const bottle = createBottle(); scene.add(bottle);
    const message = new T.Mesh(new T.PlaneGeometry(6.0, 3.74),
      new T.MeshBasicMaterial({ map: art.map, transparent: true, depthWrite: false }));
    message.position.set(-.64, -.35, .04); scene.add(message);
    const liquidMat = new T.MeshPhysicalMaterial({ color: "#853612", roughness: .2, clearcoat: .9, metalness: .12 });
    const orb = new T.SphereGeometry(1, 12, 8);
    const drops = Array.from({length: 32}, (_, i) => {
      const drop = new T.Mesh(orb, liquidMat);
      if (i >= 13) {
        const a = i * 2.39996;
        const spread = 1 + .13 * Math.sin(i * 9.1);
        drop.position.set(-.64 + 3.0 * Math.cos(a) * spread, -.35 + 1.58 * Math.sin(a) * spread, .025);
      }
      scene.add(drop);
      return drop;
    });
    const mouth = new T.Vector3(), end = new T.Vector3();
    update = progress => {
      const entry = smooth(progress / .22);
      const tilt = smooth((progress - .18) / .37);
      const spill = smooth((progress - .43) / .57);
      bottle.position.set(2.75 + 3.95 * (1 - entry), .65 + .55 * (1 - entry) + .64 * tilt, .92 - .35 * tilt);
      bottle.rotation.set(-.33 * (1 - tilt), -.12, 1.77 * tilt);
      bottle.updateMatrixWorld(true);
      mouth.set(0, 1.52, .05); bottle.localToWorld(mouth);
      const tip = art.writingPoint(spill);
      end.set(message.position.x + (tip.x / 1024 - .5) * 6, message.position.y + (.5 - tip.y / 640) * 3.74, .097);
      const strength = smooth((progress - .39) / .12) * (1 - smooth((progress - .91) / .09));
      drops.forEach((drop, i) => {
        if (i < 13) {
          const v = i / 12;
          drop.position.lerpVectors(mouth, end, v);
          drop.position.y += .33 * Math.sin(Math.PI * v);
          const r = (.077 - .035 * v) * strength * (.9 + .22 * Math.cos(i * 3 - progress * 72));
          drop.scale.set(r * 1.35, r * 1.7, r);
          drop.visible = strength > .003;
        } else {
          const r = (.035 + .035 * (Math.sin(i * 18) + 1)) * smooth(spill * 1.55 - (i - 13) * .022);
          drop.visible = r > .003;
          drop.scale.set(r * 1.5, r, r * .22);
        }
      });
      art.draw(spill);
      shadow.material.opacity = .36 * entry;
      shadow.scale.set(.88, .63, 1);
    };
  }

  function dispose() {
    const seen = new Set<T.Material>();
    scene.traverse(object => {
      if (!(object instanceof T.Mesh)) return;
      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach(material => {
        if (seen.has(material)) return;
        seen.add(material);
        (material as T.MeshBasicMaterial).map?.dispose();
        material.dispose();
      });
    });
  }
  return { scene, camera, update, dispose };
}

let renderer: T.WebGLRenderer | ReturnType<typeof createCanvasRenderer> | undefined;
let rendererUsers = 0;
export function acquireRenderer() {
  if (!renderer) {
    try {
      const gpu = new T.WebGLRenderer({ alpha: true, antialias: true });
      gpu.setClearColor(0, 0);
      gpu.setPixelRatio(1);
      gpu.toneMapping = T.ACESFilmicToneMapping;
      renderer = gpu;
    } catch {
      renderer = createCanvasRenderer();
    }
  }
  const active = renderer;
  rendererUsers++;
  return { renderer: active, release() {
    if (--rendererUsers !== 0) return;
    active.dispose();
    if (active instanceof T.WebGLRenderer) active.forceContextLoss();
    renderer = undefined;
  }};
}
