import './style.css';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import * as RENDER from './render.ts';
import loadGLTF from './gltf.ts';
import Player from './Player.ts';
import getWorld from './physics.ts';

const mouseSensitivity = 0.002;
const moveSpeed = 5;
const jumpForce = 10;

RENDER.initRenderer();
const renderer = RENDER.getRenderer();
const scene = RENDER.getScene();
loadGLTF('museum_base.glb', scene);

const world = getWorld();

const camera = RENDER.getCamera();
const player = new Player(world, scene, camera);

const keysHeld = new Set();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
})

window.addEventListener('keydown', (e) => {
    keysHeld.add(e.key.toLowerCase());
});

window.addEventListener('keyup', (e) => {
    keysHeld.delete(e.key.toLowerCase());
});

renderer.domElement.addEventListener('click', () => {
    renderer.domElement.requestPointerLock()
})

renderer.domElement.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === renderer.domElement) {
        const deltaX = e.movementX * mouseSensitivity;
        const deltaY = e.movementY * mouseSensitivity;

        player.yaw.rotation.y -= deltaX;
        player.pitch.rotation.x -= deltaY;

        player.pitch.rotation.x = Math.max(
            -Math.PI / 2,
            Math.min(Math.PI / 2, player.pitch.rotation.x)
        );
    }
})

const move = () => {
    const vel = new THREE.Vector3();
    const forward = camera.getWorldDirection(new THREE.Vector3()).normalize();
    const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();

    if(keysHeld.has('w')) vel.add(forward);
    if(keysHeld.has('a')) vel.sub(right);
    if(keysHeld.has('s')) vel.sub(forward);
    if(keysHeld.has('d')) vel.add(right);
    
    vel.y = 0;
    vel.setLength(moveSpeed);

    const targetVel = new CANNON.Vec3(vel.x, vel.y, vel.z);
    const deltaVel = targetVel.vsub(new CANNON.Vec3(player.body.velocity.x, 0, player.body.velocity.z));
    const mass = player.body.mass;
    const impulse = deltaVel.scale(mass);

    player.body.applyImpulse(impulse, player.body.position);
    player.yaw.position.set(
        player.body.position.x,
        player.body.position.y,
        player.body.position.z,
    );

    if(keysHeld.has(' ') && player.canJump) {
        const impulse = new CANNON.Vec3(0, jumpForce * player.body.mass, 0);
        player.body.applyImpulse(impulse, player.body.position);
        player.canJump = false;
    }

};

function animate() {
  requestAnimationFrame(animate)

  move();
  world.step(1 / 60);
  renderer.render(scene, camera)
}
animate()
