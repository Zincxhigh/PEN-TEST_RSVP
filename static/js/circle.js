
/* I am having too much fun with this */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const container = document.getElementById('footer-circle');

if (container) {
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        45, 1, 0.1, 100
    );
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const geometry = new THREE.DodecahedronGeometry(1);

    const material = new THREE.MeshBasicMaterial({
        color: 0xe000000,
        wireframe: true
    });

    const cube = new THREE.Mesh(geometry, material);
    scene.add(cube);

    function resize() {
        const width = container.clientWidth;
        const height = container.clientHeight;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    }

    new ResizeObserver(resize).observe(container);
    resize();

    function animate() {
        requestAnimationFrame(animate);

        cube.rotation.x += 0.006;
        cube.rotation.y += 0.009;

        renderer.render(scene, camera);
    }

    animate();
}
