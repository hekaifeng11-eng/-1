import { useRef, useMemo, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';

const mouse = { x: 0, y: 0 };

function Particles({ count = 1000 }) {
  const mesh = useRef();

  const { positions, colors, sizes } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const siz = new Float32Array(count);
    const orange = [0.831, 0.314, 0.110]; // #D4501C
    const cream = [0.969, 0.969, 0.933];  // #F7F7EE

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4;
      const c = Math.random() > 0.6 ? cream : orange;
      col[i * 3] = c[0];
      col[i * 3 + 1] = c[1];
      col[i * 3 + 2] = c[2];
      siz[i] = Math.random() * 0.03 + 0.006;
    }
    return { positions: pos, colors: col, sizes: siz };
  }, [count]);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.x += (mouse.y * 0.3 - mesh.current.rotation.x) * 0.02;
    mesh.current.rotation.y += (mouse.x * 0.3 - mesh.current.rotation.y) * 0.02;
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
        <bufferAttribute attach="attributes-size" count={count} array={sizes} itemSize={1} />
      </bufferGeometry>
      <pointsMaterial size={0.025} vertexColors sizeAttenuation transparent opacity={0.75} depthWrite={false} />
    </points>
  );
}

export default function HeroCanvas() {
  const handleMouseMove = useCallback((e) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    mouse.x = (e.clientX - cx) / cx;
    mouse.y = (e.clientY - cy) / cy;
  }, []);

  return (
    <div className="absolute inset-0 bg-dark" onMouseMove={handleMouseMove}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 60 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: false }}
      >
        <color attach="background" args={['#292919']} />
        <Particles count={1000} />
      </Canvas>
    </div>
  );
}
