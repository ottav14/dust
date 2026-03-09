import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import * as GLOBAL from './global.ts';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import getWorld from './physics.ts';
import Door from './Door.ts';
import { gameObjects } from './GameObject.ts';

let loader: GLTFLoader;

const threeToCannonTrimesh = (mesh: THREE.Mesh) => {
    const geometry = mesh.geometry.clone();

    geometry.applyMatrix4(mesh.matrixWorld);

    // Ensure geometry is non-indexed
    const nonIndexed = geometry.index
        ? geometry.toNonIndexed()
        : geometry;

        const position = nonIndexed.attributes.position.array;

        const vertices = [];
        const indices = [];

        // copy vertices
        for (let i = 0; i < position.length; i++) {
            vertices.push(position[i]);
        }

        // build triangle indices
        for (let i = 0; i < vertices.length / 3; i++) {
            indices.push(i);
        }

        return new CANNON.Trimesh(vertices, indices);
}

const loadGLTF = (path: string, scene: THREE.Scene) => {
    if(!loader) loader = new GLTFLoader();
    const world = getWorld();

    loader.load(
        path,
        (gltf) => {
            const model = gltf.scene;
            model.scale.set(1, 1, 1);
            model.position.set(0, 0, 0);
            scene.add(model);

            console.log(gltf.animations);
            GLOBAL.setAnimations(gltf.animations);

            model.updateMatrixWorld(true);

            model.traverse((child) => {
                if (!(child instanceof THREE.Mesh)) return;

                const oldMaterial = child.material;
                child.material = new THREE.MeshBasicMaterial({
                    map: oldMaterial.map
                });
                child.material.side = THREE.DoubleSide;

                if(child.userData.type === 'door') {
                    const box = new THREE.Box3().setFromObject(child);
                    const size = new THREE.Vector3();
                    box.getSize(size);
                    const halfExtents = new CANNON.Vec3(size.x / 2, size.y / 2, size.z / 2);
                    const shape = new CANNON.Box(halfExtents);
                    const body = new CANNON.Body({
                        mass: 1,
                    });
                    body.addShape(shape);
                    body.position.set(child.position.x, child.position.y, child.position.z);

                    
                }

                const shape = threeToCannonTrimesh(child as THREE.Mesh);

                const body = new CANNON.Body({
                    mass: 0,
                    shape: shape,
                });


                body.position.set(model.position.x, model.position.y, model.position.z);
                body.quaternion.set(
                    model.quaternion.x,
                    model.quaternion.y,
                    model.quaternion.z,
                    model.quaternion.w
                );
                const staticMaterial = new CANNON.Material("static");
                body.material = staticMaterial;
                world.addBody(body);

                if(child.userData.type === 'door') {
                    gameObjects[child.uuid] = new Door(child.uuid, model, body.id);
                }
            });
        }
    );
}
export default loadGLTF;
