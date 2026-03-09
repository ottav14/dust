import * as CANNON from 'cannon-es';

const world = new CANNON.World({
    gravity: new CANNON.Vec3(0, -30, 0),
});

world.defaultContactMaterial.friction = 0.00;
world.defaultContactMaterial.restitution = 0.0;

const getWorld = () => world;
export default getWorld;

const hidden: Record<number, any> = {};

export const hideBodyByID = (id: number) => {
    for(const body of world.bodies) {
        if(body.id == id) {
            world.removeBody(body);
            hidden[id] = body;
            break;
        }
    }
}

export const unhideBodyByID = (id: number) => {
    if(hidden[id]) {
        world.addBody(hidden[id]);
        hidden[id] = null;
    }
}
