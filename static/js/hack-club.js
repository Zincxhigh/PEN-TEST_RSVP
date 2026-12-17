
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const container = document.getElementById('hackclub-3d');

if (container) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0.5, 5);

    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const flagGroup = new THREE.Group();
    scene.add(flagGroup);
    const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.035, 2.4, 16),
        new THREE.MeshStandardMaterial({
            color: 0xcccccc,
            metalness: 0.8,
            roughness: 0.25
        })
    );
    pole.position.set(-0.75, 0, 0);
    flagGroup.add(pole);
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e00016';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 65px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HACK', 256, 105);
    ctx.fillText('CLUB', 256, 175);

    const texture = new THREE.CanvasTexture(canvas);

    // Flag
    const flag = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 0.75, 20, 10),
        new THREE.MeshStandardMaterial({
            map: texture,
            side: THREE.DoubleSide,
            roughness: 0.8
        })
    );

    flag.position.set(0, 0.65, 0);
    flagGroup.add(flag);

    const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 16, 16),
        new THREE.MeshStandardMaterial({
            color: 0xe00016
        })
    );
    cap.position.set(-0.75, 1.25, 0);
    flagGroup.add(cap);
    // lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.5));

    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(2, 3, 4);
    scene.add(light);

    // drag interation
    let dragging = false;
    let previousX = 0;

    container.addEventListener('pointerdown', (e) => {
        dragging = true;
        previousX = e.clientX;
        container.setPointerCapture(e.pointerId);
    });
    container.addEventListener('pointermove', (e) => {
        if (!dragging) return;

        flagGroup.rotation.y += (e.clientX - previousX) * 0.01;
        previousX = e.clientX;
    });
    function stopDrag() {
        dragging = false;
    }
    container.addEventListener('pointerup', stopDrag);
    container.addEventListener('pointercancel', stopDrag);
    // responsive sizing
    function resize() {
        const w = container.clientWidth;
        const h = container.clientHeight;

        if (!w || !h) return;

        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    // Aniation
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);

        const time = clock.getElapsedTime();

        flagGroup.rotation.z = Math.sin(time * 1.2) * 0.035;

        flag.rotation.y = Math.sin(time * 2) * 0.12;

        // Suble flag waving
        const positions = flag.geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            const y = positions.getY(i);

            const wave = Math.sin(time * 3 + x * 4) * 0.045 * (x + 0.75);

            positions.setZ(i, wave);
        }
        positions.needsUpdate = true;
        flag.geometry.computeVertexNormals();

        renderer.render(scene, camera);
    }

    animate();
}
