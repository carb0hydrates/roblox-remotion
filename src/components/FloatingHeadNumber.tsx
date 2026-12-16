import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';

export interface FloatingHeadNumberProps {
  value: string | number;
  position: [number, number, number];
  color?: string;
  scale?: number;
}

/**
 * Clean 3D floating number/counter rendered above a character's head
 * (no card/badge background — crisp outlined digits with subtle hover).
 */
export const FloatingHeadNumber: React.FC<FloatingHeadNumberProps> = ({
  value,
  position,
  color = '#facc15',
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const text = String(value ?? '').trim().slice(0, 10);

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const fontSize = text.length <= 2 ? 170 : text.length <= 5 ? 115 : 82;
      ctx.font = `900 ${fontSize}px Inter, system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 22;
      ctx.strokeStyle = '#090d16';
      ctx.strokeText(text, canvas.width / 2, canvas.height / 2);
      ctx.fillStyle = color;
      ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [text, color]);

  if (!text) return null;

  const hoverY = Math.sin(frame * 0.1) * 0.08;

  return (
    <sprite
      position={[position[0], position[1] + hoverY, position[2]]}
      scale={[1.8 * scale, 0.9 * scale, 1]}
    >
      <spriteMaterial
        map={texture}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  );
};
