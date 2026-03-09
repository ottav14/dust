import * as THREE from 'three';

let animations: THREE.AnimationClip[] = [];
export const getAnimations = () => animations;
export const setAnimations = (val: THREE.AnimationClip[]) => animations = val;
