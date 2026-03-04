import * as CANNON from 'cannon-es';

const world = new CANNON.World({
    gravity: new CANNON.Vec3(0, -30, 0),
});

world.defaultContactMaterial.friction = 0.00;
world.defaultContactMaterial.restitution = 0.0;

const getWorld = () => world;
export default getWorld;
