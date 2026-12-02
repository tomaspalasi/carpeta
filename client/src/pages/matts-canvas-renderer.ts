import * as T from "three";

type Material = T.Material & { color?: T.Color; map?: T.CanvasTexture };
type Vertex = { x: number; y: number; z: number; u: number; v: number };
type Face = { a: Vertex; b: Vertex; c: Vertex; z: number; material: Material; light: number };

export function createCanvasRenderer() {
  const domElement = document.createElement("canvas");
  const ctx = domElement.getContext("2d")!;
  const matrix = new T.Matrix4();
  const clip = new T.Matrix4();
  const normal = new T.Matrix3();
  const point = new T.Vector3();
  const light = new T.Vector3(-.38, .45, .79).normalize();

  function render(scene: T.Scene, camera: T.Camera) {
    const w = domElement.width, h = domElement.height;
    ctx.clearRect(0, 0, w, h);
    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const faces: Face[] = [];
    scene.traverseVisible(object => {
      if (!(object instanceof T.Mesh) || Array.isArray(object.material)) return;
      const mat: Material = object.material;
      if (mat.opacity <= 0) return;
      const geometry = object.geometry;
      const pos = geometry.getAttribute("position"), uv = geometry.getAttribute("uv");
      const normals = geometry.getAttribute("normal"), index = geometry.index;
      matrix.multiplyMatrices(clip, object.matrixWorld);
      normal.getNormalMatrix(object.matrixWorld);
      const vertices: Vertex[] = [];
      const brightness: number[] = [];
      for (let i = 0; i < pos.count; i++) {
        point.fromBufferAttribute(pos, i).applyMatrix4(matrix);
        vertices.push({ x: (point.x + 1) * w / 2, y: (1 - point.y) * h / 2, z: point.z, u: uv?.getX(i) ?? 0, v: 1 - (uv?.getY(i) ?? 0) });
        brightness.push(normals ? point.fromBufferAttribute(normals, i).applyNormalMatrix(normal).dot(light) : 1);
      }
      const total = index?.count ?? pos.count;
      for (let i = 0; i < total; i += 3) {
        const ai = index?.getX(i) ?? i, bi = index?.getX(i + 1) ?? i + 1, ci = index?.getX(i + 2) ?? i + 2;
        const a = vertices[ai], b = vertices[bi], c = vertices[ci];
        const signed = (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
        if ((mat.side !== T.DoubleSide && signed >= 0) || Math.abs(signed) < .03 ||
            Math.max(a.x,b.x,c.x)<0 || Math.min(a.x,b.x,c.x)>w ||
            Math.max(a.y,b.y,c.y)<0 || Math.min(a.y,b.y,c.y)>h) continue;
        const shaded = Math.max(0, (brightness[ai] + brightness[bi] + brightness[ci]) / 3 * (signed < 0 ? 1 : -1));
        faces.push({a,b,c,z:(a.z+b.z+c.z)/3,material:mat,light:.47+.62*shaded});
      }
    });

    faces.sort((a,b) => b.z - a.z);
    for (const {a,b,c,material,light: amount} of faces) {
      const source = material.map?.image as HTMLCanvasElement | undefined;
      ctx.globalAlpha = material.opacity;
      ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.lineTo(c.x,c.y); ctx.closePath();
      if (source) {
        const x1 = a.u*source.width, y1 = a.v*source.height;
        const u1 = (b.u-a.u)*source.width, v1 = (b.v-a.v)*source.height;
        const u2 = (c.u-a.u)*source.width, v2 = (c.v-a.v)*source.height;
        const det = u1*v2-u2*v1;
        if (Math.abs(det)<.00001) continue;
        const dx1=b.x-a.x, dy1=b.y-a.y, dx2=c.x-a.x, dy2=c.y-a.y;
        const xx=(dx1*v2-dx2*v1)/det, xy=(dy1*v2-dy2*v1)/det;
        const yx=(dx2*u1-dx1*u2)/det, yy=(dy2*u1-dy1*u2)/det;
        ctx.save();
        ctx.clip();
        ctx.transform(xx,xy,yx,yy,a.x-xx*x1-yx*y1,a.y-xy*x1-yy*y1);
        ctx.drawImage(source,0,0);
        ctx.restore();
        if (material instanceof T.MeshStandardMaterial && amount < .95) {
          ctx.globalAlpha *= (.95-amount)*.48;
          ctx.fillStyle="#492713";ctx.fill();
        }
      } else {
        const tint = material.color?.clone() ?? new T.Color("white");
        tint.multiplyScalar(amount);
        ctx.fillStyle = tint.getStyle(); ctx.fill();
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = .65; ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
  }

  return {
    domElement, render,
    setSize(w: number, h: number) { domElement.width=w; domElement.height=h; },
    dispose() { domElement.width = domElement.height = 1; },
  };
}
