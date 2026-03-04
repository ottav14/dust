import * as THREE from 'three'
import * as CANNON from 'cannon-es'

class StaticBody {
    geometry: THREE.PlaneGeometry;
    material: THREE.MeshStandardMaterial;
    mesh: THREE.Mesh;

    constructor(scene: THREE.Scene, world: CANNON.World) {
        this.geometry = new THREE.PlaneGeometry(20, 20);
        this.material = new THREE.MeshStandardMaterial({ color: 0x444444 });
        this.mesh = new THREE.Mesh(this.geometry, this.material); 
        this.mesh.rotation.x = -Math.PI / 2;
        scene.add(this.mesh)

        const groundBody = new CANNON.Body({
            type: CANNON.Body.STATIC,
            shape: new CANNON.Plane()
        })
        groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0)
        world.addBody(groundBody)
    }
}
export default StaticBody;
