import React, {useMemo} from 'react';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';

export type ModularPropType =
  | 'containment_pod'
  | 'glowing_portal'
  | 'floating_monolith'
  | 'laser_grid'
  | 'golden_altar'
  | 'holo_terminal'
  | 'ritual_circle'
  | 'crystal_cluster';

export interface ModularPropSpec {
  type: ModularPropType;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
}

export const VALID_MODULAR_PROPS: ModularPropType[] = [
  'containment_pod',
  'glowing_portal',
  'floating_monolith',
  'laser_grid',
  'golden_altar',
  'holo_terminal',
  'ritual_circle',
  'crystal_cluster',
];

const SingleModularProp: React.FC<{spec: ModularPropSpec; idx: number}> = ({spec, idx}) => {
  const frame = useCurrentFrame();
  const hover = Math.sin(frame * 0.06 + idx) * 0.22;
  const spin = frame * 0.025 + idx;
  const col = spec.color || '#38bdf8';
  const sc = typeof spec.scale === 'number' && Number.isFinite(spec.scale) ? spec.scale : 1;

  const monolithGeo = useMemo(() => new RoundedBoxGeometry(1.1, 3.2, 0.7, 4, 0.12), []);
  const altarGeo = useMemo(() => new RoundedBoxGeometry(1.8, 1.1, 1.4, 4, 0.1), []);
  const terminalGeo = useMemo(() => new RoundedBoxGeometry(1.4, 1.2, 0.8, 4, 0.08), []);

  return (
    <group position={spec.position} rotation={spec.rotation ?? [0, 0, 0]} scale={sc}>
      {spec.type === 'containment_pod' && (
        <group>
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.9, 1.0, 0.6, 16]} />
            <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.75} />
          </mesh>
          <mesh position={[0, 2.2, 0]}>
            <cylinderGeometry args={[0.78, 0.78, 3.2, 16]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={0.85}
              transparent
              opacity={0.45}
            />
          </mesh>
          <mesh position={[0, 3.9, 0]} castShadow>
            <cylinderGeometry args={[0.95, 0.9, 0.4, 16]} />
            <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.75} />
          </mesh>
        </group>
      )}

      {spec.type === 'glowing_portal' && (
        <group position={[0, 2.4, 0]}>
          <mesh>
            <torusGeometry args={[1.9, 0.18, 12, 32]} />
            <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.7} />
          </mesh>
          <mesh rotation={[0, 0, spin]}>
            <torusGeometry args={[1.55, 0.08, 10, 28]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={2.5}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {spec.type === 'floating_monolith' && (
        <group position={[0, 2.3 + hover, 0]} rotation={[0, spin * 0.4, 0]}>
          <mesh geometry={monolithGeo} castShadow>
            <meshStandardMaterial color="#1e1b4b" roughness={0.35} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.37]}>
            <octahedronGeometry args={[0.3, 0]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={2.4}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {spec.type === 'laser_grid' && (
        <group>
          {[-1.5, 1.5].map((x) => (
            <mesh key={x} position={[x, 1.6, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.12, 3.2, 10]} />
              <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.8} />
            </mesh>
          ))}
          {[0.8, 1.6, 2.4].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[0, 0, Math.PI * 0.5]}>
              <cylinderGeometry args={[0.035, 0.035, 3.0, 8]} />
              <meshStandardMaterial
                color={col}
                emissive={col}
                emissiveIntensity={2.8}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      )}

      {spec.type === 'golden_altar' && (
        <group>
          <mesh geometry={altarGeo} position={[0, 0.55, 0]} castShadow>
            <meshStandardMaterial color="#eab308" roughness={0.28} metalness={0.78} />
          </mesh>
          <mesh position={[0, 1.55 + hover * 0.5, 0]} rotation={[0, spin, 0]}>
            <octahedronGeometry args={[0.35, 0]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={2.3}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {spec.type === 'holo_terminal' && (
        <group>
          <mesh geometry={terminalGeo} position={[0, 0.6, 0]} castShadow>
            <meshStandardMaterial color="#1e293b" roughness={0.42} metalness={0.68} />
          </mesh>
          <mesh position={[0, 1.6, 0]} rotation={[-0.25, 0, 0]}>
            <planeGeometry args={[1.3, 0.8]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={1.9}
              transparent
              opacity={0.75}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {spec.type === 'ritual_circle' && (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI * 0.5, 0, spin * 0.3]}>
          <ringGeometry args={[1.6, 1.85, 32]} />
          <meshStandardMaterial
            color={col}
            emissive={col}
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
      )}

      {spec.type === 'crystal_cluster' && (
        <group>
          <mesh position={[0, 1.1, 0]} castShadow>
            <coneGeometry args={[0.42, 2.2, 6]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.6} roughness={0.18} />
          </mesh>
          <mesh position={[-0.45, 0.75, 0.2]} rotation={[0.2, 0, 0.35]} castShadow>
            <coneGeometry args={[0.28, 1.5, 6]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.4} roughness={0.18} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const ModularSceneProps: React.FC<{props?: ModularPropSpec[]}> = ({props}) => {
  if (!Array.isArray(props) || props.length === 0) return null;
  return (
    <group>
      {props.map((spec, idx) => (
        <SingleModularProp key={`${spec.type}-${idx}`} spec={spec} idx={idx} />
      ))}
    </group>
  );
};
