// --- js/three/toon.js ---
// The house style: soft cel shading. Four gentle light bands instead of smooth
// PBR shading or hard faceted low-poly, so shapes read like an illustration.
import * as THREE from 'three';

let ramp = null;
export function toonRamp() {
    if (ramp) return ramp;
    const tones = [118, 168, 208, 236, 255];
    const data = new Uint8Array(tones.length * 4);
    tones.forEach((t, i) => data.set([t, t, t, 255], i * 4));
    ramp = new THREE.DataTexture(data, tones.length, 1, THREE.RGBAFormat);
    ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
    ramp.generateMipmaps = false;
    ramp.needsUpdate = true;
    return ramp;
}

// MeshToonMaterial that quietly drops the PBR / faceted options callers pass out of habit
export function toon(p = {}) {
    const { metalness, roughness, flatShading, ...rest } = p;
    return new THREE.MeshToonMaterial({ gradientMap: toonRamp(), ...rest });
}
