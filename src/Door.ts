import GameObject from './GameObject.ts';
import * as THREE from 'three';

class Door extends GameObject {
    open;
    constructor(uuid: string, mesh: THREE.Object3D, body: number) {
        super(uuid, mesh, body);
        this.open = false;
    }
}
export default Door;
