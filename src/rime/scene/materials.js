import * as THREE from 'three';

// Clear ice: real transmission (refraction of what's behind), a thin iridescent film and a cold tint.
export function makeIce({ tint = '#dff3ff', thickness = 1.2, roughness = 0.08, attenuation = '#7fd4ff' } = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    transmission: 1,
    thickness,
    roughness,
    ior: 1.31, // water ice
    iridescence: 0.55,
    iridescenceIOR: 1.3,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    attenuationColor: new THREE.Color(attenuation),
    attenuationDistance: 2.4,
    envMapIntensity: 1.5,
    specularIntensity: 1,
  });
}

// Frosted shards: cheaper, no transmission, used where there are hundreds of pieces.
export function makeFrost({ color = '#cfe9ff' } = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.25,
    metalness: 0.1,
    clearcoat: 1,
    clearcoatRoughness: 0.2,
    iridescence: 0.8,
    iridescenceIOR: 1.35,
    envMapIntensity: 1.8,
    transparent: true,
    opacity: 0.9,
  });
}
