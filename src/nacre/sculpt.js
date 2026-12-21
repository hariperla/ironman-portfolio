import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/*
 * Small sculpting kit: every armour panel is a parametric surface patch with
 * real thickness and a bevelled rim, so neighbouring plates catch light at
 * their edges and leave shadow gaps between them.
 */

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, t) => a + (b - a) * t

// piecewise interpolation of rows [[key, ...values]] sorted by descending key
export function profile(rows, smooth = true) {
  return (y) => {
    if (y >= rows[0][0]) return rows[0].slice(1)
    const last = rows[rows.length - 1]
    if (y <= last[0]) return last.slice(1)
    let i = 0
    while (y < rows[i + 1][0]) i++
    let t = (rows[i][0] - y) / (rows[i][0] - rows[i + 1][0])
    if (!smooth) return rows[i].slice(1).map((v, k) => lerp(v, rows[i + 1][k + 1], t))
    const p0 = rows[Math.max(0, i - 1)]
    const p1 = rows[i]
    const p2 = rows[i + 1]
    const p3 = rows[Math.min(rows.length - 1, i + 2)]
    return p1.slice(1).map((_, k) => {
      const [a, b, c, d] = [p0[k + 1], p1[k + 1], p2[k + 1], p3[k + 1]]
      return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
    })
  }
}

// elliptical body section: a = 0 faces front (+z), positive a turns toward +x
export function section(rows, smooth) {
  const p = profile(rows, smooth)
  return (a, y, off = 0) => {
    const [rx, zf, zb] = p(y)
    const c = Math.cos(a)
    return [(rx + off) * Math.sin(a), y, ((c > 0 ? zf : (zb ?? zf)) + off) * c]
  }
}

/*
 * patch(fn, opts) — fn(u, v) → [x, y, z] on the outer surface.
 * thickness pushes the rim inward; bevel is the rim width in uv.
 */
export function patch(fn, { nu = 22, nv = 16, t = 0.008, bevel = 0.05, flip = false, crease = 0.6 } = {}) {
  const ticks = (n) => {
    const a = [0, 0, bevel * 0.35]
    for (let i = 0; i <= n; i++) a.push(lerp(bevel, 1 - bevel, i / n))
    a.push(1 - bevel * 0.35, 1, 1)
    return a
  }
  const us = ticks(nu)
  const vs = ticks(nv)
  const depthAt = (i, n) => (i === 0 || i === n - 1 ? 1 : i === 1 || i === n - 2 ? 0.45 : i === 2 || i === n - 3 ? 0.12 : 0)
  const P = (u, v) => new THREE.Vector3(...fn(u, v))
  const pos = []
  const uv = []
  const e = 0.004
  const sign = flip ? -1 : 1
  for (let j = 0; j < vs.length; j++) {
    for (let i = 0; i < us.length; i++) {
      const u = us[i]
      const v = vs[j]
      const p = P(u, v)
      const d = Math.max(depthAt(i, us.length), depthAt(j, vs.length)) * t
      if (d > 0) {
        const uu = clamp(u, 0.02, 0.98)
        const vv = clamp(v, 0.02, 0.98)
        const du = P(uu + e, vv).sub(P(uu - e, vv))
        const dv = P(uu, vv + e).sub(P(uu, vv - e))
        const n = dv.cross(du).normalize().multiplyScalar(sign)
        p.addScaledVector(n, -d)
      }
      pos.push(p.x, p.y, p.z)
      uv.push(u, v)
    }
  }
  const idx = []
  const w = us.length
  for (let j = 0; j < vs.length - 1; j++) {
    for (let i = 0; i < w - 1; i++) {
      const a = j * w + i
      const b = a + 1
      const c = a + w
      const d = c + 1
      if (flip) idx.push(a, b, c, b, d, c)
      else idx.push(a, c, b, b, c, d)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  // toCreasedNormals merges vertices on a 0.01 grid, so crease at 200x scale
  g.scale(200, 200, 200)
  const out = toCreasedNormals(g, crease)
  return out.scale(1 / 200, 1 / 200, 1 / 200)
}

// closed tube around a section, used for the undersuit
export function loft(sec, y0, y1, off = 0, nu = 40, nv = 40) {
  const pos = []
  const uv = []
  const idx = []
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      pos.push(...sec((i / nu) * Math.PI * 2, lerp(y0, y1, j / nv), off))
      uv.push(i / nu, j / nv)
    }
  }
  const w = nu + 1
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * w + i
    idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// bevelled slab from a 2D outline
export function slab(points, depth, bevel = 0.003, hole) {
  const s = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
  if (hole) s.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y))))
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 })
  g.translate(0, 0, -depth / 2)
  return g
}
