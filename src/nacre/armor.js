import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { clamp, lerp, loft, patch, section, slab } from './sculpt.js'

/*
 * NACRE-12 — an original armor, modelled procedurally (no imported meshes).
 *
 * Ivory plates with gold trim and small red accents over a dark maroon undersuit. A
 * four-petal faceplate with one continuous swept visor, twin swept-back crest
 * blades, a high collar, layered pointed shoulders and a vertical diamond
 * "pearl core". Everything is sculpted with the helpers in sculpt.js.
 *
 * Each plate sits in a pivot so it can fly in from a scattered pose.
 * stage 0 core · 1 torso · 2 arms · 3 hips/thighs · 4 shins/boots   (the helmet is always on)
 */

const TAU = Math.PI * 2
const HALF = Math.PI / 2

export const PALETTE = {
  ivory: new THREE.Color('#eadbbd'),
  champagne: new THREE.Color('#c9ac78'),
  gold: new THREE.Color('#c98a24'),
  crimson: new THREE.Color('#8f1414'),
  bronze: new THREE.Color('#4a3020'),
  under: new THREE.Color('#2a1210'),
  amber: new THREE.Color('#ff8a1c'),
  red: new THREE.Color('#d9261c'),
}

function hexTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, 256, 256)
  g.strokeStyle = 'rgba(255,170,70,0.55)'
  g.lineWidth = 1.2
  const r = 14
  const w = Math.sqrt(3) * r
  for (let row = -1; row < 12; row++) {
    for (let col = -1; col < 12; col++) {
      const cx = col * w + (row % 2 ? w / 2 : 0)
      const cy = row * r * 1.5
      g.beginPath()
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + Math.PI / 6
        const x = cx + r * Math.cos(a)
        const y = cy + r * Math.sin(a)
        i ? g.lineTo(x, y) : g.moveTo(x, y)
      }
      g.closePath()
      g.stroke()
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(3, 3)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// a neutral hologram face: an ellipsoid with sculpted brow, nose, lips and chin
function hologramFace() {
  const bump = (x, y, cx, cy, sx, sy, h) => h * Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2)
  const g = patch(
    (u, v) => {
      const a = lerp(-1.35, 1.35, u)
      const y = lerp(0.105, -0.112, v)
      const k = Math.sqrt(Math.max(0.02, 1 - (Math.abs(y) / 0.128) ** 2.4))
      const jaw = y < -0.03 ? 1 - (-0.03 - y) * 3.2 : 1
      const x = 0.07 * k * jaw * Math.sin(a)
      const ax = Math.abs(x)
      let z = 0.074 * Math.pow(k, 0.7) * Math.cos(a)
      z += bump(x, y, 0, -0.012, 0.0085, 0.021, 0.021) // nose
      z += bump(x, y, 0, 0.012, 0.007, 0.02, 0.008) // bridge
      z += bump(ax, y, 0.027, 0.036, 0.02, 0.008, 0.006) // brows
      z -= bump(ax, y, 0.027, 0.019, 0.015, 0.0095, 0.012) // sockets
      z += bump(ax, y, 0.027, 0.018, 0.009, 0.005, 0.006) // eyelids
      z += bump(x, y, 0, -0.049, 0.019, 0.0045, 0.0065) // upper lip
      z += bump(x, y, 0, -0.059, 0.016, 0.0045, 0.0065) // lower lip
      z -= bump(x, y, 0, -0.054, 0.02, 0.0016, 0.004)
      z += bump(x, y, 0, -0.092, 0.017, 0.013, 0.008) // chin
      z += bump(ax, y, 0.044, -0.008, 0.015, 0.016, 0.004) // cheekbones
      return [x, y, z]
    },
    { nu: 96, nv: 128, t: 0, crease: Math.PI },
  )
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: { uTime: { value: 0 }, uO: { value: 0 } },
    vertexShader: `varying vec3 vN; varying vec3 vP; varying vec3 vV;
      void main(){ vP = position; vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vP; varying vec3 vV; uniform float uTime; uniform float uO;
      void main(){
        vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n;
        float fres = pow(1. - abs(dot(n, vV)), 1.6);
        float light = max(0., dot(n, normalize(vec3(-.85,.6,.12))));
        float light2 = max(0., dot(n, normalize(vec3(.95,-.1,.05))));
        float line = .35 + .65*smoothstep(.2,.6, abs(fract(vP.y*330. - uTime*.35)-.5)*2.);
        float col = smoothstep(.93,1., abs(fract(vP.x*170.)-.5)*2.)*.35;
        float sweep = smoothstep(.012,.0, abs(vP.y - (.12 - fract(uTime*.22)*.26)));
        vec3 amber = vec3(1.5,.92,.26), red = vec3(1.5,.24,.1);
        vec3 c = amber*(light*light*.62 + .015) + red*(light2*light2*.5) + mix(amber,red,.5)*fres*.4 + amber*(col*light + sweep*.3);
        float edge = smoothstep(-.112,-.075,vP.y)*smoothstep(.108,.08,vP.y);
        gl_FragColor = vec4(vec3(.075,.018,.012) + c*line*uO*edge, uO);
      }`,
  })
  return new THREE.Mesh(g, m)
}

// a painted glow: additive light vanishes on a bright page, tinted alpha doesn't
function haloMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uO: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 vUv; uniform float uO;
      void main(){ vec2 p = abs(vUv-.5)*2.; float d = mix(length(p), p.x+p.y, .45);
        float a = pow(smoothstep(1.,.0,d), 2.2);
        gl_FragColor = vec4(mix(vec3(1.,.3,.02), vec3(1.,.66,.12), a), a*uO); }`,
  })
}

export function buildArmor() {
  const root = new THREE.Group()
  root.name = 'nacre'
  const env = { parts: [], petals: [] }

  // ── materials ────────────────────────────────────────────────────────────
  const ivory = new THREE.MeshPhysicalMaterial({
    color: PALETTE.ivory,
    metalness: 0.32,
    roughness: 0.3,
    clearcoat: 0.7,
    clearcoatRoughness: 0.16,
    iridescence: 0.2,
    iridescenceIOR: 1.5,
    iridescenceThicknessRange: [220, 420],
    side: THREE.DoubleSide,
  })
  const metal = (color, roughness) => new THREE.MeshStandardMaterial({ color, metalness: 0.95, roughness, side: THREE.DoubleSide })
  const champagne = metal(PALETTE.champagne, 0.34)
  const gold = metal(PALETTE.gold, 0.26)
  const crimson = new THREE.MeshPhysicalMaterial({ color: PALETTE.crimson, metalness: 0.55, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide })
  const bronze = metal(PALETTE.bronze, 0.42)
  const hex = hexTexture()
  const under = new THREE.MeshStandardMaterial({
    color: PALETTE.under,
    metalness: 0.5,
    roughness: 0.5,
    emissive: new THREE.Color('#ff9a3c'),
    emissiveMap: hex,
    emissiveIntensity: 0.08,
    side: THREE.DoubleSide,
  })
  const glowAmber = new THREE.MeshBasicMaterial({ color: PALETTE.amber.clone(), toneMapped: false })
  const glowRed = new THREE.MeshBasicMaterial({ color: PALETTE.red.clone(), toneMapped: false })
  const visorMat = new THREE.MeshBasicMaterial({ color: PALETTE.amber.clone(), toneMapped: false, side: THREE.DoubleSide })
  const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe2a8'), toneMapped: false })
  const inner = new THREE.MeshStandardMaterial({ color: '#1c0806', metalness: 0.3, roughness: 0.7, side: THREE.DoubleSide })
  env.materials = { ivory, bronze, under, glowAmber, glowRed, visorMat, coreMat }

  const mesh = (geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0], scale) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(...pos)
    m.rotation.set(...rot)
    if (scale) m.scale.set(...scale)
    m.castShadow = m.receiveShadow = !mat.isMeshBasicMaterial
    parent.add(m)
    return m
  }

  // Plates are sculpted in body/limb space, then re-centred on their own
  // middle so they tumble naturally while they fly.
  const plate = (parent, stage, build) => {
    const pivot = new THREE.Group()
    parent.add(pivot)
    build(pivot)
    const c = new THREE.Box3().setFromObject(pivot, true).getCenter(new THREE.Vector3())
    pivot.worldToLocal(c)
    pivot.children.forEach((m) => m.position.sub(c))
    pivot.position.copy(c)
    env.parts.push({ pivot, stage, home: c.clone(), homeQ: pivot.quaternion.clone() })
    return pivot
  }

  // panel on a body section: a and y ranges may vary across the panel
  const panel = (sec, { a0, a1, y0, y1, off = 0.014, puff = 0, s = 1, ...o }) => {
    const f = (x, k) => (typeof x === 'function' ? x(k) : x)
    return patch(
      (u, v) => {
        const top = f(y0, u)
        const bot = f(y1, u)
        const y = lerp(top, bot, v)
        const a = lerp(f(a0, v), f(a1, v), u) * s
        return sec(a, y, off + puff * Math.sin(Math.PI * u) * Math.sin(Math.PI * v))
      },
      { flip: s < 0, ...o },
    )
  }

  const body = new THREE.Group()
  root.add(body)

  // ── torso ────────────────────────────────────────────────────────────────
  const T = section([
    [1.62, 0.062, 0.055, 0.062],
    [1.565, 0.12, 0.078, 0.095],
    [1.5, 0.178, 0.108, 0.125],
    [1.42, 0.192, 0.134, 0.132],
    [1.33, 0.175, 0.132, 0.122],
    [1.24, 0.146, 0.11, 0.106],
    [1.15, 0.122, 0.095, 0.094],
    [1.06, 0.122, 0.094, 0.098],
    [0.98, 0.138, 0.1, 0.11],
    [0.91, 0.142, 0.1, 0.112],
    [0.84, 0.07, 0.06, 0.07],
  ])
  mesh(loft(T, 1.62, 0.84, -0.006, 56, 60), under, body)
  mesh(new THREE.CylinderGeometry(0.05, 0.062, 0.13, 32), under, body, [0, 1.635, -0.004])
  for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry(0.054, 0.005, 8, 36), bronze, body, [0, 1.6 + i * 0.017, -0.004], [HALF, 0, 0])

  const CY = 1.415 // core height
  for (const s of [-1, 1]) {
    // chest: inner edge steps back around the diamond core
    plate(body, 1, (p) => {
      const inner0 = (v) => 0.07 + 0.34 * clamp(1 - Math.abs(lerp(1.535, 1.325, v) - CY) / 0.098)
      mesh(panel(T, { s, a0: inner0, a1: (v) => 1.18 - 0.16 * v, y0: (u) => 1.535 - 0.035 * u, y1: (u) => 1.308 + 0.062 * u * u, off: 0.02, puff: 0.014, t: 0.014, nu: 30, nv: 30 }), ivory, p)
      const under2 = panel(T, { s, a0: 0.1, a1: 1.12, y0: 1.32, y1: (u) => 1.286 + 0.07 * u * u, off: 0.012, t: 0.008 })
      mesh(under2, crimson, p)
      mesh(panel(T, { s, a0: 0.34, a1: 0.92, y0: (u) => 1.314 + 0.036 * u, y1: (u) => 1.31 + 0.036 * u, off: 0.0275, t: 0.002, nv: 2 }), glowAmber, p)
    })
    // clavicle
    plate(body, 1, (p) => {
      mesh(panel(T, { s, a0: 0.16, a1: 1.35, y0: (u) => 1.585 - 0.03 * u, y1: (u) => 1.546 - 0.036 * u, off: 0.018, t: 0.01, nv: 8 }), gold, p)
    })
    // ribs: three raked slats
    plate(body, 1, (p) => {
      for (let i = 0; i < 3; i++) {
        const y = 1.272 - i * 0.034
        mesh(panel(T, { s, a0: 0.62, a1: 1.62, y0: (u) => y + 0.05 * u, y1: (u) => y - 0.025 + 0.045 * u, off: 0.012 - i * 0.001, t: 0.008, nv: 6 }), i === 0 ? ivory : champagne, p)
      }
    })
    // oblique
    plate(body, 1, (p) => {
      mesh(panel(T, { s, a0: (v) => 0.72 + 0.12 * Math.sin(Math.PI * v), a1: 1.75, y0: (u) => 1.165 + 0.04 * u, y1: 1.022, off: 0.013, puff: 0.004, t: 0.01 }), ivory, p)
    })
    // shoulder blade
    plate(body, 1, (p) => {
      mesh(panel(T, { s, a0: 1.5, a1: 3.02, y0: (u) => 1.5 + 0.035 * u, y1: (u) => 1.33 - 0.05 * u, off: 0.018, puff: 0.012, t: 0.012 }), ivory, p)
      mesh(panel(T, { s, a0: 1.8, a1: 3.04, y0: (u) => 1.312 - 0.045 * u, y1: (u) => 1.2 - 0.03 * u, off: 0.013, t: 0.01 }), champagne, p)
    })
  }
  // abdomen: chevron segments
  for (let i = 0; i < 4; i++) {
    plate(body, 1, (p) => {
      const y = 1.27 - i * 0.063
      const w = 0.56 + (i === 0 ? -0.14 : 0.02 * i)
      for (const s of [-1, 1])
        mesh(panel(T, { s, a0: 0.018, a1: w, y0: (u) => y + 0.024 * u, y1: (u) => y - 0.052 + 0.024 * u, off: 0.012, puff: 0.004, t: 0.009, nu: 12, nv: 10 }), i % 2 ? champagne : ivory, p)
    })
  }
  // spine
  plate(body, 1, (p) => {
    for (let i = 0; i < 8; i++) {
      const y = 1.5 - i * 0.06
      const [, , z] = T(Math.PI, y, 0.014)
      mesh(slab([[-0.013, 0.02], [0.013, 0.02], [0.018, 0], [0, -0.026], [-0.018, 0]], 0.012), i % 2 ? bronze : gold, p, [0, y, z])
      mesh(new THREE.BoxGeometry(0.003, 0.016, 0.003), glowRed, p, [0, y + 0.002, z - 0.011])
    }
  })
  // high collar, open at the throat
  plate(body, 1, (p) => {
    for (const s of [-1, 1]) {
      const col = (grow, lift) => (u, v) => {
        const a = lerp(0.42, 3.1, u) * s
        const rise = 0.052 + 0.03 * Math.sin(Math.min(1, u * 1.25) * HALF) + lift
        const r = lerp(0.098, 0.103, v) + grow
        return [r * 1.02 * Math.sin(a), 1.565 + v * rise - 0.012 * Math.cos(a), r * 0.98 * Math.cos(a) - 0.008]
      }
      mesh(patch(col(0.004, 0), { flip: s > 0, t: 0.009, nu: 30, nv: 8 }), ivory, p)
      mesh(patch(col(-0.006, 0.006), { flip: s > 0, t: 0.003, nu: 30, nv: 8 }), bronze, p)
    }
  })

  // ── stage 0: the pearl core, a faceted vertical diamond ──────────────────
  const dia = (w, h) => [[0, h], [w, 0], [0, -h], [-w, 0]]
  plate(body, 0, (p) => {
    const z = T(0, CY, 0)[2] + 0.014
    const g = new THREE.Group()
    g.position.set(0, CY, z)
    p.add(g)
    mesh(slab(dia(0.05, 0.088), 0.02, 0.004, dia(0.036, 0.066)), bronze, g)
    mesh(slab(dia(0.041, 0.074), 0.006, 0.001, dia(0.0365, 0.067)), glowAmber, g, [0, 0, 0.012])
    mesh(slab(dia(0.042, 0.075), 0.002, 0.001), inner, g, [0, 0, -0.008])
    const crystal = mesh(new THREE.OctahedronGeometry(0.022, 0), coreMat, g, [0, 0, 0.006], [0, 0, 0], [0.75, 1.65, 0.6])
    const cage = mesh(slab(dia(0.026, 0.05), 0.003, 0.0008, dia(0.0235, 0.0455)), glowRed, g, [0, 0, 0.008])
    // four prongs hold the crystal
    for (const [x, y, r] of [[0, 0.079, 0], [0, -0.079, Math.PI], [0.045, 0, -HALF], [-0.045, 0, HALF]])
      mesh(slab([[-0.007, 0.012], [0.007, 0.012], [0.003, -0.016], [-0.003, -0.016]], 0.012, 0.002), ivory, g, [x, y, 0.008], [0, 0, r])
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.4), haloMaterial())
    halo.position.z = 0.03
    g.add(halo)
    env.core = { group: g, crystal, cage, halo }
  })

  // ── helmet ───────────────────────────────────────────────────────────────
  const head = new THREE.Group()
  head.position.set(0, 1.775, 0.004)
  root.add(head)
  env.head = head
  const H = section([
    [0.138, 0.006, 0.006, 0.01],
    [0.132, 0.036, 0.04, 0.052],
    [0.112, 0.066, 0.076, 0.094],
    [0.075, 0.087, 0.101, 0.118],
    [0.03, 0.095, 0.112, 0.124],
    [-0.015, 0.094, 0.113, 0.118],
    [-0.055, 0.086, 0.114, 0.1],
    [-0.092, 0.069, 0.111, 0.074],
    [-0.122, 0.046, 0.1, 0.058],
    [-0.136, 0.034, 0.088, 0.05],
  ])
  // cheeks are planed flat and the centre line comes to a soft keel
  const F = (a, y, off = 0) => {
    const [x, yy, z] = H(a, y, off)
    const k = Math.exp(-((a / 0.2) ** 2))
    const low = clamp((0.01 - y) / 0.09)
    const plane = low * 0.011 * Math.exp(-(((Math.abs(a) - 0.72) / 0.3) ** 2))
    return [x * (1 - plane * 3.5), yy, z + k * 0.0045 - plane]
  }
  const W = 1.12 // half-width of the face opening, radians
  const browY = (a) => 0.079 + 0.018 * Math.abs(a / W) ** 2 // top edge of the faceplate
  const visT = (a) => 0.012 + 0.024 * Math.abs(a / W) ** 1.2 // upper visor edge
  const visB = (a) => 0.003 - 0.001 * Math.abs(a / W) + 0.012 * Math.abs(a / W) ** 3 // lower visor edge
  const chinY = (a) => -0.13 + 0.05 * Math.abs(a / W) ** 1.6

  // skull shell: crown + back, split by the crest channel
  for (const s of [-1, 1]) {
    mesh(patch((u, v) => {
      const a = lerp(W + 0.03, Math.PI, u) * s
      return H(a, lerp(0.137, lerp(-0.075, -0.1, u), v), 0.002)
    }, { flip: s < 0, nu: 30, nv: 36, t: 0.008, bevel: 0.03 }), ivory, head)
    mesh(patch((u, v) => {
      const a = lerp(0.0, W + 0.02, u) * s
      return H(a, lerp(0.1375, browY(a) + 0.004, v), 0.002)
    }, { flip: s < 0, nu: 20, nv: 14, t: 0.006, bevel: 0.03 }), ivory, head)
    // swept-back crest blades
    const blade = new THREE.Shape()
    blade.moveTo(0.085, 0.082)
    blade.quadraticCurveTo(0.04, 0.142, -0.03, 0.15)
    blade.quadraticCurveTo(-0.1, 0.152, -0.168, 0.118)
    blade.quadraticCurveTo(-0.11, 0.122, -0.1, 0.07)
    blade.quadraticCurveTo(0, 0.13, 0.085, 0.082)
    const bg = new THREE.ExtrudeGeometry(blade, { depth: 0.005, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2, curveSegments: 24 })
    mesh(bg, gold, head, [s * 0.034 - 0.0025, 0, 0], [0, -HALF, 0], [1, 1, 1]).scale.set(1, 1, 1)
    // ear housings: elongated hexes, not discs
    const ear = new THREE.Group()
    ear.position.set(s * 0.094, -0.004, -0.012)
    ear.rotation.y = s * HALF
    head.add(ear)
    const hx = (w, h) => [[0, h], [w, h * 0.45], [w, -h * 0.45], [0, -h], [-w, -h * 0.45], [-w, h * 0.45]]
    mesh(slab(hx(0.026, 0.044), 0.014, 0.003), bronze, ear)
    mesh(slab(hx(0.018, 0.033), 0.012, 0.002), gold, ear, [0, 0, 0.007])
    mesh(slab(hx(0.011, 0.023), 0.001, 0.0005, hx(0.0088, 0.0195)), glowRed, ear, [0, 0, 0.0165])
    // jaw guard running back from the chin
    mesh(patch((u, v) => H(lerp(0.75, 1.9, u) * s, lerp(lerp(-0.088, -0.056, u), lerp(-0.13, -0.098, u), v), 0.007), { flip: s < 0, nu: 18, nv: 8, t: 0.008 }), bronze, head)
  }
  // dark interior and the hologram pilot
  mesh(patch((u, v) => H(lerp(-W - 0.4, W + 0.4, u) + Math.PI, lerp(0.12, -0.12, v), -0.012), { t: 0 }), inner, head)
  mesh(patch((u, v) => H(lerp(W * 0.8, TAU - W * 0.8, u), lerp(0.125, -0.12, v), -0.01), { t: 0, nu: 40 }), inner, head)
  const holo = hologramFace()
  holo.position.set(0, -0.004, 0.012)
  head.add(holo)
  env.holo = holo

  // visor glass sits behind the slit
  env.visor = mesh(patch((u, v) => {
    const a = lerp(-W * 0.93, W * 0.93, u)
    return F(a, lerp(visT(a) + 0.004, visB(a) - 0.004, v), -0.004)
  }, { t: 0, nu: 60, nv: 6 }), visorMat, head)

  // four petals: brows retract over the crown, cheeks slide back past the ears
  for (const s of [-1, 1]) {
    const up = new THREE.Group()
    head.add(up)
    const A = (u) => lerp(0.006, W, u) * s
    mesh(patch((u, v) => {
      const a = A(u)
      const ridge = 0.004 * Math.exp(-(((v - 0.82) / 0.12) ** 2))
      return F(a, lerp(browY(a), visT(a), v), 0.004 + ridge)
    }, { flip: s < 0, nu: 30, nv: 18, t: 0.008, bevel: 0.035 }), ivory, up)
    mesh(patch((u, v) => {
      const a = lerp(0.03, 0.5, u) * s
      const y = lerp(0.036, 0.072, u)
      return F(a, lerp(y + 0.007 * (1 - u), y - 0.005 * (1 - u), v), 0.0085)
    }, { flip: s < 0, nu: 16, nv: 3, t: 0.002 }), glowRed, up)
    env.petals.push({ pivot: up, upper: true, s })

    const lo = new THREE.Group()
    head.add(lo)
    // cheek and a separate bronze mouth guard
    mesh(patch((u, v) => {
      const a = lerp(lerp(0.2, 0.3, v), W, u) * s
      return F(a, lerp(visB(a), chinY(a), v), 0.004)
    }, { flip: s < 0, nu: 26, nv: 26, t: 0.009, bevel: 0.035 }), ivory, lo)
    mesh(patch((u, v) => {
      const a = lerp(0.006, lerp(0.185, 0.285, v), u) * s
      return F(a, lerp(visB(a), chinY(a), v), 0.0015)
    }, { flip: s < 0, nu: 10, nv: 26, t: 0.008 }), gold, lo)
    for (let i = 0; i < 3; i++)
      mesh(patch((u, v) => {
        const a = lerp(0.42 + i * 0.03, 0.76 - i * 0.05, u) * s
        const y = -0.05 - i * 0.013 + 0.014 * u
        return F(a, lerp(y, y - 0.0042, v), 0.0055)
      }, { flip: s < 0, nu: 10, nv: 2, t: 0.001 }), i === 1 ? glowAmber : bronze, lo)
    env.petals.push({ pivot: lo, upper: false, s })
  }

  // ── stage 2: arms ────────────────────────────────────────────────────────
  const Arm = section([
    [0.05, 0.045, 0.045, 0.045],
    [0.0, 0.058, 0.06, 0.06],
    [-0.09, 0.052, 0.056, 0.054],
    [-0.17, 0.05, 0.053, 0.05],
    [-0.26, 0.038, 0.04, 0.04],
    [-0.3, 0.041, 0.042, 0.042],
    [-0.36, 0.047, 0.05, 0.048],
    [-0.46, 0.036, 0.04, 0.038],
    [-0.54, 0.026, 0.031, 0.03],
  ])
  for (const s of [-1, 1]) {
    const arm = new THREE.Group()
    arm.position.set(s * 0.222, 1.475, -0.004)
    arm.rotation.set(-0.06, 0, s * 0.17)
    body.add(arm)
    mesh(loft(Arm, 0.05, -0.54, -0.004, 28, 48), under, arm)
    for (const y of [-0.262, -0.282]) mesh(new THREE.TorusGeometry(0.041, 0.0045, 8, 32), bronze, arm, [0, y, 0], [HALF, 0, 0])

    // shoulder: three overlapping lames, the top one drawn out to a point
    for (let i = 0; i < 3; i++) {
      plate(arm, 2, (p) => {
        mesh(patch((u, v) => {
          const a = lerp(-0.42, Math.PI + 0.42, u)
          const d = Math.exp(-(((a - HALF) / 0.55) ** 2))
          const th = lerp(i ? 0.95 : 0.12, 1.5 + d * (i ? 0.08 : 0.16), v)
          const r = 1 - i * 0.09 + d * v * v * (0.3 - i * 0.07)
          return [
            s * (0.098 * r * Math.sin(th) * Math.sin(a) - 0.012),
            0.094 * (1 - i * 0.05) * Math.cos(th) - i * 0.036 + 0.006 + d * v * v * 0.02,
            0.1 * r * Math.sin(th) * Math.cos(a),
          ]
        }, { flip: s < 0, nu: 34, nv: 18, t: 0.01, bevel: 0.04 }), [ivory, crimson, gold][i], p)
      })
    }
    // upper arm
    plate(arm, 2, (p) => {
      mesh(panel(Arm, { s, a0: 0.1, a1: 2.7, y0: -0.095, y1: (u) => -0.215 - 0.03 * Math.sin(u * Math.PI), off: 0.013, puff: 0.004, t: 0.009 }), ivory, p)
      mesh(panel(Arm, { s, a0: -1.5, a1: 0.05, y0: -0.1, y1: -0.215, off: 0.008, t: 0.007 }), bronze, p)
    })
    // elbow cop
    plate(arm, 2, (p) => {
      mesh(slab([[0, 0.036], [0.026, 0.01], [0.02, -0.026], [0, -0.042], [-0.02, -0.026], [-0.026, 0.01]], 0.01, 0.005), gold, p, [s * 0.012, -0.275, -0.052], [0.05, s * 0.25, 0])
    })
    // gauntlet: flared shells with a trailing blade
    plate(arm, 2, (p) => {
      mesh(panel(Arm, { s, a0: 0.12, a1: 3.0, y0: (u) => -0.318 + 0.03 * Math.sin(u * Math.PI), y1: -0.525, off: 0.016, puff: 0.007, t: 0.01, nv: 22 }), ivory, p)
      mesh(panel(Arm, { s, a0: -2.95, a1: 0.05, y0: -0.325, y1: -0.52, off: 0.011, t: 0.009, nv: 20 }), crimson, p)
      mesh(panel(Arm, { s, a0: 0.03, a1: 0.09, y0: -0.34, y1: -0.505, off: 0.012, t: 0.001, nu: 2 }), glowAmber, p)
      mesh(slab([[0, 0.0], [0.03, 0.075], [0.012, -0.03], [0, -0.13]], 0.005, 0.0015), gold, p, [s * 0.052, -0.375, -0.012], [0, s > 0 ? 0.35 : Math.PI - 0.35, 0])
    })
    // hand
    plate(arm, 2, (p) => {
      mesh(new RoundedBoxGeometry(0.03, 0.074, 0.066, 3, 0.011), bronze, p, [0, -0.582, 0.004])
      mesh(slab([[-0.028, 0.03], [0.028, 0.03], [0.031, -0.02], [0, -0.036], [-0.031, -0.02]], 0.006, 0.003), ivory, p, [s * 0.017, -0.578, 0.004], [0, s * HALF, 0])
      mesh(slab(dia(0.009, 0.014), 0.001, 0.0005), glowAmber, p, [s * -0.0155, -0.584, 0.004], [0, -s * HALF, 0])
      for (let f = 0; f < 4; f++) {
        const z = 0.029 - f * 0.0168
        const L = [0.034, 0.038, 0.036, 0.029][f]
        mesh(new RoundedBoxGeometry(0.0165, L, 0.0145, 2, 0.005), champagne, p, [-s * 0.002, -0.62 - L / 2, z], [0, 0, -s * 0.12])
        mesh(new RoundedBoxGeometry(0.0145, L * 0.82, 0.0125, 2, 0.005), bronze, p, [-s * 0.012, -0.622 - L * 1.38, z], [0, 0, -s * 0.42])
      }
      mesh(new RoundedBoxGeometry(0.016, 0.042, 0.016, 2, 0.006), champagne, p, [-s * 0.012, -0.587, 0.044], [-0.5, 0, -s * 0.2])
      mesh(new RoundedBoxGeometry(0.014, 0.03, 0.014, 2, 0.006), bronze, p, [-s * 0.019, -0.619, 0.053], [-0.12, 0, -s * 0.3])
    })
  }

  // ── stages 3 and 4: pelvis + legs ───────────────────────────────────────────────
  plate(body, 3, (p) => {
    for (const s of [-1, 1]) {
      mesh(panel(T, { s, a0: 0.12, a1: 3.12, y0: (u) => 1.004 + 0.012 * u, y1: (u) => 0.972 + 0.012 * u, off: 0.016, t: 0.01, nu: 40, nv: 5 }), bronze, p)
      mesh(panel(T, { s, a0: 0.02, a1: (v) => 0.55 - 0.42 * v, y0: 0.962, y1: 0.862, off: 0.014, t: 0.01 }), ivory, p)
    }
    const z = T(0, 0.985, 0.02)[2]
    mesh(slab(dia(0.024, 0.026), 0.01, 0.003), gold, p, [0, 0.986, z])
    mesh(slab(dia(0.014, 0.016), 0.001, 0.0005, dia(0.011, 0.0125)), glowRed, p, [0, 0.986, z + 0.0095])
  })
  const Leg = section([
    [0.02, 0.068, 0.07, 0.078],
    [-0.08, 0.073, 0.077, 0.08],
    [-0.2, 0.066, 0.071, 0.07],
    [-0.33, 0.052, 0.055, 0.054],
    [-0.41, 0.046, 0.05, 0.047],
    [-0.47, 0.046, 0.046, 0.052],
    [-0.56, 0.051, 0.046, 0.067],
    [-0.68, 0.041, 0.04, 0.05],
    [-0.8, 0.032, 0.036, 0.036],
    [-0.86, 0.034, 0.04, 0.04],
  ])
  for (const s of [-1, 1]) {
    // hip tasset
    plate(body, 3, (p) => {
      mesh(panel(T, { s, a0: (v) => 0.75 + 0.25 * v, a1: (v) => 2.2 - 0.2 * v, y0: 0.972, y1: (u) => 0.875 - 0.045 * Math.sin(u * Math.PI), off: (0.026), puff: 0.01, t: 0.011 }), ivory, p)
      mesh(panel(T, { s, a0: 2.25, a1: 3.1, y0: 0.972, y1: (u) => 0.86 + 0.02 * u, off: 0.018, puff: 0.008, t: 0.01 }), champagne, p)
    })
    const leg = new THREE.Group()
    leg.position.set(s * 0.082, 0.915, 0)
    leg.rotation.set(0, s * 0.14, s * 0.05)
    body.add(leg)
    mesh(loft(Leg, 0.02, -0.86, -0.004, 30, 64), under, leg)

    plate(leg, 3, (p) => {
      mesh(panel(Leg, { s, a0: -0.72, a1: 0.98, y0: (u) => -0.05 - 0.035 * (1 - u), y1: (u) => -0.325 - 0.03 * Math.sin(u * Math.PI), off: 0.015, puff: 0.007, t: 0.011, nv: 26 }), ivory, p)
      mesh(panel(Leg, { s, a0: 0.1, a1: 0.14, y0: -0.12, y1: -0.3, off: 0.0225, t: 0.001, nu: 2 }), glowRed, p)
    })
    plate(leg, 3, (p) => {
      mesh(panel(Leg, { s, a0: 1.06, a1: 2.3, y0: -0.04, y1: -0.29, off: 0.013, puff: 0.005, t: 0.01, nv: 22 }), gold, p)
      mesh(panel(Leg, { s, a0: 2.38, a1: 3.9, y0: -0.06, y1: -0.31, off: 0.011, t: 0.009, nv: 22 }), champagne, p)
    })
    // knee
    plate(leg, 3, (p) => {
      mesh(slab([[0, 0.056], [0.03, 0.022], [0.034, -0.012], [0, -0.056], [-0.034, -0.012], [-0.03, 0.022]], 0.012, 0.007), ivory, p, [0, -0.408, 0.058], [-0.06, 0, 0])
      mesh(slab([[0, 0.03], [0.015, 0.006], [0, -0.028], [-0.015, 0.006]], 0.001, 0.0008, [[0, 0.025], [0.012, 0.006], [0, -0.0235], [-0.012, 0.006]]), glowAmber, p, [0, -0.406, 0.0715], [-0.06, 0, 0])
      mesh(panel(Leg, { s, a0: 0.8, a1: 2.0, y0: -0.375, y1: -0.44, off: 0.012, t: 0.008, nv: 6 }), bronze, p)
    })
    // greave with a raised shin keel
    plate(leg, 4, (p) => {
      mesh(patch((u, v) => {
        const a = lerp(-1.18, 1.18, u) * s
        const y = lerp(-0.462 + 0.03 * (1 - Math.abs(u * 2 - 1)) * -1, -0.79, v)
        const [x, yy, z] = Leg(a, y, 0.016)
        return [x, yy, z + 0.016 * Math.exp(-((a / 0.26) ** 2)) * Math.sin(Math.PI * clamp(v * 1.1))]
      }, { flip: s < 0, nu: 34, nv: 28, t: 0.011 }), ivory, p)
    })
    plate(leg, 4, (p) => {
      mesh(panel(Leg, { s, a0: 1.26, a1: 5.02, y0: -0.475, y1: -0.735, off: 0.012, puff: 0.005, t: 0.01, nu: 34, nv: 22 }), crimson, p)
      mesh(panel(Leg, { s, a0: 1.6, a1: 4.68, y0: -0.75, y1: -0.8, off: 0.01, t: 0.007, nv: 6 }), bronze, p)
    })
    // boot, lofted heel to toe
    plate(leg, 4, (p) => {
      const boot = (grow) => (u, v) => {
        const z = lerp(-0.068, 0.158, v)
        const w = lerp(0.036, 0.05, Math.sin(Math.min(1, v * 1.25) * HALF)) * Math.sqrt(clamp(1.04 - Math.max(0, v - 0.7) ** 2 * 9)) + grow
        const h = (v < 0.45 ? lerp(0.085, 0.092, v / 0.45) : lerp(0.092, 0.03, ((v - 0.45) / 0.55) ** 0.8)) + grow
        const a = lerp(-HALF, HALF, u)
        return [w * Math.sign(a) * Math.abs(Math.sin(a)) ** 0.75, -0.902 + h * Math.cos(a) ** 0.6, z]
      }
      mesh(patch(boot(0), { nu: 26, nv: 30, t: 0.006, bevel: 0.03, flip: true }), ivory, p)
      mesh(patch((u, v) => boot(0.004)(u, lerp(0.68, 1, v)), { nu: 26, nv: 14, t: 0.007, flip: true }), crimson, p)
      const sole = new THREE.Shape()
      sole.moveTo(-0.038, 0.07)
      sole.lineTo(-0.053, -0.08)
      sole.quadraticCurveTo(-0.045, -0.162, 0, -0.168)
      sole.quadraticCurveTo(0.045, -0.162, 0.053, -0.08)
      sole.lineTo(0.038, 0.07)
      const sg = new THREE.ExtrudeGeometry(sole, { depth: 0.012, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.002, bevelSegments: 2 })
      mesh(sg, bronze, p, [0, -0.914, 0], [-HALF, 0, 0])
    })
  }

  // ── scattered poses: a loose shell around the body, clear of the camera ──
  root.updateMatrixWorld(true)
  const rnd = mulberry(12)
  const wp = new THREE.Vector3()
  const q = new THREE.Quaternion()
  for (const part of env.parts) {
    part.pivot.getWorldPosition(wp)
    const side = Math.abs(wp.x) > 0.02 ? Math.sign(wp.x) : rnd() > 0.5 ? 1 : -1
    const d = new THREE.Vector3(side * (0.22 + rnd() * 0.42), (rnd() - 0.4) * 0.42, (rnd() - 0.62) * 0.75)
    part.pivot.parent.getWorldQuaternion(q)
    part.scatter = d.applyQuaternion(q.invert())
    part.spin = new THREE.Euler((rnd() - 0.5) * 3, (rnd() - 0.5) * 3, (rnd() - 0.5) * 3)
    part.phase = rnd() * TAU
    part.delay = rnd()
  }

  return { root, ...env }
}

function mulberry(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
