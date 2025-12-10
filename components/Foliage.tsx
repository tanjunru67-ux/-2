import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeState } from '../types';

// Custom Shader Material for performant interpolation
const FoliageMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uProgress: { value: 0 }, // 0 = Chaos, 1 = Formed
    uColorBase: { value: new THREE.Color('#046307') }, // Deep Emerald
    uColorHigh: { value: new THREE.Color('#2C9E4B') }, // Lighter Green
  },
  vertexShader: `
    uniform float uTime;
    uniform float uProgress;
    attribute vec3 aChaosPos;
    attribute vec3 aTreePos;
    attribute float aRandom;
    
    varying vec2 vUv;
    varying float vRandom;

    void main() {
      vUv = uv;
      vRandom = aRandom;
      
      // Cubic bezier ease-in-out approximation for smooth transition
      float t = uProgress;
      float ease = t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;

      // Add some noise based on time to 'float' the particles in chaos mode
      vec3 chaosWobble = aChaosPos + vec3(
        sin(uTime * 2.0 + aRandom * 10.0) * 0.5,
        cos(uTime * 1.5 + aRandom * 10.0) * 0.5,
        sin(uTime * 2.2 + aRandom * 10.0) * 0.5
      );

      vec3 pos = mix(chaosWobble, aTreePos, ease);
      
      // Scale particles down slightly when formed to look denser
      float scale = mix(1.0, 0.7, ease);

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_PointSize = (12.0 * scale * aRandom + 5.0) * (20.0 / -mvPosition.z);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform vec3 uColorBase;
    uniform vec3 uColorHigh;
    varying float vRandom;

    void main() {
      // Circular particle
      float r = distance(gl_PointCoord, vec2(0.5));
      if (r > 0.5) discard;

      // Gold glitter effect mixed in
      float sparkle = step(0.95, sin(gl_PointCoord.x * 30.0 + vRandom * 10.0));
      vec3 finalColor = mix(uColorBase, uColorHigh, vRandom);
      finalColor = mix(finalColor, vec3(1.0, 0.84, 0.0), sparkle * 0.5); // Add Gold flecks

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};

interface FoliageProps {
  count?: number;
  progress: number;
}

export const Foliage: React.FC<FoliageProps> = ({ count = 8000, progress }) => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const chaosPositions = [];
    const treePositions = [];
    const randoms = [];

    const height = 14;
    const radius = 5;

    for (let i = 0; i < count; i++) {
      // Chaos: Random Sphere
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      const r = 15 + Math.random() * 10;
      chaosPositions.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );

      // Formed: Cone Tree
      // Use spiral distribution for better coverage
      const y = Math.random() * height; // 0 to height
      const yNorm = y / height;
      const currentRadius = (1 - yNorm) * radius;
      const angle = i * 0.5; // Spiral angle
      
      // Add thickness to the tree volume
      const rVol = currentRadius * Math.sqrt(Math.random()); 
      
      treePositions.push(
        Math.cos(angle) * rVol,
        y - height / 2, // Center vertically
        Math.sin(angle) * rVol
      );

      randoms.push(Math.random());
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(chaosPositions, 3)); // Initial render uses chaos
    geo.setAttribute('aChaosPos', new THREE.Float32BufferAttribute(chaosPositions, 3));
    geo.setAttribute('aTreePos', new THREE.Float32BufferAttribute(treePositions, 3));
    geo.setAttribute('aRandom', new THREE.Float32BufferAttribute(randoms, 1));
    return geo;
  }, [count]);

  useFrame((state) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
      // Smooth lerp of the progress uniform is handled by parent, but we ensure it's set here
      shaderRef.current.uniforms.uProgress.value = progress;
    }
  });

  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={shaderRef}
        attach="material"
        args={[FoliageMaterial]}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
