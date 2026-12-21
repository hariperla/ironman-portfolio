import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { buildArmor, PALETTE } from './armor.js'

/*
 * The stage. One fixed WebGL canvas behind the whole page; the page tells it
 * which chapter we're in (0 intro · 1 experience · 2 projects · 3 contact,
 * fractional while scrolling between them) and it choreographs camera,
 * plates, faceplate and core from that single number.
 */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (t) => t * t * (3 - 2 * t)
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const lerp = (a, b, t) => a + (b - a) * t
const range = (v, a, b) => clamp((v - a) / (b - a))

// when each armor stage starts, as a fraction of the experience chapter:
// core during the 2026 block, then one layer per role
const STAGE_AT = [0, 0.31, 0.485, 0.66, 0.835]

// camera keyframes by chapter; shift moves the subject horizontally on wide screens
const KEYS = [
  { c: 0.0, pos: [-0.26, 1.8, 0.98], tgt: [0, 1.755, 0], shift: 0.21, fov: 27 },
  { c: 0.5, pos: [0.3, 1.72, 1.5], tgt: [0, 1.55, 0], shift: 0.21, fov: 32 },
  { c: 1.0, pos: [0.9, 1.25, 3.3], tgt: [0, 1.02, 0], shift: 0.21, fov: 36 },
  { c: 1.12, pos: [0.5, 1.45, 1.9], tgt: [0, 1.36, 0], shift: 0.23, fov: 34 },
  { c: 1.28, pos: [-0.35, 1.4, 1.9], tgt: [0, 1.34, 0], shift: 0.23, fov: 34 },
  { c: 1.42, pos: [-0.7, 1.4, 2.4], tgt: [0, 1.24, 0], shift: 0.21, fov: 36 },
  { c: 1.58, pos: [-1.1, 1.35, 2.5], tgt: [0, 1.18, 0], shift: 0.21, fov: 36 },
  { c: 1.76, pos: [0.9, 0.95, 2.5], tgt: [0, 0.92, 0], shift: 0.21, fov: 36 },
  { c: 1.95, pos: [0.5, 1.0, 3.1], tgt: [0, 0.98, 0], shift: 0.21, fov: 36 },
  { c: 2.18, pos: [0.3, 1.5, 0.95], tgt: [0, 1.42, 0.05], shift: 0, fov: 30 },
  { c: 2.85, pos: [-0.5, 1.36, 1.3], tgt: [0, 1.42, 0.05], shift: 0, fov: 30 },
  { c: 3.0, pos: [0.45, 1.35, 2.2], tgt: [0, 1.28, 0], shift: -0.24, fov: 36 },
]

function sampleKeys(c) {
  let i = 0
  while (i < KEYS.length - 2 && c > KEYS[i + 1].c) i++
  const a = KEYS[i]
  const b = KEYS[i + 1]
  const t = ease(range(c, a.c, b.c))
  return {
    pos: a.pos.map((v, k) => lerp(v, b.pos[k], t)),
    tgt: a.tgt.map((v, k) => lerp(v, b.tgt[k], t)),
    shift: lerp(a.shift, b.shift, t),
    fov: lerp(a.fov, b.fov, t),
  }
}

// bright warm studio: white softboxes for shine, dark flags so edges stay crisp
function studio() {
  const s = new THREE.Scene()
  s.background = new THREE.Color('#a88a5c')
  const box = (color, power, w, h, pos) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
    m.position.set(...pos)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  box('#fff4df', 5, 2.4, 5, [4, 3, 4])
  box('#fff0d2', 2.6, 1, 6, [-4.5, 1, 3.5])
  box('#ffffff', 3.6, 5, 1.6, [0, 6, 1])
  box('#ffb45a', 4, 1.4, 6, [-5, 1.5, -3])
  box('#ff9a4a', 3, 1.2, 6, [5, 0.5, -3])
  box('#2a120a', 1, 1.6, 7, [-2.2, 0, 5])
  box('#2a120a', 1, 1.2, 7, [6, 0, 0.6])
  box('#3a1c10', 1, 9, 4, [0, -4, 1])
  return s
}

// cream-to-gold backdrop
function backdrop() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  const base = g.createLinearGradient(0, 0, 0, 512)
  base.addColorStop(0, '#f3e6c9')
  base.addColorStop(0.6, '#ecd6a8')
  base.addColorStop(1, '#dfbd7c')
  g.fillStyle = base
  g.fillRect(0, 0, 512, 512)
  const glow = g.createRadialGradient(330, 200, 10, 330, 200, 330)
  glow.addColorStop(0, 'rgba(255,248,230,0.95)')
  glow.addColorStop(1, 'rgba(255,248,230,0)')
  g.fillStyle = glow
  g.fillRect(0, 0, 512, 512)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function createStage(canvas, opts = {}) {
  const reduce = !!opts.reduce
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1
  renderer.outputColorSpace = THREE.SRGBColorSpace
  const mobile = Math.min(window.innerWidth, window.innerHeight) < 700
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75))

  const scene = new THREE.Scene()
  scene.background = backdrop()

  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(studio(), 0.015).texture
  scene.environmentIntensity = 0.62

  const camera = new THREE.PerspectiveCamera(32, 1, 0.02, 60)

  // ── lights ──────────────────────────────────────────────────────────────
  const key = new THREE.DirectionalLight('#fff1d8', 1.7)
  key.position.set(1.6, 4, 2.6)
  key.target.position.set(0, 1, 0)
  scene.add(key.target)
  if (!mobile) {
    renderer.shadowMap.enabled = true
    key.castShadow = true
    key.shadow.mapSize.set(2048, 2048)
    Object.assign(key.shadow.camera, { left: -1.3, right: 1.3, top: 1.4, bottom: -1.4, near: 1, far: 9 })
    key.shadow.bias = -0.0004
    key.shadow.normalBias = 0.004
  }
  scene.add(key)
  const rimL = new THREE.DirectionalLight(PALETTE.amber, 1.2)
  rimL.position.set(-3, 2.5, -3)
  scene.add(rimL)
  const rimR = new THREE.DirectionalLight(PALETTE.red, 0.8)
  rimR.position.set(3, 1, -2.5)
  scene.add(rimR)
  const fill = new THREE.HemisphereLight('#fff3da', '#a9793a', 0.5)
  scene.add(fill)
  const coreLight = new THREE.PointLight(PALETTE.amber, 0, 2.5, 2)
  coreLight.position.set(0, 1.41, 0.45)
  scene.add(coreLight)
  const faceLight = new THREE.PointLight(PALETTE.amber, 0, 0.6, 2)
  faceLight.position.set(0, 1.78, 0.25)
  scene.add(faceLight)

  // ── armour ──────────────────────────────────────────────────────────────
  const armor = buildArmor()
  const rig = new THREE.Group()
  rig.add(armor.root)
  scene.add(rig)

  // ── floor: concentric holo rings ────────────────────────────────────────
  const floorMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uPower: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `
      varying vec2 vUv; uniform float uTime; uniform float uPower;
      void main(){
        vec2 p = (vUv-.5)*2.; float r = length(p);
        float ring = smoothstep(.035,.0, abs(fract(r*9.-uTime*.15)-.5)*.5 );
        float spokes = smoothstep(.985,1., cos(atan(p.y,p.x)*12.)) * step(.25,r);
        float scan = smoothstep(.04,.0, abs(r - fract(uTime*.18)*1.2));
        float fade = smoothstep(1.,.05,r);
        vec3 red = vec3(.5,.05,.04); vec3 gold = vec3(.62,.36,.06);
        float a = ring*.5 + spokes*.22 + scan*.6*uPower;
        gl_FragColor = vec4(mix(red, gold, smoothstep(.1,.8,r)), clamp(a,0.,1.)*fade);
      }`,
  })
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0.001
  scene.add(floor)
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(6, 64),
    new THREE.ShadowMaterial({ color: '#4a2408', opacity: 0.32 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  // soft contact shadow, also there when real shadows are off
  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 vUv; void main(){ float d = length(vUv-.5)*2.; gl_FragColor = vec4(.2,.08,.02, pow(smoothstep(1.,0.,d),2.)*.5); }`,
    }),
  )
  contact.rotation.x = -Math.PI / 2
  contact.position.y = 0.002
  scene.add(contact)

  // ── holo rings around the body ──────────────────────────────────────────
  const ringMat = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
  const rings = [0.35, 1.05, 1.5].map((y, i) => {
    const g = new THREE.Group()
    const m = new THREE.Mesh(new THREE.RingGeometry(0.42 + i * 0.05, 0.425 + i * 0.05, 128, 1, 0, Math.PI * (1.2 + i * 0.25)), ringMat(i % 2 ? '#8a5a0c' : '#a11d1d'))
    const ticks = new THREE.Mesh(new THREE.RingGeometry(0.45 + i * 0.05, 0.47 + i * 0.05, 90, 1), ringMat('#8a5a0c'))
    ticks.material.wireframe = true
    g.add(m, ticks)
    g.rotation.x = -Math.PI / 2
    g.position.y = y
    scene.add(g)
    return { g, m, ticks }
  })

  // ── particles ───────────────────────────────────────────────────────────
  const N = mobile ? 700 : 1600
  const pGeo = new THREE.BufferGeometry()
  const pos = new Float32Array(N * 3)
  const seed = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2
    const r = 0.4 + Math.pow(Math.random(), 0.6) * 4
    pos[i * 3] = Math.cos(a) * r
    pos[i * 3 + 1] = Math.random() * 3.2
    pos[i * 3 + 2] = Math.sin(a) * r
    seed[i] = Math.random()
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  pGeo.setAttribute('seed', new THREE.BufferAttribute(seed, 1))
  const pMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uPix: { value: renderer.getPixelRatio() }, uBoost: { value: 0 } },
    vertexShader: `
      attribute float seed; uniform float uTime; uniform float uPix; varying float vS;
      void main(){
        vec3 p = position; p.y = mod(p.y + uTime*(.04+seed*.08), 3.2);
        p.x += sin(uTime*.3+seed*20.)*.05;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = (1.2+seed*2.4)*uPix*(2.2/-mv.z); vS = seed;
      }`,
    fragmentShader: `
      varying float vS; uniform float uBoost;
      void main(){ float d = length(gl_PointCoord-.5); float a = smoothstep(.5,.0,d);
        vec3 c = mix(vec3(.5,.06,.04), vec3(.66,.38,.06), step(.35,vS));
        gl_FragColor = vec4(c, a*(.45+uBoost*.3)); }`,
  })
  scene.add(new THREE.Points(pGeo, pMat))

  // light shaft behind the figure
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 1.2, 4.5, 48, 1, true),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uO: { value: 0.0 } },
      vertexShader: `varying vec2 vUv; varying vec3 vN; void main(){ vUv=uv; vN = normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);} `,
      fragmentShader: `varying vec2 vUv; varying vec3 vN; uniform float uO; void main(){ float f = pow(1.-abs(vN.z),2.); float a = smoothstep(0.,.9,vUv.y)*smoothstep(1.,.6,vUv.y); gl_FragColor = vec4(vec3(1.,.93,.74), f*a*uO*.5);} `,
    }),
  )
  shaft.position.set(0, 2.2, -0.6)
  scene.add(shaft)

  // ── post ────────────────────────────────────────────────────────────────
  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.2, 0.35, 1.5)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())

  // ── state ───────────────────────────────────────────────────────────────
  const state = {
    chapter: 0,
    target: 0,
    boot: reduce ? 10 : 0, // seconds since boot started
    booting: false,
    mx: 0,
    my: 0,
    smx: 0,
    smy: 0,
    w: 1,
    h: 1,
    stats: { plates: 0, total: armor.parts.length, core: 0 },
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth
    const h = canvas.clientHeight || window.innerHeight
    state.w = w
    state.h = h
    renderer.setSize(w, h, false)
    composer.setSize(w, h)
    bloom.resolution.set(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  resize()

  const tmpV = new THREE.Vector3()
  const tmpQ = new THREE.Quaternion()
  const tmpE = new THREE.Euler()
  let last = performance.now()
  let time = 0
  let raf = 0
  let running = true

  function update(dt) {
    if (!reduce) time += dt // reduced motion: poses follow scroll, nothing drifts
    if (state.booting) state.boot = (performance.now() - state.bootStart) / 1000
    state.chapter += (state.target - state.chapter) * (reduce ? 1 : 1 - Math.exp(-dt * 5))
    const c = state.chapter
    state.smx += (state.mx - state.smx) * (1 - Math.exp(-dt * 3))
    state.smy += (state.my - state.smy) * (1 - Math.exp(-dt * 3))

    // camera
    const k = sampleKeys(c)
    const wide = state.w / state.h > 1.15
    const sway = reduce ? 0 : 1
    camera.position.set(k.pos[0] + state.smx * 0.06 * sway, k.pos[1] - state.smy * 0.04 * sway, k.pos[2])
    camera.lookAt(k.tgt[0], k.tgt[1], k.tgt[2])
    const fovBoost = wide ? 0 : 12 + (c < 0.6 ? 10 : 0)
    if (Math.abs(camera.fov - (k.fov + fovBoost)) > 0.01) {
      camera.fov = k.fov + fovBoost
      camera.updateProjectionMatrix()
    }
    const shift = wide ? k.shift : 0
    camera.setViewOffset(state.w, state.h, -shift * state.w, wide ? 0 : state.h * 0.1, state.w, state.h)

    // whole-rig idle: slow turn toward pointer, breathing
    rig.rotation.y = lerp(rig.rotation.y, state.smx * 0.25 + (c > 2.9 ? Math.sin(time * 0.3) * 0.25 : 0), 0.08)
    armor.root.position.y = Math.sin(time * 1.4) * 0.003

    // boot timeline (seconds): 0-1.2 visor wakes · 1.6-3.0 faceplate opens
    const b = state.boot
    const visorOn = smooth(range(b, 0.2, 1.1))
    const flick = b < 1.2 ? (Math.sin(b * 60) > 0 ? 1 : 0.3) : 1
    const openTime = ease(range(b, 1.7, 3.1))
    const closeScroll = ease(range(c, 0.45, 0.95))
    const open = openTime * (1 - closeScroll)
    for (const p of armor.petals) {
      if (p.upper) {
        // brows lift clear, then slide back over the crown
        const lift = smooth(range(open, 0, 0.35))
        const slide = smooth(range(open, 0.2, 1))
        p.pivot.rotation.set(-1.2 * slide, 0, 0)
        p.pivot.position.set(p.s * 0.004 * lift, 0.014 * lift + 0.004 * slide, 0.01 * lift * (1 - slide))
        p.pivot.scale.setScalar(1 + 0.07 * slide)
      } else {
        // cheeks part at the keel and slide back past the ears
        const swing = smooth(range(open, 0.12, 1))
        p.pivot.rotation.set(0, p.s * 1.3 * swing, 0)
        p.pivot.scale.set(1 + 0.08 * swing, 1, 1 + 0.03 * swing)
      }
    }
    const vm = armor.materials.visorMat
    const visorLevel = visorOn * flick * (0.25 + 0.75 * (1 - open))
    vm.color.set('#ff3d0a').multiplyScalar(0.12 + 0.9 * visorLevel)
    armor.holo.material.uniforms.uTime.value = time
    armor.holo.material.uniforms.uO.value = smooth(range(open, 0.15, 0.9))
    armor.holo.visible = open > 0.02
    armor.holo.rotation.y = state.smx * 0.18
    faceLight.intensity = open * 0.03
    armor.visor.visible = open < 0.1

    // plates — scattered until their stage is reached in the experience chapter
    const exp = clamp(c - 1) // 0..1 through experience
    let locked = 0
    const lockFlash = [0, 0, 0, 0, 0]
    for (const part of armor.parts) {
      const stageStart = STAGE_AT[part.stage]
      let a = range(exp, stageStart + part.delay * 0.04, stageStart + (part.stage ? 0.1 : 0.045) + part.delay * 0.04)
      if (c >= 1.98) a = 1
      a = ease(a)
      if (a > 0.995) locked++
      const flight = 1 - a
      const bob = Math.sin(time * 0.8 + part.phase) * 0.03 * flight
      // in intro the plates wait off-stage so the helmet reads alone
      const far = 1 + 0.5 * (1 - smooth(range(c, 0.3, 1.0)))
      tmpV.copy(part.scatter).multiplyScalar(flight * far)
      tmpV.y += bob
      part.pivot.position.copy(part.home).add(tmpV)
      const spin = flight * (1 + Math.sin(time * 0.3 + part.phase) * 0.15)
      tmpE.set(part.spin.x * spin, part.spin.y * spin + time * 0.2 * flight, part.spin.z * spin)
      tmpQ.setFromEuler(tmpE)
      part.pivot.quaternion.copy(part.homeQ).multiply(tmpQ)
      const appear = smooth(range(c, 0.4, 0.8))
      part.pivot.scale.setScalar(Math.max(0.001, flight < 0.01 ? 1 : appear))
      part.pivot.visible = appear > 0.002 || flight < 0.01
      if (a > 0.9 && a < 1) lockFlash[part.stage] = Math.max(lockFlash[part.stage], 1 - Math.abs(a - 0.95) * 20)
    }
    state.stats.plates = locked

    const flash = Math.max(...lockFlash) * 0.6 // seams flare as any layer locks in

    // core: dim → ignites once seated → overdrive in projects → steady in contact
    const ignite = smooth(range(exp, 0.06, 0.1)) + (c >= 1.98 ? 1 : 0)
    const overdrive = smooth(range(c, 1.95, 2.3)) * (1 - smooth(range(c, 2.8, 3.0)))
    const coreLvl = clamp(ignite) * (1 + overdrive * 0.4)
    const pulse = 1 + Math.sin(time * 3.2) * 0.12 * coreLvl
    state.stats.core = Math.round(clamp(ignite) * 100 + overdrive * 40)
    armor.materials.coreMat.color.set('#ffb52e').multiplyScalar(0.25 + 0.85 * coreLvl * pulse)
    armor.materials.glowAmber.color.copy(PALETTE.amber).multiplyScalar(0.35 + 0.65 * clamp(ignite * 0.8 + 0.25 + flash))
    armor.materials.glowRed.color.copy(PALETTE.red).multiplyScalar(0.45 + 0.5 * clamp(ignite * 0.8 + 0.3 + flash))
    armor.materials.under.emissiveIntensity = 0.08 + 0.18 * coreLvl
    coreLight.intensity = coreLvl * 0.05 * pulse
    if (armor.core) {
      armor.core.crystal.rotation.y = time * 1.1
      armor.core.halo.material.uniforms.uO.value = coreLvl * 0.6 * pulse
      armor.core.cage.rotation.y = Math.sin(time * 0.9) * 0.5 * coreLvl
    }

    // rings + floor + particles
    const ringO = smooth(range(c, 0.75, 1.1)) * (1 - smooth(range(c, 1.95, 2.2))) + smooth(range(c, 2.85, 3)) * 0.6
    rings.forEach((r, i) => {
      r.g.rotation.z = time * (0.15 + i * 0.08) * (i % 2 ? -1 : 1)
      r.m.material.opacity = ringO * 0.8
      r.ticks.material.opacity = ringO * 0.18
    })
    floorMat.uniforms.uTime.value = time
    floorMat.uniforms.uPower.value = 0.3 + clamp(ignite) * 0.7
    pMat.uniforms.uTime.value = time
    pMat.uniforms.uBoost.value = overdrive
    shaft.material.uniforms.uO.value = smooth(range(c, 0.6, 1.0))
    bloom.strength = 0.2 + overdrive * 0.08
  }

  // step quality down on machines that can't hold ~27 fps
  // (30 is left alone: phones cap there in low power mode)
  let quality = 0
  let tuneStart = 0
  let tuneFrames = 0
  function tune(now) {
    if (quality >= 3) return
    if (!tuneStart || now - tuneStart > 4000) {
      tuneStart = now
      tuneFrames = 0
      return
    }
    tuneFrames++
    if (now - tuneStart < 1500) return
    const fps = (tuneFrames * 1000) / (now - tuneStart)
    tuneStart = 0
    if (fps >= 27) return
    quality++
    if (quality === 2) key.castShadow = false
    const ratio = Math.min(renderer.getPixelRatio(), [0, 1.25, 1, mobile ? 1 : 0.75][quality])
    renderer.setPixelRatio(ratio)
    composer.setPixelRatio(ratio)
    pMat.uniforms.uPix.value = ratio
  }

  function frame(now) {
    if (!running) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    update(dt)
    composer.render()
    tune(now)
    raf = requestAnimationFrame(frame)
  }

  const onResize = () => resize()
  window.addEventListener('resize', onResize)
  const onMove = (e) => {
    state.mx = (e.clientX / window.innerWidth) * 2 - 1
    state.my = (e.clientY / window.innerHeight) * 2 - 1
  }
  window.addEventListener('pointermove', onMove)

  if (opts.manual) {
    // test hook: render a specific moment without the loop
    window.__nacre = {
      render(chapter, boot = 10, t = 2) {
        state.target = state.chapter = chapter
        state.boot = boot
        time = t
        update(0)
        composer.render()
      },
    }
  } else {
    raf = requestAnimationFrame((n) => {
      last = n
      frame(n)
    })
  }

  return {
    state,
    setChapter(c) {
      state.target = c
    },
    startBoot() {
      state.bootStart = performance.now()
      state.booting = !reduce && !opts.manual
    },
    destroy() {
      running = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
      renderer.dispose()
    },
  }
}
