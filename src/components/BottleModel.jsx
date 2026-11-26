// Simple 3D Bottle Placeholder (Replace with actual GLB/GLTF model)
export default function BottleModel({ position, color }) {
    return (
        <mesh position={position}>
            <cylinderGeometry args={[0.8, 0.8, 4, 32]} />
            <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
        </mesh>
    );
}
