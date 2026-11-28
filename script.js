const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let width, height;
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

const chars = " .:-=+*#%@";

let rotY = 0.2;
let rotX = 0.1;
let zoom = 0.55;
let autoRotate = true;
let isDragging = false;
let lastMouseX = 0;
let lastMouseY = 0;

// Rotar arrastrando con el mouse
canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    autoRotate = false;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
});
window.addEventListener('mouseup', () => { isDragging = false; });
window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    rotY += (e.clientX - lastMouseX) * 0.008;
    rotX += (e.clientY - lastMouseY) * 0.008;
    rotX = Math.max(-1.2, Math.min(1.2, rotX));
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
});

// Zoom con la rueda del mouse
canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoom += e.deltaY * -0.0008;
    zoom = Math.max(0.25, Math.min(2.2, zoom));
}, { passive: false });

// Soporte táctil
canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
        isDragging = true;
        autoRotate = false;
        lastMouseX = e.touches[0].clientX;
        lastMouseY = e.touches[0].clientY;
    }
});
window.addEventListener('touchend', () => { isDragging = false; });
window.addEventListener('touchmove', (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    rotY += (e.touches[0].clientX - lastMouseX) * 0.01;
    rotX += (e.touches[0].clientY - lastMouseY) * 0.01;
    lastMouseX = e.touches[0].clientX;
    lastMouseY = e.touches[0].clientY;
});

const points = [];
function addPoint(x, y, z, r, g, b, swayFactor) {
    points.push({ x, y, z, r, g, b, sway: swayFactor });
}

// Tallos y hojas (centrados alrededor de Y = 0)
function createStem(startX, startZ, endX, endY, endZ, segments) {
    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const x = startX * (1 - t) + endX * t + Math.sin(t * Math.PI) * 8;
        const y = 110 * (1 - t) + endY * t;
        const z = startZ * (1 - t) + endZ * t;
        const green = 115 + Math.floor(t * 75);
        addPoint(x, y, z, 30, green, 40, t * 1.1);

        if (i > 10 && i < segments - 8 && i % 8 === 0) {
            const leafAngle = i * 2.4;
            const leafLen = 38 + Math.sin(t * Math.PI) * 20;
            for (let l = 1; l <= 12; l++) {
                const lt = l / 12;
                const lx = x + Math.cos(leafAngle) * lt * leafLen;
                const ly = y - Math.sin(lt * Math.PI * 0.8) * 15 + lt * 9;
                const lz = z + Math.sin(leafAngle) * lt * leafLen;
                addPoint(lx, ly, lz, 45, 145 + lt * 55, 50, t * 1.3);
            }
        }
    }
}

// Flores de lirio y capullos
function createLilyFlower(cx, cy, cz, scale, tiltX, isBud) {
    if (isBud) {
        for (let i = 0; i <= 14; i++) {
            const t = i / 14;
            const radius = Math.sin(t * Math.PI) * 7 * scale;
            for (let a = 0; a < 8; a++) {
                const ang = (a / 8) * Math.PI * 2;
                addPoint(
                    cx + Math.cos(ang) * radius,
                    cy - t * 26 * scale,
                    cz + Math.sin(ang) * radius,
                    140 + t * 75, 190, 110, 1.4
                );
            }
        }
        return;
    }

    const petals = 6;
    for (let p = 0; p < petals; p++) {
        const baseAngle = (p / petals) * Math.PI * 2;
        for (let u = 0; u <= 13; u++) {
            const ut = u / 13;
            const petalWidth = Math.sin(ut * Math.PI) * 12 * scale;
            const curl = Math.pow(ut, 1.8) * 18 * scale;

            for (let v = -3; v <= 3; v++) {
                const vt = v / 3;
                const localR = ut * 34 * scale;
                const localW = vt * petalWidth;

                let px = Math.cos(baseAngle) * localR - Math.sin(baseAngle) * localW;
                let pz = Math.sin(baseAngle) * localR + Math.cos(baseAngle) * localW;
                let py = -ut * 20 * scale + curl;

                const ty = py * Math.cos(tiltX) - pz * Math.sin(tiltX);
                const tz = py * Math.sin(tiltX) + pz * Math.cos(tiltX);
                py = ty;
                pz = tz;

                addPoint(
                    cx + px, cy + py, cz + pz,
                    Math.min(255, 175 + ut * 80),
                    Math.min(255, 205 + ut * 50),
                    Math.min(255, 140 + ut * 115),
                    1.4
                );
            }
        }
    }

    // Estambres dorados
    for (let s = 0; s < 5; s++) {
        const sAng = (s / 5) * Math.PI * 2;
        for (let h = 0; h < 6; h++) {
            const ht = h / 6;
            addPoint(
                cx + Math.cos(sAng) * ht * 9 * scale,
                cy - ht * 18 * scale,
                cz + Math.sin(sAng) * ht * 9 * scale,
                255, 195, 45, 1.5
            );
        }
    }
}

const bouquetSpecs = [
    { ex: -42, ey: -85,  ez: 22,  scale: 0.95, tx: 0.4,  bud: false },
    { ex: 45,  ey: -75,  ez: 25,  scale: 0.9,  tx: -0.3, bud: false },
    { ex: 4,   ey: -115, ez: -12, scale: 1.0,  tx: 0.1,  bud: false },
    { ex: -58, ey: -50,  ez: -22, scale: 0.85, tx: 0.5,  bud: false },
    { ex: 55,  ey: -65,  ez: -25, scale: 0.9,  tx: -0.4, bud: true },
    { ex: -18, ey: -120, ez: 18,  scale: 0.8,  tx: 0.2,  bud: true },
    { ex: 22,  ey: -105, ez: 35,  scale: 0.85, tx: -0.2, bud: true },
    { ex: 0,   ey: -45,  ez: 40,  scale: 0.88, tx: 0.45, bud: false }
];

bouquetSpecs.forEach((b, idx) => {
    const startX = (idx - 3.5) * 2.2;
    const startZ = ((idx % 3) - 1) * 2.5;
    createStem(startX, startZ, b.ex, b.ey, b.ez, 45);
    createLilyFlower(b.ex, b.ey, b.ez, b.scale, b.tx, b.bud);
});

let time = 0;

function animate() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    if (autoRotate) rotY += 0.006;

    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    const fov = Math.min(width, height) * 0.75 * zoom;
    const projected = [];

    for (let i = 0; i < points.length; i++) {
        const p = points[i];

        const windX = Math.sin(time * 1.8 + p.y * 0.02) * p.sway * 3.5;
        const windZ = Math.cos(time * 1.4 + p.x * 0.02) * p.sway * 2.5;

        let x = p.x + windX;
        let y = p.y; // Centrado puro alrededor de 0 (va de -120 arriba a +110 abajo)
        let z = p.z + windZ;

        let x1 = x * cosY - z * sinY;
        let z1 = z * cosY + x * sinY;

        let y2 = y * cosX - z1 * sinX;
        let z2 = z1 * cosX + y * sinX;

        const depth = 360 + z2;
        if (depth > 30) {
            const scale = fov / depth;
            projected.push({
                sx: x1 * scale,
                sy: y2 * scale,
                z: z2,
                scale: scale,
                r: p.r,
                g: p.g,
                b: p.b
            });
        }
    }

    projected.sort((a, b) => b.z - a.z);

    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        if (pt.sx < -width/2 || pt.sx > width/2 || pt.sy < -height/2 || pt.sy > height/2) continue;

        const brightness = Math.max(0.28, Math.min(1, (200 - pt.z) / 300));
        const charIdx = Math.floor(brightness * (chars.length - 1));
        const fontSize = Math.max(8, Math.floor(10.5 * pt.scale));

        ctx.font = `bold ${fontSize}px monospace`;
        ctx.fillStyle = `rgb(${Math.floor(pt.r * brightness)}, ${Math.floor(pt.g * brightness)}, ${Math.floor(pt.b * brightness)})`;
        ctx.fillText(chars[charIdx], pt.sx, pt.sy);
    }
    ctx.restore();

    time += 0.025;
    requestAnimationFrame(animate);
}

animate();