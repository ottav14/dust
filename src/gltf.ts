import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import getWorld from './physics.ts';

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

            model.updateMatrixWorld(true);

            model.traverse((child) => {
                if (!(child instanceof THREE.Mesh)) return;

                const shape = threeToCannonTrimesh(child as THREE.Mesh);

                const body = new CANNON.Body({
                    mass: 0,
                    shape: shape,
                });

                const position = new THREE.Vector3();
                const quaternion = new THREE.Quaternion();
                const scale = new THREE.Vector3();

                child.matrixWorld.decompose(position, quaternion, scale);

                body.position.set(position.x, position.y, position.z);
                body.quaternion.set(
                    quaternion.x,
                    quaternion.y,
                    quaternion.z,
                    quaternion.w
                );
                const staticMaterial = new CANNON.Material("static");
                body.material = staticMaterial;
                world.addBody(body);
            });
        }
    );
}
export default loadGLTF;
