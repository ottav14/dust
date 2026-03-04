import * as THREE from 'three';
import * as CANNON from 'cannon-es';

class Player {
    pitch: THREE.Object3D;
    yaw: THREE.Object3D;
    camera;
    body;
    canJump;

    constructor(world: CANNON.World, scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
        this.yaw = new THREE.Object3D();
        this.pitch = new THREE.Object3D();
        this.yaw.add(this.pitch);
        this.pitch.add(camera);
        scene.add(this.yaw);
        this.yaw.position.set(0, 3, 0);
        this.camera = camera;
        this.canJump = false;

        const radius = 0.4;
        const height = 1.0;

        const sphereTop = new CANNON.Sphere(radius);
        const sphereBottom = new CANNON.Sphere(radius);
        const cylinder = new CANNON.Cylinder(radius, radius, height, 8);

        this.body = new CANNON.Body({
            mass: 1,
            position: new CANNON.Vec3(0, 3, 0),
            fixedRotation: true,
        });

        const offset = height / 2;

        this.body.addShape(sphereTop, new CANNON.Vec3(0, offset, 0));
        this.body.addShape(sphereBottom, new CANNON.Vec3(0, -offset, 0));
        this.body.addShape(cylinder);

        this.body.updateMassProperties();
        world.addBody(this.body);
        const playerMaterial = new CANNON.Material("player");
        this.body.material = playerMaterial;

        this.body.addEventListener("collide", (event: any) => {
            const contact = event.contact as CANNON.ContactEquation;

            const contactNormal = new CANNON.Vec3();
            if (contact.bi.id === this.body.id) {
                contact.ni.negate(contactNormal);
            } else {
                contactNormal.copy(contact.ni);
            }

            if (contactNormal.y > 0.5) {
                this.canJump = true;
            }
        });
    }
}
export default Player;

