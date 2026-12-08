const scene = new THREE.Scene();

const camera = new THREE.Camera();
scene.add(camera);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(0, 1, 0);
scene.add(directionalLight);

const arToolkitSource = new THREEx.ArToolkitSource({
    sourceType: 'webcam'
});

const arToolkitContext = new THREEx.ArToolkitContext({
    cameraParametersUrl: 'https://raw.githack.com/AR-js-org/AR.js/master/data/data/camera_para.dat',
    detectionMode: 'mono'
});

arToolkitContext.init(() => {
    camera.projectionMatrix.copy(arToolkitContext.getProjectionMatrix());
});

const markerRoot = new THREE.Group();
markerRoot.scale.set(0, 0, 0);
scene.add(markerRoot);

const markerControls = new THREEx.ArMarkerControls(arToolkitContext, markerRoot, {
    type: 'pattern',
    patternUrl: 'https://raw.githack.com/AR-js-org/AR.js/master/data/data/patt.hiro',
    smooth: true,
    smoothCount: 5,
    smoothTolerance: 0.01,
    smoothThreshold: 2
});

const knotGeometry = new THREE.TorusKnotGeometry(0.3, 0.1, 64, 16);
const knotMaterial = new THREE.MeshStandardMaterial({
    color: 0xff0000
});
const knot = new THREE.Mesh(knotGeometry, knotMaterial);
knot.position.y = 0.5;
markerRoot.add(knot);

const wireframeMaterial = new THREE.MeshBasicMaterial({
    color: 0x000000,
    wireframe: true
});
const wireframeKnot = knot.clone();
wireframeKnot.material = wireframeMaterial;
wireframeKnot.scale.set(1.05, 1.05, 1.05);
markerRoot.add(wireframeKnot);

const particleCount = 100;
const particleGeometry = new THREE.BufferGeometry();
const particlePositions = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount * 3; i += 3) {
    particlePositions[i] = (Math.random() - 0.5) * 2;
    particlePositions[i + 1] = (Math.random() - 0.5) * 2;
    particlePositions[i + 2] = (Math.random() - 0.5) * 2;
}

particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

const particleMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.05
});

const particles = new THREE.Points(particleGeometry, particleMaterial);
particles.position.y = 0.5;
markerRoot.add(particles);

const canvas = document.createElement('canvas');
canvas.width = 512;
canvas.height = 256;
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#0055ff';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#ffffff';
ctx.font = 'bold 40px sans-serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText('Bercel - Engineer', canvas.width / 2, canvas.height / 2);

const canvasTexture = new THREE.CanvasTexture(canvas);
const planeGeometry = new THREE.PlaneGeometry(1.5, 0.75);
const planeMaterial = new THREE.MeshBasicMaterial({
    map: canvasTexture,
    side: THREE.DoubleSide
});
const plane = new THREE.Mesh(planeGeometry, planeMaterial);
plane.rotation.x = -Math.PI / 2;
plane.position.y = 0.01;
markerRoot.add(plane);

const cube = knot;

const linkedinGeometry = new THREE.SphereGeometry(0.1, 32, 32);
const linkedinMaterial = new THREE.MeshStandardMaterial({
    color: 0x0077b5
});
const linkedinSphere = new THREE.Mesh(linkedinGeometry, linkedinMaterial);
linkedinSphere.name = 'LinkedIn';
linkedinSphere.userData = { name: 'LinkedIn', url: 'https://www.linkedin.com' };
linkedinSphere.position.set(-0.6, 0.5, 0);
markerRoot.add(linkedinSphere);

const githubGeometry = new THREE.SphereGeometry(0.1, 32, 32);
const githubMaterial = new THREE.MeshStandardMaterial({
    color: 0x000000
});
const githubSphere = new THREE.Mesh(githubGeometry, githubMaterial);
githubSphere.name = 'GitHub';
githubSphere.userData = { name: 'GitHub', url: 'https://github.com' };
githubSphere.position.set(0.6, 0.5, 0);
markerRoot.add(githubSphere);

const sphere1 = linkedinSphere;
const sphere2 = githubSphere;
const interactables = [linkedinSphere, githubSphere];

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

function onPointerDown(event) {
    const clientX = (event.touches && event.touches.length > 0) ? event.touches[0].clientX : event.clientX;
    const clientY = (event.touches && event.touches.length > 0) ? event.touches[0].clientY : event.clientY;
    mouse.x = (clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const knotIntersects = raycaster.intersectObjects([knot]);
    if (knotIntersects.length > 0) {
        knot.material.color.setHex(Math.random() * 0xffffff);
    }
    const intersects = raycaster.intersectObjects(interactables);
    if (intersects.length > 0) {
        const hit = intersects[0].object;
        if (hit.name === 'LinkedIn') {
            window.open('https://www.linkedin.com', '_blank');
        } else if (hit.name === 'GitHub') {
            window.open('https://github.com', '_blank');
        }
    }
}

window.addEventListener('touchstart', onPointerDown);
window.addEventListener('mousedown', onPointerDown);

function onResize() {
    renderer.setSize(window.innerWidth, window.innerHeight);
    arToolkitSource.onResizeElement();
    arToolkitSource.copyElementSizeTo(renderer.domElement);
    if (arToolkitContext.arController !== null) {
        arToolkitSource.copyElementSizeTo(arToolkitContext.arController.canvas);
        camera.projectionMatrix.copy(arToolkitContext.getProjectionMatrix());
    }
    if (camera.aspect) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
    }
}

window.addEventListener('resize', () => {
    onResize();
});

window.addEventListener('orientationchange', () => {
    setTimeout(onResize, 100);
});

let hasCameraError = false;

arToolkitSource.init(() => {
    onResize();
}, (err) => {
    hasCameraError = true;
    const ui = document.getElementById('ui') || document.querySelector('.ui');
    if (ui) {
        ui.textContent = 'Hiba: A kamera hozzáférés le van tiltva!';
    }
});

window.addEventListener('camera-error', () => {
    hasCameraError = true;
    const ui = document.getElementById('ui') || document.querySelector('.ui');
    if (ui) {
        ui.textContent = 'Hiba: A kamera hozzáférés le van tiltva!';
    }
});

const clock = new THREE.Clock();
let lastMarkerVisible = false;
let animProgress = 0;
const animDuration = 0.5;

function animate() {
    requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.1);
    if (arToolkitSource.ready) {
        arToolkitContext.update(arToolkitSource.domElement);
    }
    const ui = document.getElementById('ui') || document.querySelector('.ui');
    if (markerRoot.visible) {
        if (!hasCameraError && ui && ui.textContent !== 'Érintsd meg az alakzatokat!') {
            ui.textContent = 'Érintsd meg az alakzatokat!';
        }
        if (!lastMarkerVisible) {
            animProgress = 0;
            markerRoot.scale.set(0, 0, 0);
        }
        if (animProgress < 1) {
            animProgress += delta / animDuration;
            if (animProgress > 1) {
                animProgress = 1;
            }
            const scale = 1 - Math.pow(1 - animProgress, 3);
            markerRoot.scale.set(scale, scale, scale);
        }
        knot.rotation.x += 0.01;
        knot.rotation.y += 0.01;
        wireframeKnot.rotation.x += 0.01;
        wireframeKnot.rotation.y += 0.01;
        particles.rotation.x -= 0.005;
        particles.rotation.y -= 0.005;
    } else {
        if (!hasCameraError && ui && ui.textContent !== 'Keresem a markert...') {
            ui.textContent = 'Keresem a markert...';
        }
        animProgress = 0;
        markerRoot.scale.set(0, 0, 0);
    }
    lastMarkerVisible = markerRoot.visible;
    renderer.render(scene, camera);
}

animate();
