import * as THREE from 'three';
import { OrbitControls } from
'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js';

const $ = id => document.getElementById(id);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0e22);
scene.fog = new THREE.FogExp2(0x0b0e22, 0.02);

const camera = new THREE.PerspectiveCamera(46, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 2.2, 10.8);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
$('scene').appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enablePan = false;
controls.enableRotate = true;
controls.rotateSpeed = 0.65;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.4;
controls.minDistance = 5.8;
controls.maxDistance = 17;
controls.minPolarAngle = 0.35;
controls.maxPolarAngle = Math.PI / 2.04;
controls.target.set(0, 0.8, 0);

controls.addEventListener('start', () => {
    controls.autoRotate = false;
});

// =============================================
// GLOW & SNOW TEXTURES
// =============================================

function createGlowTexture(innerColor, midColor, outerColor = 'rgba(0,0,0,0)') {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.35, midColor);
    g.addColorStop(1, outerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
}

const snowTex = createGlowTexture('rgba(255,255,255,0.95)', 'rgba(220,235,255,0.45)');
const warmGlowTex = createGlowTexture('rgba(255,244,210,1)', 'rgba(255,180,95,0.45)');
const blueGlowTex = createGlowTexture('rgba(200,225,255,1)', 'rgba(90,130,255,0.4)');
const purpleGlowTex = createGlowTexture('rgba(245,210,255,1)', 'rgba(180,85,255,0.4)');

// =============================================
// GRADIENT SKY DOME
// =============================================

const skyUniforms = {
    uTopColor: { value: new THREE.Color(0x06081a) },
    uHorizonColor: { value: new THREE.Color(0x211936) }
};

scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(95, 40, 24),
    new THREE.ShaderMaterial({
        uniforms: skyUniforms,
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: `
            varying vec3 vWorldPos;
            void main() {
                vec4 wp = modelMatrix * vec4(position, 1.0);
                vWorldPos = wp.xyz;
                gl_Position = projectionMatrix * viewMatrix * wp;
            }
        `,
        fragmentShader: `
            uniform vec3 uTopColor;
            uniform vec3 uHorizonColor;
            varying vec3 vWorldPos;
            void main() {
                float h = normalize(vWorldPos).y;
                float t = clamp(pow(max(h + 0.14, 0.0), 0.72), 0.0, 1.0);
                gl_FragColor = vec4(mix(uHorizonColor, uTopColor, t), 1.0);
            }
        `
    })
));

// =============================================
// LIGHTS
// =============================================

scene.add(new THREE.AmbientLight(0xb5c6f0, 0.65));

const keyLight = new THREE.DirectionalLight(0xffe7d2, 1.8);
keyLight.position.set(-6, 12, 8);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xd9a7ff, 0.85);
rimLight.position.set(8, 6, -10);
scene.add(rimLight);

const warmPoint = new THREE.PointLight(0xffcb8c, 28, 28);
warmPoint.position.set(0, 3.2, 4);
scene.add(warmPoint);

// =============================================
// WORLD GROUPS
// =============================================

const world = new THREE.Group();
scene.add(world);

const crystalGroup = new THREE.Group();
const treeGroup = new THREE.Group();
const forestGroup = new THREE.Group();
const villageGroup = new THREE.Group();
const lakeGroup = new THREE.Group();
const skyGroup = new THREE.Group();
const wishGroup = new THREE.Group();
const coupleGroup = new THREE.Group();

world.add(crystalGroup, treeGroup, forestGroup, villageGroup, lakeGroup, skyGroup, wishGroup, coupleGroup);

// =============================================
// MATERIALS (SAGE-EMERALD, CHAMPAGNE GOLD, VELVET ROSE)
// =============================================

const snowMat = new THREE.MeshStandardMaterial({ color: 0xeaf0f6, roughness: 0.9 });
const sageMat1 = new THREE.MeshStandardMaterial({ color: 0x3b6e61, roughness: 0.72, metalness: 0.08 });
const sageMat2 = new THREE.MeshStandardMaterial({ color: 0x4b8272, roughness: 0.68, metalness: 0.08 });
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3126, roughness: 0.9 });
const champagneMat = new THREE.MeshStandardMaterial({
    color: 0xf4dfb6,
    emissive: 0xc99c52,
    emissiveIntensity: 0.75,
    metalness: 0.82,
    roughness: 0.2
});
const velvetRoseMat = new THREE.MeshStandardMaterial({
    color: 0xb83c5e,
    emissive: 0x4d1022,
    emissiveIntensity: 0.3,
    metalness: 0.45,
    roughness: 0.35
});

function makeMesh(geo, mat, group, x, y, z) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    group.add(m);
    return m;
}

// Rolling snowy terrain
const groundGeo = new THREE.CircleGeometry(46, 96);
groundGeo.rotateX(-Math.PI / 2);
const gPos = groundGeo.attributes.position;
for (let i = 0; i < gPos.count; i++) {
    const x = gPos.getX(i), z = gPos.getZ(i);
    const dist = Math.hypot(x, z);
    gPos.setY(i, -0.18 + Math.sin(x * 0.2) * Math.cos(z * 0.2) * 0.28 + (dist > 7.5 ? (dist - 7.5) * 0.07 : 0));
}
groundGeo.computeVertexNormals();
world.add(new THREE.Mesh(groundGeo, snowMat));

// Starfield
const starCount = 1500;
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 0.88);
    const r = 42 + Math.random() * 18;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 2;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
skyGroup.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
    map: snowTex, color: 0xf6f8ff, size: 0.4, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending
})));

// Moon
const moon = makeMesh(new THREE.SphereGeometry(1.3, 40, 40), new THREE.MeshBasicMaterial({ color: 0xfff3d8 }), skyGroup, 6.8, 7.6, -18);
const moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: warmGlowTex, color: 0xfff0d4, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false
}));
moonHalo.position.copy(moon.position);
moonHalo.scale.set(9.5, 9.5, 1);
skyGroup.add(moonHalo);

// Aurora ribbons
const auroraMaterials = [
    new THREE.MeshBasicMaterial({ color: 0x39e5c2, transparent: true, opacity: 0.15, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
    new THREE.MeshBasicMaterial({ color: 0xa64dff, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
    new THREE.MeshBasicMaterial({ color: 0x4b8dff, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
];
const auroraObjects = [];
for (let j = 0; j < 3; j++) {
    const positions = [], indices = [], cols = 90;
    for (let i = 0; i <= cols; i++) {
        const u = i / cols;
        const x = -26 + u * 52;
        const z = -16 - j * 1.5 + Math.sin(u * Math.PI * 2 + j) * 3.0;
        const y = 5.4 + Math.sin(i * 0.1 + j) * 1.0;
        positions.push(x, y, z, x, y + 5.6 + Math.sin(i * 0.18 + j) * 1.3, z);
    }
    for (let i = 0; i < cols; i++) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const a = new THREE.Mesh(geo, auroraMaterials[j]);
    auroraObjects.push(a);
    skyGroup.add(a);
}

// =============================================
// SCULPTED VIDEO-STYLE PINE TREE BUILDER
// (Individual drooping curved boughs radiating from trunk)
// =============================================

function buildSculptedTree(targetGroup, {
    tiers = 8,
    height = 4.6,
    baseRadius = 1.9,
    branchesPerTier = 9,
    snowDust = true
} = {}) {
    // Trunk
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.24, height * 0.92, 14),
        trunkMat
    );
    trunk.position.y = height * 0.42;
    targetGroup.add(trunk);

    for (let t = 0; t < tiers; t++) {
        const p = t / (tiers - 1);
        const y = 0.65 + p * (height - 0.9);
        const boughLen = baseRadius * (1 - p * 0.78);
        const count = Math.max(5, Math.round(branchesPerTier - p * 3));
        const mat = t % 2 === 0 ? sageMat1 : sageMat2;

        for (let b = 0; b < count; b++) {
            const angle = (b / count) * Math.PI * 2 + t * 0.45;
            const boughGroup = new THREE.Group();
            boughGroup.position.set(0, y, 0);
            boughGroup.rotation.y = angle;

            // Curved drooping tapered bough
            const curve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(boughLen * 0.48, -0.06, 0),
                new THREE.Vector3(boughLen * 0.88, -0.26, 0),
                new THREE.Vector3(boughLen, -0.34, 0)
            ]);
            const boughGeo = new THREE.TubeGeometry(curve, 10, 0.14 * (1 - p * 0.45), 8, false);
            const bough = new THREE.Mesh(boughGeo, mat);
            bough.scale.set(1, 0.75, 1.35);
            boughGroup.add(bough);

            // Soft snow dusting along top of bough
            if (snowDust && t < tiers - 1) {
                const cap = new THREE.Mesh(
                    new THREE.SphereGeometry(0.14 * (1 - p * 0.45), 10, 8),
                    snowMat
                );
                cap.position.set(boughLen * 0.68, -0.05, 0);
                cap.scale.set(2.1, 0.45, 1.15);
                boughGroup.add(cap);
            }

            targetGroup.add(boughGroup);
        }
    }
}

// Surrounding forest using the same sculpted bough style
for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2;
    const radius = 9.0 + Math.random() * 6.0;
    const fg = new THREE.Group();
    fg.position.set(Math.cos(angle) * radius, -0.1, Math.sin(angle) * radius - 2.0);
    const sc = 0.65 + Math.random() * 0.55;
    fg.scale.setScalar(sc);
    buildSculptedTree(fg, { tiers: 6, height: 3.8, baseRadius: 1.5, branchesPerTier: 7, snowDust: true });
    forestGroup.add(fg);
}

// =============================================
// CENTERPIECE LUXURY CHRISTMAS TREE (STAGE 2 & 6)
// =============================================

buildSculptedTree(treeGroup, {
    tiers: 9,
    height: 4.9,
    baseRadius: 2.05,
    branchesPerTier: 10,
    snowDust: true
});

// Delicate champagne-gold light ribbon spiraling around the tree
const ribbonPts = [];
for (let i = 0; i <= 520; i++) {
    const t = i / 520;
    const angle = t * Math.PI * 2 * 6.5;
    const radius = 0.18 + t * 1.9;
    ribbonPts.push(new THREE.Vector3(Math.cos(angle) * radius, 4.45 - t * 3.8, Math.sin(angle) * radius));
}
treeGroup.add(new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribbonPts), 520, 0.02, 8, false),
    champagneMat
));

// Clickable velvet-rose & champagne baubles
const ornaments = [];
for (let i = 0; i < 20; i++) {
    const t = i / 20;
    const angle = i * 2.38;
    const radius = 1.72 - t * 1.18;
    const y = 0.68 + t * 3.35;
    const og = new THREE.Group();
    og.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.115, 22, 22),
        i % 2 === 0 ? velvetRoseMat : champagneMat
    );
    og.add(ball);
    og.userData.index = i;
    treeGroup.add(og);
    ornaments.push(og);
}

// Tall faceted champagne-diamond star topper (like the video)
const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.MeshStandardMaterial({
        color: 0xfff3d8,
        emissive: 0xe6b86a,
        emissiveIntensity: 2.2,
        metalness: 0.7,
        roughness: 0.15
    })
);
star.scale.set(0.68, 1.55, 0.68);
star.position.y = 5.05;
treeGroup.add(star);

const starHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: warmGlowTex, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false
}));
starHalo.position.copy(star.position);
starHalo.scale.set(3.2, 3.6, 1);
treeGroup.add(starHalo);

// Soft fairy lights
const fairyLights = [];
for (let i = 0; i < 72; i++) {
    const t = i / 72;
    const angle = i * 2.45;
    const radius = 1.82 - t * 1.25;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: warmGlowTex, color: i % 2 ? 0xffdfa3 : 0xfff5dc, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sp.position.set(Math.cos(angle) * radius, 0.6 + t * 3.6, Math.sin(angle) * radius);
    sp.scale.set(0.28, 0.28, 1);
    treeGroup.add(sp);
    fairyLights.push(sp);
}

// =============================================
// STYLIZED 3D BOY & GIRL COUPLE (PER-STAGE POSES)
// =============================================

function createPerson({ coatColor, hairColor, scarfColor, isGirl = false }) {
    const p = new THREE.Group();

    // Boots
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x261d1c, roughness: 0.8 });
    [-0.11, 0.11].forEach(x => {
        makeMesh(new THREE.CapsuleGeometry(0.06, 0.28, 6, 10), bootMat, p, x, 0.2, 0);
    });

    // Winter coat / torso
    const coatGeo = isGirl
        ? new THREE.ConeGeometry(0.29, 0.72, 16)
        : new THREE.CylinderGeometry(0.18, 0.23, 0.68, 16);
    const coat = makeMesh(coatGeo, new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.78 }), p, 0, 0.66, 0);

    // Scarf
    const scarf = makeMesh(
        new THREE.TorusGeometry(0.15, 0.045, 8, 18),
        new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.85 }),
        p, 0, 1.0, 0
    );
    scarf.rotation.x = Math.PI / 2;

    // Head
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4d2bc, roughness: 0.65 });
    makeMesh(new THREE.SphereGeometry(0.165, 20, 20), skinMat, p, 0, 1.21, 0);

    // Hair
    const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.75 });
    const hair = makeMesh(new THREE.SphereGeometry(0.178, 18, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat, p, 0, 1.23, -0.02);
    if (isGirl) {
        // Longer flowing back hair
        makeMesh(new THREE.CylinderGeometry(0.15, 0.2, 0.36, 14), hairMat, p, 0, 1.08, -0.08);
    }

    // Arms (pivots for stage poses)
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.23, 0.92, 0);
    makeMesh(new THREE.CapsuleGeometry(0.048, 0.36, 6, 8), new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.78 }), leftArm, 0, -0.18, 0);
    p.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.23, 0.92, 0);
    makeMesh(new THREE.CapsuleGeometry(0.048, 0.36, 6, 8), new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.78 }), rightArm, 0, -0.18, 0);
    p.add(rightArm);

    p.userData = { leftArm, rightArm };
    return p;
}

const boy = createPerson({ coatColor: 0x2c3e5e, hairColor: 0x1e1818, scarfColor: 0xc84f6e, isGirl: false });
const girl = createPerson({ coatColor: 0xb84c68, hairColor: 0x3b2420, scarfColor: 0xf4dfb6, isGirl: true });
coupleGroup.add(boy, girl);

// =============================================
// STAGE 1: CRYSTAL FOREST
// =============================================

const cBlue = new THREE.MeshPhysicalMaterial({ color: 0x7090ff, emissive: 0x3b48ff, emissiveIntensity: 1.4, roughness: 0.12, transparent: true, opacity: 0.9 });
const cPurple = new THREE.MeshPhysicalMaterial({ color: 0xc870ff, emissive: 0x7b22ff, emissiveIntensity: 1.35, roughness: 0.12, transparent: true, opacity: 0.88 });
[
    [-3.4, -2.2, 1.45, 0], [3.5, -2.6, 1.3, 1],
    [-4.8, -5.4, 1.85, 1], [4.6, -5.1, 1.75, 0],
    [-2.4, -7.2, 1.15, 0], [2.7, -6.7, 1.35, 1]
].forEach(([x, z, s, t]) => {
    const p = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), t === 0 ? cBlue : cPurple);
    p.scale.set(0.68 * s, 2.55 * s, 0.68 * s);
    p.position.set(x, 0.85 * s, z);
    crystalGroup.add(p);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: t === 0 ? blueGlowTex : purpleGlowTex, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    halo.position.set(x, 1.15 * s, z);
    halo.scale.set(3.2 * s, 4.2 * s, 1);
    crystalGroup.add(halo);
});

for (let i = 0; i < 42; i++) {
    const t = i / 41;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: warmGlowTex, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.position.set(Math.sin(t * Math.PI * 2) * 0.95 + (Math.random() - 0.5) * 0.6, 0.05, 5 - t * 14);
    const sz = 0.24 + Math.random() * 0.24;
    sp.scale.set(sz, sz, 1);
    crystalGroup.add(sp);
}

// =============================================
// STAGE 4: COZY SNOWY VILLAGE
// =============================================

const houseMats = [
    new THREE.MeshStandardMaterial({ color: 0x5c3c40, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: 0x4d4352, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: 0x6b4a3d, roughness: 0.85 })
];
const winMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
for (let i = 0; i < 5; i++) {
    const h = new THREE.Group();
    h.position.set((i - 2) * 3.5, -0.05, -5.2 - (i % 2) * 1.8);
    villageGroup.add(h);
    makeMesh(new THREE.BoxGeometry(1.9, 1.7, 1.7), houseMats[i % 3], h, 0, 0.85, 0);
    const roof = makeMesh(new THREE.ConeGeometry(1.66, 1.38, 4), snowMat, h, 0, 2.2, 0);
    roof.rotation.y = Math.PI / 4;
    makeMesh(new THREE.BoxGeometry(0.32, 0.48, 0.06), winMat, h, -0.45, 1.0, 0.86);
    makeMesh(new THREE.BoxGeometry(0.32, 0.48, 0.06), winMat, h, 0.45, 1.0, 0.86);
    const wh = new THREE.Sprite(new THREE.SpriteMaterial({ map: warmGlowTex, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    wh.position.set(0, 1.0, 1.2);
    wh.scale.set(2.4, 1.8, 1);
    h.add(wh);
}

// =============================================
// STAGE 3: SHIMMERING FROZEN LAKE
// =============================================

const lakeUniforms = {
    uTime: { value: 0 },
    uColorA: { value: new THREE.Color(0x1f4e70) },
    uColorB: { value: new THREE.Color(0x3be8c4) }
};
const lake = new THREE.Mesh(
    new THREE.CircleGeometry(7.6, 96),
    new THREE.ShaderMaterial({
        uniforms: lakeUniforms,
        transparent: true,
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
            uniform float uTime; uniform vec3 uColorA; uniform vec3 uColorB; varying vec2 vUv;
            void main() {
                vec2 p = vUv - 0.5; float d = length(p);
                float ripple = sin(d * 34.0 - uTime * 1.4) * 0.5 + 0.5;
                float shimmer = smoothstep(0.45, 0.0, d) * (0.65 + 0.35 * ripple);
                gl_FragColor = vec4(mix(uColorA, uColorB, shimmer * 0.72), smoothstep(0.5, 0.42, d) * 0.9);
            }
        `
    })
);
lake.rotation.x = -Math.PI / 2;
lake.position.set(0, -0.04, -0.5);
lakeGroup.add(lake);

// =============================================
// STAGE 5: FLOATING WISH LANTERNS
// =============================================

const lanterns = [];
for (let i = 0; i < 22; i++) {
    const g = new THREE.Group();
    const ly = 0.6 + Math.random() * 5;
    g.position.set((Math.random() - 0.5) * 14, ly, -2 - Math.random() * 10);
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.22, 16), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffcb70 : 0xffe4a8 })));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: warmGlowTex, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.set(1.35, 1.35, 1);
    g.add(halo);
    g.userData.baseY = ly;
    wishGroup.add(g);
    lanterns.push(g);
}

// Soft bokeh snow
const snowCount = 1500;
const snowPos = new Float32Array(snowCount * 3);
const snowVel = [];
for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 36;
    snowPos[i * 3 + 1] = Math.random() * 18 - 4;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
    snowVel.push(0.01 + Math.random() * 0.025);
}
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
scene.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({
    map: snowTex, color: 0xffffff, size: 0.22, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending
})));

// =============================================
// 6 STAGES WITH COUPLE POSES & WORLDS
// =============================================

const stages = [
    {
        pos: 'pos-bottom-left',
        eyebrow: 'SOMEWHERE IN A WINTER DREAM',
        heading: 'A little Christmas magic.',
        subtitle: 'Drag anywhere to look around.',
        chapter: '01 / THE ARRIVAL',
        title: 'Well, look who finally made it here. ♡',
        body: `Soooo, I could've just wished you Merry Christmas like a normal person, but where's the fun in that?

Some people deserve a little more effort than a two-word message and a random Christmas emoji.

So I built you a tiny winter world. Go ahead, drag to spin around it before you continue. 😌`,
        progress: 'DRAG TO ORBIT',
        button: 'Alright, impress me more →',
        topColor: 0x050819, horizonColor: 0x1a2654,
        auroraColors: [0x39e5c2, 0xb24dff, 0x4b8dff],
        crystal: true, tree: false, village: false, lake: false, wish: false,
        camera: [0, 2.2, 10.6],
        pose: () => {
            boy.position.set(-1.1, 0, 0.8); boy.rotation.set(0, 0.65, 0);
            girl.position.set(1.1, 0, 0.8); girl.rotation.set(0, -0.65, 0);
            boy.userData.rightArm.rotation.z = 2.4;
            boy.userData.leftArm.rotation.z = 0.12;
            girl.userData.leftArm.rotation.z = -0.35;
            girl.userData.rightArm.rotation.z = -0.12;
        }
    },
    {
        pos: 'pos-right',
        eyebrow: 'A LITTLE APPRECIATION',
        heading: 'Some people stand out.',
        subtitle: 'Click the glowing ornaments for wishes.',
        chapter: '02 / THE APPRECIATION',
        title: 'You have a funny little effect on me.',
        body: `I don't really know how you manage it, but somehow even the most random conversations with you become something I look forward to.

And sometimes I catch myself smiling at a notification before I've even opened it. Quite embarrassing, actually. :p

But genuinely, I'm glad I met you.`,
        progress: 'CLICK ORNAMENTS FOR WISHES',
        button: "There's something else... →",
        topColor: 0x140d1d, horizonColor: 0x3b2238,
        auroraColors: [0x2ee6b8, 0xffd082, 0xc2496d],
        crystal: false, tree: true, village: false, lake: false, wish: false,
        camera: [-1.4, 2.1, 10.4],
        pose: () => {
            boy.position.set(-2.35, 0, 1.3); boy.rotation.set(0, 1.15, 0);
            girl.position.set(2.35, 0, 1.3); girl.rotation.set(0, -1.15, 0);
            boy.userData.rightArm.rotation.z = 0.5;
            boy.userData.leftArm.rotation.z = 0.1;
            girl.userData.leftArm.rotation.z = -0.5;
            girl.userData.rightArm.rotation.z = -0.1;
        }
    },
    {
        pos: 'pos-top-left',
        eyebrow: 'A MOMENT OF HONESTY',
        heading: 'Okay, I owe you one.',
        subtitle: 'A quiet moment by the lake.',
        chapter: '03 / THE APOLOGY',
        title: 'About my disappearing acts... ♡',
        body: `I know I'm not always around as much as I'd like to be, and my replies sometimes arrive way too late. :')

I'm genuinely sorry for not being that much online and for always replying late. I hope you never mistake my silence for a lack of interest.

So, forgive this occasionally missing human? 🥹`,
        progress: 'SINCERE APOLOGY',
        button: 'Okay, enough seriousness →',
        topColor: 0x071529, horizonColor: 0x1b4561,
        auroraColors: [0x3ef0b4, 0xc36eff, 0x5da9ff],
        crystal: false, tree: false, village: false, lake: true, wish: false,
        camera: [0, 2.3, 10.6],
        pose: () => {
            boy.position.set(-0.65, 0, 0.4); boy.rotation.set(0.12, 1.25, 0);
            girl.position.set(0.65, 0, 0.4); girl.rotation.set(0, -1.25, 0);
            boy.userData.leftArm.rotation.z = 0.45;
            boy.userData.rightArm.rotation.z = 0.45;
            girl.userData.leftArm.rotation.z = -0.1;
            girl.userData.rightArm.rotation.z = -0.1;
        }
    },
    {
        pos: 'pos-bottom',
        eyebrow: "DON'T LET THIS GET TO YOUR HEAD",
        heading: "You're a little too lovely.",
        subtitle: 'Cozy lights in the snowy village.',
        chapter: '04 / THE TEASING',
        title: "You know you're pretty special, right?",
        body: `Before you start smiling at your screen, no, I'm not giving you permission to become even more dramatic than you already are.

Your random thoughts, your reactions, the little things you say... it's all a little unfair, really.

Don't get too comfortable though. Limited Christmas edition! 😭`,
        progress: 'WARNING: COMPLIMENTS AHEAD',
        button: 'One more little stop →',
        topColor: 0x181226, horizonColor: 0x3b2a42,
        auroraColors: [0xffad70, 0xb875ff, 0x6f8cff],
        crystal: false, tree: false, village: true, lake: false, wish: false,
        camera: [0, 2.5, 11.2],
        pose: () => {
            boy.position.set(-0.85, 0, 0.6); boy.rotation.set(0, 0.9, 0);
            girl.position.set(0.85, 0, 0.6); girl.rotation.set(0, -0.9, 0);
            boy.userData.rightArm.rotation.z = 1.4;
            girl.userData.leftArm.rotation.z = -1.1;
        }
    },
    {
        pos: 'pos-bottom-left',
        eyebrow: 'A HEARTFELT WISH',
        heading: 'I hope life is kind to you.',
        subtitle: 'Under the floating wish lanterns.',
        chapter: '05 / THE WISH',
        title: 'You deserve so many beautiful things.',
        body: `I hope the coming days bring you reasons to smile that you never saw coming.

I hope you get the opportunities you've been quietly wishing for, the peace you've been needing, and the happiness that stays.

And selfishly, I hope I get to be around for a few more of those ordinary moments too.`,
        progress: 'A WISH FOR YOUR FUTURE',
        button: "There's one last thing... →",
        topColor: 0x06091e, horizonColor: 0x22264d,
        auroraColors: [0x6e8cff, 0x9b5cff, 0xffd07a],
        crystal: false, tree: false, village: false, lake: false, wish: true,
        camera: [0, 2.6, 11.4],
        pose: () => {
            boy.position.set(-0.38, 0, 0.8); boy.rotation.set(-0.1, Math.PI, 0);
            girl.position.set(0.38, 0, 0.8); girl.rotation.set(-0.1, Math.PI, 0);
            boy.userData.rightArm.rotation.z = -0.25;
            girl.userData.leftArm.rotation.z = 0.25;
        }
    },
    {
        pos: 'pos-right',
        eyebrow: 'MERRY CHRISTMAS',
        heading: 'Merry Christmas, Natuu. ♡',
        subtitle: 'Your final little surprise.',
        chapter: '06 / THE FINAL LETTER',
        title: 'If I could leave one thing under your tree...',
        body: `It wouldn't be something expensive. It would be a little reminder of how genuinely appreciated you are.

Someone who enjoys your company, smiles at your random messages, wishes he could reply a little faster, and hopes you never run out of reasons to be happy.

Merry Christmas, you little troublemaker.

— Someone who's rather glad he met you. ♡`,
        progress: 'DRAG TO ORBIT',
        button: 'Read it again ♡',
        topColor: 0x160f1e, horizonColor: 0x3d223c,
        auroraColors: [0x3fe6be, 0xffcf7a, 0xc2496d],
        crystal: false, tree: true, village: false, lake: false, wish: true,
        camera: [-1.2, 2.2, 10.6],
        pose: () => {
            boy.position.set(-0.36, 0, 2.1); boy.rotation.set(0, 0.25, 0);
            girl.position.set(0.36, 0, 2.1); girl.rotation.set(0, -0.25, 0);
            boy.userData.rightArm.rotation.z = -0.3;
            girl.userData.leftArm.rotation.z = 0.3;
        }
    }
];

let currentStage = 0;
let isChanging = false;

function changeStage(index) {
    if (isChanging || index < 0 || index >= stages.length) return;
    isChanging = true;

    const card = $('messageCard');
    card.classList.add('changing');

    setTimeout(() => {
        currentStage = index;
        const data = stages[index];

        card.classList.remove('pos-bottom-left', 'pos-right', 'pos-top-left', 'pos-bottom');
        card.classList.add(data.pos);

        $('sceneEyebrow').textContent = data.eyebrow;
        $('sceneTitle').textContent = data.heading;
        $('sceneSubtitle').textContent = data.subtitle;
        $('chapter').textContent = data.chapter;
        $('chapterCount').textContent = String(index + 1).padStart(2, '0') + ' — 06';
        $('messageTitle').textContent = data.title;
        $('messageBody').textContent = data.body;
        $('progressText').textContent = data.progress;
        $('nextButton').textContent = data.button;

        crystalGroup.visible = data.crystal;
        treeGroup.visible = data.tree;
        villageGroup.visible = data.village;
        lakeGroup.visible = data.lake;
        wishGroup.visible = data.wish;

        data.pose();

        skyUniforms.uTopColor.value.setHex(data.topColor);
        skyUniforms.uHorizonColor.value.setHex(data.horizonColor);
        scene.fog.color.setHex(data.horizonColor);
        auroraMaterials.forEach((m, i) => m.color.setHex(data.auroraColors[i % data.auroraColors.length]));

        camera.position.set(...data.camera);
        controls.autoRotate = true;
        controls.update();

        card.classList.remove('changing');
        isChanging = false;
    }, 420);
}

$('nextButton').addEventListener('click', () => {
    changeStage(currentStage < stages.length - 1 ? currentStage + 1 : 0);
});

const wishes = [
    'May your smile never run out of reasons.',
    'You deserve the kind of happiness that sneaks up on you.',
    'May your favourite songs always find you at the right time.',
    'Someone thinks your laugh is pretty wonderful.',
    "Don't change that wonderfully chaotic personality.",
    "One more reminder: you're pretty special. ♡"
];

function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2600);
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pDown = null;
renderer.domElement.addEventListener('pointerdown', e => { pDown = { x: e.clientX, y: e.clientY }; });
renderer.domElement.addEventListener('pointerup', e => {
    if (!pDown) return;
    const dist = Math.hypot(e.clientX - pDown.x, e.clientY - pDown.y);
    pDown = null;
    if (dist > 7 || !treeGroup.visible) return;
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(ornaments, true);
    if (hits.length) {
        let obj = hits[0].object;
        while (obj.parent && obj.userData.index === undefined) obj = obj.parent;
        if (obj.userData.index !== undefined) showToast('✦ ' + wishes[obj.userData.index % wishes.length] + ' ✦');
    } else if (raycaster.intersectObject(star).length) {
        showToast('Your own little star. Keep shining, Natuu. ♡');
    }
});

const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    const time = clock.getElapsedTime();
    lakeUniforms.uTime.value = time;

    if (treeGroup.visible) {
        star.scale.set(0.68 + Math.sin(time * 2.8) * 0.05, 1.55 + Math.sin(time * 2.8) * 0.08, 0.68 + Math.sin(time * 2.8) * 0.05);
        fairyLights.forEach((l, i) => {
            const sc = 0.24 + Math.sin(time * 3 + i) * 0.09;
            l.scale.set(sc, sc, 1);
        });
    }

    if (wishGroup.visible) {
        lanterns.forEach((l, i) => { l.position.y = l.userData.baseY + Math.sin(time * 0.8 + i) * 0.3; });
    }

    auroraObjects.forEach((a, i) => {
        a.position.x = Math.sin(time * 0.16 + i) * 1.1;
        a.material.opacity = 0.13 + Math.sin(time * 0.65 + i) * 0.04;
    });

    const pos = snowGeo.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
        pos[i * 3 + 1] -= snowVel[i];
        pos[i * 3] += Math.sin(time * 0.8 + i) * 0.0025;
        if (pos[i * 3 + 1] < -5) pos[i * 3 + 1] = 13;
    }
    snowGeo.attributes.position.needsUpdate = true;

    controls.update();
    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
});

try {
    treeGroup.visible = false;
    villageGroup.visible = false;
    lakeGroup.visible = false;
    wishGroup.visible = false;
    changeStage(0);
    animate();
    setTimeout(() => $('loading').classList.add('hidden'), 1000);
} catch (err) {
    console.error(err);
}