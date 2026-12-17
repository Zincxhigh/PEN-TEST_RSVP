
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const container = document.getElementById('mini-globe');

if (container) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
        25,
        1,
        0.1,
        300
    );

    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
    });

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    container.appendChild(renderer.domElement);

    const globe = new THREE.Group();
    scene.add(globe);
    const geometry = new THREE.SphereGeometry(1, 22, 22);

    const material = new THREE.MeshBasicMaterial({
        color: 0xe00017,
        wireframe: true,
        transparent: true,
        opacity: 0.77
    });
    const sphere = new THREE.Mesh(geometry, material);
    globe.add(sphere);
    const pointsGeometry = new THREE.BufferGeometry();
    const positions = [];

    for (let i = 0; i < 100; i++) {
        const phi = Math.acos(2 * Math.random() - 1);
        const theta = Math.random() * Math.PI * 2;
        positions.push(
            Math.sin(phi) * Math.cos(theta) * 1.015,
            Math.cos(phi) * 1.015,
            Math.sin(phi) * Math.sin(theta) * 1.015
        );
    }
    pointsGeometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(positions, 3)
    );
    const pointsMaterial = new THREE.PointsMaterial({
        color: 0xe00017,
        size: 0.035
    });
    const networkPoints = new THREE.Points(
        pointsGeometry,
        pointsMaterial
    );
    globe.add(networkPoints);
    const ringGeometry = new THREE.TorusGeometry(
        1.4,
        0.004,
        8,
        100
    );

    const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0xe00017,
        transparent: true,
        opacity: 0.6
    });

    const ring = new THREE.Mesh(
        ringGeometry,
        ringMaterial
    );

    ring.rotation.x = 1.1;
    ring.rotation.y = 0.4;

    globe.add(ring);

    // interaction
    let dragging = false;
    let previousX = 0;
    let previousY = 0;

    let velocityX = 0;
    let velocityY = 0;

    container.addEventListener('pointerdown', (event) => {
        dragging = true;
        previousX = event.clientX;
        previousY = event.clientY;

        container.setPointerCapture(event.pointerId);
    });
    container.addEventListener('pointermove', (event) => {
        if (!dragging) return;

        const deltaX = event.clientX - previousX;
        const deltaY = event.clientY - previousY;
        velocityY = deltaX * 0.005;
        velocityX = deltaY * 0.005;
        globe.rotation.y += velocityY;
        globe.rotation.x += velocityX;
        previousX = event.clientX;
        previousY = event.clientY;
    });

    function stopDragging() {
        dragging = false;
    }
    container.addEventListener('pointerup', stopDragging);
    container.addEventListener('pointercancel', stopDragging);
    container.addEventListener('lostpointercapture', stopDragging);

    // Zoom
    container.addEventListener('wheel', (event) => {
        event.preventDefault();

        camera.position.z += event.deltaY * 0.002;

        camera.position.z = THREE.MathUtils.clamp(
            camera.position.z,
            2.5,
            6
        );
    }, { passive: false });
    // Rsponsive renderer
    function resizeGlobe() {
        const width = container.clientWidth;
        const height = container.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
    }

    const resizeObserver = new ResizeObserver(resizeGlobe);
    resizeObserver.observe(container);

    resizeGlobe();

    // animation loop
    function animate() {
        requestAnimationFrame(animate);

        if (!dragging) {
            globe.rotation.y += 0.0015;
            globe.rotation.y += velocityY * 0.05;
            globe.rotation.x += velocityX * 0.05;
            velocityX *= 0.94;
            velocityY *= 0.94;
        }
        ring.rotation.z += 0.001;
        renderer.render(scene, camera);
    }

    animate();
}
