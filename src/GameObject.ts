import * as THREE from 'three';

export const gameObjects: Record<string, GameObject> = {};

class GameObject {
    uuid;
    body;
    mesh;
    constructor(uuid: string, mesh: THREE.Object3D, body: number) {
        this.uuid = uuid; 
        this.body = body;
        this.mesh = mesh;
    }
}
export default GameObject;
