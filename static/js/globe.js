import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const canvas = document.querySelector('#cyber-globe');

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);
camera.position.set(0, 0, 9);

const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);


const globe = new THREE.Group();
scene.add(globe);

const radius = 2.35;

const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 88, 88),
    new THREE.MeshBasicMaterial({
        color: 0x555555,
        transparent: true,
        opacity: 0.065,
        side: THREE.DoubleSide
    })
);

globe.add(sphere);

const wireframe = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 55, 55),
    new THREE.MeshBasicMaterial({
        color: 0x333333,
        wireframe: true,
        transparent: true,
        opacity: 0.44
    })
);
globe.add(wireframe);
function getPosition(lat, lon, r = radius) {
    const phi = (90 - lat) * Math.PI / 180;
    const theta = (lon + 180) * Math.PI / 180;

    return new THREE.Vector3(
        -r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
    );
}

const locations = [
    { name: 'NODE-01', lat: 48, lon: 15 },
    { name: 'NODE-02', lat: 35, lon: 105 },
    { name: 'NODE-03', lat: -20, lon: 135 },
    { name: 'NODE-04', lat: 40, lon: -100 },
    { name: 'NODE-05', lat: -10, lon: -55 },
    { name: 'NODE-06', lat: 10, lon: 25 },
    { name: 'NODE-07', lat: 55, lon: -35 },
    { name: 'NODE-08', lat: -30, lon: 25 }
];

const nodeMeshes = [];

locations.forEach((location, i) => {
    const position = getPosition(location.lat, location.lon);

    const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 12, 12),
        new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xff001c : 0x333333
        })
    );

    node.position.copy(position);
    globe.add(node);

    const pulse = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 12, 12),
        new THREE.MeshBasicMaterial({
            color: 0xff001c,
            transparent: true,
            opacity: 0.35,
            wireframe: true
        })
    );

    pulse.position.copy(position);
    globe.add(pulse);

    nodeMeshes.push({ node, pulse, offset: i * 0.8 });
});
const connections = [
    [0, 3],
    [1, 4],
    [2, 5],
    [3, 6],
    [4, 7],
    [5, 0],
    [6, 2]
];

const arcs = [];

connections.forEach(([a, b], i) => {
    const start = getPosition(
        locations[a].lat,
        locations[a].lon
    );

    const end = getPosition(
        locations[b].lat,
        locations[b].lon
    );

    const middle = start.clone().add(end).multiplyScalar(0.5);
    middle.normalize().multiplyScalar(radius + 0.75);

    const curve = new THREE.QuadraticBezierCurve3(
        start,
        middle,
        end
    );
    const points = curve.getPoints(60);

    const geometry = new THREE.BufferGeometry().setFromPoints(points);

    const line = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({
            color: 0xff001c,
            transparent: true,
            opacity: 0.55
        })
    );
    globe.add(line);

    const particle = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 10, 10),
        new THREE.MeshBasicMaterial({
            color: 0xff001c
        })
    );

    globe.add(particle);

    arcs.push({
        curve,
        particle,
        offset: i * 0.14
    });
});

const particleCount = 500;
const positions = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 15;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
}

const particleGeometry = new THREE.BufferGeometry();

particleGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(positions, 3)
);

const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({
        color: 0x555555,
        size: 0.018,
        transparent: true,
        opacity: 0.6
    })
);

scene.add(particles);

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    globe.rotation.y = time * 0.12;
    globe.rotation.x = Math.sin(time * 0.15) * 0.08;

    nodeMeshes.forEach(({ pulse, offset }) => {
        const scale = 1 + Math.sin(time * 3 + offset) * 0.5;

        pulse.scale.setScalar(scale);
        pulse.material.opacity =
            0.15 + (Math.sin(time * 3 + offset) + 1) * 0.15;
    });

    arcs.forEach(({ curve, particle, offset }) => {
        const progress = (time * 0.18 + offset) % 1;

        particle.position.copy(curve.getPoint(progress));
    });

    particles.rotation.y = -time * 0.015;

    renderer.render(scene, camera);
}

animate();
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
