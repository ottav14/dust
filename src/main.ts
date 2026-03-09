import './style.css';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import * as RENDER from './render.ts';
import * as GLOBAL from './global.ts';
import * as PHYSICS from './physics.ts';
import loadGLTF from './gltf.ts';
import Player from './Player.ts';
import getWorld from './physics.ts';
import Door from './Door.ts';
import { initAgent } from "clippyjs";
import { Clippy } from "clippyjs/agents";
import { gameObjects } from './GameObject.ts';

const mouseSensitivity = 0.002;
const moveSpeed = 5;
const jumpForce = 10;

RENDER.initRenderer();
const renderer = RENDER.getRenderer();
const scene = RENDER.getScene();
loadGLTF('level.glb', scene);

const loader = new THREE.TextureLoader();
const mixer = new THREE.AnimationMixer(scene);

loader.load("/bg.jpg", (texture) => {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = texture;
    scene.environment = texture;
});

const world = getWorld();

const camera = RENDER.getCamera();
const player = new Player(world, scene, camera);

const keysHeld = new Set();

// Load and show the agent
const agent = await initAgent(Clippy);
agent.show(true);
agent.moveTo(0, 0, 10);

const clippySays = async () => {
    const res = await fetch('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en');
    const json = await res.json();
    agent.stop();
    agent.speak(json.text, false);
}
clippySays();
setInterval(clippySays, 5000);

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
})

window.addEventListener('keydown', (e) => {
    keysHeld.add(e.key.toLowerCase());

    if(player.sitting) {
        player.sitting = false;
        player.body.position.set(
            player.body.position.x,
            player.body.position.y + player.height,
            player.body.position.z
        );
        PHYSICS.unhideBodyByID(player.body.id);
    }
});

window.addEventListener('keyup', (e) => {
    keysHeld.delete(e.key.toLowerCase());
});

const raycaster = new THREE.Raycaster()
renderer.domElement.addEventListener('click', () => {
    if(document.pointerLockElement === renderer.domElement) {
        raycaster.setFromCamera(new THREE.Vector2(), camera)

        const intersects = raycaster.intersectObjects(scene.children, true)

        if(intersects.length > 0) {
            const object = intersects[0].object
            if(object.userData.type) {
                switch(object.userData.type) {
                    case 'door':
                        const door = gameObjects[object.uuid] as Door;
                        const animations = GLOBAL.getAnimations();
                        let introClip, idleClip;
                        if(door.open) {
                            PHYSICS.unhideBodyByID(door.body);
                            introClip = animations[1]
                            idleClip = animations[0];
                        }
                        else {
                            PHYSICS.hideBodyByID(door.body);
                            introClip = animations[3];
                            idleClip = animations[2];
                        }

                        const introAction = mixer.clipAction(introClip);
                        const idleAction = mixer.clipAction(idleClip);
                        mixer.stopAllAction();
                        introAction.setLoop(THREE.LoopOnce, 1);
                        introAction.clampWhenFinished = true;
                        idleAction.setLoop(THREE.LoopRepeat, Infinity);

                        mixer.addEventListener('finished', (e) => {
                            if(e.action === introAction)
                                idleAction.reset().play();
                        });

                        introAction.play();

                        door.open = !door.open;
                        break;
                    case 'chair':
                        let chairPosition = new THREE.Vector3();
                        object.getWorldPosition(chairPosition);
                        player.sit(chairPosition);
                        break;
                }
            }
        }
    }
    else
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

    if(keysHeld.has(' ') && player.canJump) {
        const impulse = new CANNON.Vec3(0, jumpForce * player.body.mass, 0);
        player.body.applyImpulse(impulse, player.body.position);
        player.canJump = false;
    }

    player.cameraEmpty.position.x = player.body.position.x;
    player.cameraEmpty.position.y = player.body.position.y;
    player.cameraEmpty.position.z = player.body.position.z;

    player.yaw.position.x = player.body.position.x;
    player.yaw.position.y = player.body.position.y + player.height;
    player.yaw.position.z = player.body.position.z;
};

const animate = () => {
    requestAnimationFrame(animate)

    const dt = 1 / 60;
    move();
    world.step(dt);
    mixer.update(dt);
    renderer.render(scene, camera)

}
animate()
