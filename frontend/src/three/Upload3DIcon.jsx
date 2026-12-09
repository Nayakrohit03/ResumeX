import React, { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { CanvasBoundary } from '../components/CanvasBoundary'

function RotatingFolder() {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.9
      ref.current.position.y = Math.sin(state.clock.elapsedTime * 2.2) * 0.1
    }
  })
  return (
    <group ref={ref}>
      <RoundedBox args={[1.4, 1.0, 0.28]} radius={0.1} position={[0, -0.05, 0]}>
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.7} metalness={0.35} roughness={0.25} />
      </RoundedBox>
      <RoundedBox args={[0.6, 0.25, 0.24]} radius={0.06} position={[-0.35, 0.5, 0]}>
        <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={0.8} />
      </RoundedBox>
      <RoundedBox args={[1.1, 0.85, 0.08]} radius={0.04} position={[0, 0.22, 0.12]}>
        <meshStandardMaterial color="#f8fafc" emissive="#22d3ee" emissiveIntensity={0.3} />
      </RoundedBox>
    </group>
  )
}

export function Upload3DIcon() {
  return (
    <div className="mx-auto h-24 w-24">
      <CanvasBoundary>
        <Canvas camera={{ position: [0, 0.1, 3.1], fov: 42 }} dpr={[1, 1.5]} gl={{ alpha: true }}>
          <ambientLight intensity={0.9} />
          <pointLight position={[2, 3, 3]} intensity={2} color="#38bdf8" />
          <RotatingFolder />
        </Canvas>
      </CanvasBoundary>
    </div>
  )
}
