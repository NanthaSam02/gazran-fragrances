import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei"; // Puthusa import pannu
import * as random from "maath/random"; // Puthusa import pannu

export function ScentJourney() {
  const outerRef = useRef();
  const midRef = useRef();
  const innerRef = useRef();
  const particleRef = useRef(); // Puthusa refs add pannu
  const oilDropRef = useRef();

  // Golden Mist Particles Generator
  const sphere = random.inSphere(new Float32Array(800), { radius: 1.5 });

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    // Rings Rotation (Existing)
    if (outerRef.current) {
      outerRef.current.rotation.z += delta * 0.35;
      outerRef.current.rotation.x += delta * 0.15;
    }
    if (midRef.current) {
      midRef.current.rotation.y += delta * 0.5;
      midRef.current.rotation.x -= delta * 0.2;
    }
    // Inner shape-ah innum slow-va spin pannalam
    if (innerRef.current) {
        innerRef.current.rotation.y -= delta * 0.2;
        innerRef.current.rotation.z += delta * 0.1;
    }

    // Particle Pulsing (New)
    if (particleRef.current) {
      particleRef.current.rotation.y -= delta * 0.08;
    }

    // Oil Drop Floating (New)
    if (oilDropRef.current) {
        oilDropRef.current.position.y = Math.sin(t * 1.2) * 0.18;
        oilDropRef.current.rotation.y += delta * 0.3;
    }
  });

  return (
    <group>
      {/* Golden Rings (Existing, slightly adjusted) */}
      <mesh ref={outerRef}>
        <torusGeometry args={[2.4, 0.02, 16, 100]} />
        <meshStandardMaterial color="#cda354" metalness={0.9} roughness={0.1} emissive="#cda354" emissiveIntensity={0.2}/>
      </mesh>

      <mesh ref={midRef}>
        <torusGeometry args={[1.9, 0.028, 16, 100]} />
        <meshStandardMaterial color="#e3c178" metalness={0.95} roughness={0.05} emissive="#e3c178" emissiveIntensity={0.15}/>
      </mesh>

      {/* Center Aroma Sphere (Replaces wireframe) */}
       <group ref={oilDropRef}>
        <mesh>
            <sphereGeometry args={[0.5, 32, 32]} />
            <meshPhysicalMaterial
                color="#ffe7ad"
                metalness={0.95}
                roughness={0.05}
                transmission={0.7} // Glassy/Oily look
                thickness={0.5}
                ior={1.5}
                emissive="#d4af6a"
                emissiveIntensity={0.4}
            />
        </mesh>
        {/* Subtle Core Shine */}
        <mesh>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.6}/>
        </mesh>
      </group>


      {/* Golden Mist Particles (New) */}
      <Points ref={particleRef} positions={sphere} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color="#f3d58d"
          size={0.06}
          sizeAttenuation={true}
          depthWrite={false}
          emissive="#f3d58d"
          emissiveIntensity={0.5}
        />
      </Points>
    </group>
  );
}