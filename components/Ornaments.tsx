import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { OrnamentData } from '../types';

interface OrnamentsProps {
  progress: number;
}

export const Ornaments: React.FC<OrnamentsProps> = ({ progress }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 300;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Generate Data
  const data = useMemo<OrnamentData[]>(() => {
    const items: OrnamentData[] = [];
    const height = 13;
    const baseRadius = 5.2; // Slightly larger than foliage

    const colors = [
      '#FFD700', // Gold
      '#C0C0C0', // Silver
      '#B22222', // Deep Red (Classic luxury accent)
      '#FFFFFF', // White lights
    ];

    for (let i = 0; i < count; i++) {
      // Chaos Position
      const cx = (Math.random() - 0.5) * 40;
      const cy = (Math.random() - 0.5) * 40;
      const cz = (Math.random() - 0.5) * 40;

      // Tree Position (Surface of cone)
      const y = Math.random() * height;
      const yNorm = y / height;
      const currentRadius = (1 - yNorm) * baseRadius + 0.2; // Offset slightly out
      const angle = Math.random() * Math.PI * 2;

      const tx = Math.cos(angle) * currentRadius;
      const ty = y - height / 2;
      const tz = Math.sin(angle) * currentRadius;

      items.push({
        chaosPos: [cx, cy, cz],
        treePos: [tx, ty, tz],
        color: colors[Math.floor(Math.random() * colors.length)],
        scale: Math.random() * 0.4 + 0.2,
        type: Math.random() > 0.8 ? 'box' : 'sphere',
      });
    }
    return items;
  }, []);

  useLayoutEffect(() => {
    if (meshRef.current) {
      data.forEach((item, i) => {
        dummy.position.set(...item.chaosPos);
        dummy.scale.setScalar(item.scale);
        dummy.updateMatrix();
        meshRef.current!.setMatrixAt(i, dummy.matrix);
        meshRef.current!.setColorAt(i, new THREE.Color(item.color));
      });
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [data, dummy]);

  useFrame(() => {
    if (!meshRef.current) return;

    // Manual lerp for instances
    const ease = progress < 0.5 ? 4.0 * progress * progress * progress : 1.0 - Math.pow(-2.0 * progress + 2.0, 3.0) / 2.0;

    data.forEach((item, i) => {
      const cx = THREE.MathUtils.lerp(item.chaosPos[0], item.treePos[0], ease);
      const cy = THREE.MathUtils.lerp(item.chaosPos[1], item.treePos[1], ease);
      const cz = THREE.MathUtils.lerp(item.chaosPos[2], item.treePos[2], ease);

      dummy.position.set(cx, cy, cz);
      
      // Rotate boxes for flair
      if (item.type === 'box') {
        dummy.rotation.x += 0.01;
        dummy.rotation.y += 0.01;
      }
      
      dummy.scale.setScalar(item.scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 16, 16]} />
      <meshStandardMaterial 
        roughness={0.1} 
        metalness={1.0} 
        envMapIntensity={2}
        emissive="#333"
        emissiveIntensity={0.2}
      />
    </instancedMesh>
  );
};
