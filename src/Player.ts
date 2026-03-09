import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import * as PHYSICS from './physics.ts';

class Player {
    pitch: THREE.Object3D;
    yaw: THREE.Object3D;
    camera;
    cameraEmpty;
    body;
    canJump;
    sitting;
    height;

    constructor(world: CANNON.World, scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
        this.cameraEmpty = new THREE.Object3D();
        this.yaw = new THREE.Object3D();
        this.pitch = new THREE.Object3D();
        this.cameraEmpty.add(this.yaw);
        this.yaw.add(this.pitch);
        this.pitch.add(camera);
        scene.add(this.yaw);
        this.camera = camera;
        this.height = 0.5;
        this.yaw.position.set(0, this.height, 0);
        this.canJump = false;
        this.sitting = false;

        const radius = 0.4;
        const height = this.height;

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

    sit(chairPosition: THREE.Vector3) {
        this.sitting = true;
        this.body.position.set(chairPosition.x, chairPosition.y + 1.5*this.height, chairPosition.z);
        PHYSICS.hideBodyByID(this.body.id);
    }
}
export default Player;

