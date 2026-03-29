import './style.css';
import * as THREE from 'three';
import { gsap } from 'gsap';

// 1. Scene Setup
const canvas = document.querySelector('#webgl-canvas');
const scene = new THREE.Scene();

// 2. Camera Setup
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 8;
camera.position.x = 2; // Offset to the right to balance UI on the left

// 3. Renderer Setup
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  alpha: true,
  antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
// Add post-processing-like look
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

// 4. Objects

// Main Geometry (Web3 Token/Crystal shape)
const geometry = new THREE.IcosahedronGeometry(2, 0);

// Inner Core
const material = new THREE.MeshPhysicalMaterial({
  color: 0xb000ff,
  metalness: 0.9,
  roughness: 0.1,
  transmission: 0.9,
  ior: 1.5,
  thickness: 2.0,
  clearcoat: 1.0,
  clearcoatRoughness: 0.1,
  emissive: 0x200050,
  emissiveIntensity: 0.5
});
const crystal = new THREE.Mesh(geometry, material);

// Outer Wireframe Glow
const wireframeGeo = new THREE.IcosahedronGeometry(2.1, 1);
const wireframeMat = new THREE.MeshBasicMaterial({
  color: 0x00f0ff,
  wireframe: true,
  transparent: true,
  opacity: 0.15
});
const wireframe = new THREE.Mesh(wireframeGeo, wireframeMat);

// Group them together
const objGroup = new THREE.Group();
objGroup.add(crystal);
objGroup.add(wireframe);
scene.add(objGroup);

// Particle System
const particlesCount = 1000;
const posArray = new Float32Array(particlesCount * 3);

for(let i = 0; i < particlesCount * 3; i++) {
  // Spread particles around the scene
  posArray[i] = (Math.random() - 0.5) * 20;
}

const particlesGeometry = new THREE.BufferGeometry();
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

const particlesMaterial = new THREE.PointsMaterial({
  size: 0.05,
  color: 0x00f0ff,
  transparent: true,
  opacity: 0.6,
  blending: THREE.AdditiveBlending
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);


// 5. Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const pointLight1 = new THREE.PointLight(0x00f0ff, 3, 100);
pointLight1.position.set(5, 5, 5);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0xb000ff, 5, 100);
pointLight2.position.set(-5, -5, -5);
scene.add(pointLight2);


// 6. Interaction
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
  mouseX = (event.clientX - windowHalfX);
  mouseY = (event.clientY - windowHalfY);
});

// Window Resize
window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  
  // Keep object anchored to right side effectively by adjusting camera x
  if (width < 768) {
    camera.position.x = 0;
    camera.position.z = 10;
  } else {
    camera.position.x = 2;
    camera.position.z = 8;
  }
  
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});


// Initial layout check
if (window.innerWidth < 768) {
  camera.position.x = 0;
  camera.position.z = 10;
}


let scrollY = window.scrollY;
let targetCamX = 2;
let targetObjScale = 1.0;
let particleSpeed = 0.05;

window.addEventListener('scroll', () => {
  scrollY = window.scrollY;
  const scrollRatio = scrollY / window.innerHeight;
  
  // Animation logic based on scroll ratio
  if (window.innerWidth >= 768) {
    targetCamX = scrollRatio > 0.3 ? 0 : 2; // Center the crystal after hero
  } else {
    targetCamX = 0;
  }
  
  targetObjScale = 1.0 + (scrollRatio * 0.2); // Slow scale up
  particleSpeed = 0.05 + (scrollRatio * 0.1); // Speed up particles
  
  // Animate colors based on scroll
  const hue1 = (280 + scrollRatio * 100) % 360; 
  const hue2 = (180 + scrollRatio * -100) % 360;
  crystal.material.color.setHSL(hue1/360, 1.0, 0.5);
  wireframe.material.color.setHSL(hue2/360, 1.0, 0.5);
});


// 7. Animation Loop
const clock = new THREE.Clock();

const tick = () => {
  const elapsedTime = clock.getElapsedTime();

  // Basic object rotation
  crystal.rotation.y += 0.005;
  crystal.rotation.x += 0.003;
  
  wireframe.rotation.y -= 0.002;
  wireframe.rotation.z += 0.001;
  
  particlesMesh.rotation.y += particleSpeed * 0.02;

  // Mouse interactivity (Parallax effect)
  targetX = mouseX * 0.001;
  targetY = mouseY * 0.001;

  // Smoothly interpolate to targets
  objGroup.rotation.y += 0.05 * (targetX - objGroup.rotation.y);
  objGroup.rotation.x += 0.05 * (targetY - objGroup.rotation.x);
  
  camera.position.x += 0.05 * (targetCamX - camera.position.x);
  
  objGroup.scale.x += 0.05 * (targetObjScale - objGroup.scale.x);
  objGroup.scale.y += 0.05 * (targetObjScale - objGroup.scale.y);
  objGroup.scale.z += 0.05 * (targetObjScale - objGroup.scale.z);

  // Bobbing animation with scroll offset
  objGroup.position.y = Math.sin(elapsedTime * 0.5) * 0.2 - (scrollY * 0.002);

  // Parallax Particles + Scroll flight effect
  particlesMesh.position.x = -mouseX * 0.0005;
  particlesMesh.position.y = mouseY * 0.0005 + (scrollY * 0.001);
  particlesMesh.rotation.x = scrollY * 0.0005;

  // Render
  renderer.render(scene, camera);

  // Call tick again on the next frame
  window.requestAnimationFrame(tick);
};

tick();

// Entry animations using GSAP
gsap.from(objGroup.scale, {
    x: 0, y: 0, z: 0,
    duration: 2,
    ease: "power3.out",
    delay: 0.5
});

gsap.from(particlesMesh.material, {
    opacity: 0,
    duration: 3,
    delay: 1
});
