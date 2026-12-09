import React, { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { CanvasBoundary } from '../components/CanvasBoundary'

function NeuralCore() {
  const coreRef = useRef()
  const ring1Ref = useRef()
  const ring2Ref = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 1.1
      coreRef.current.rotation.x = t * 0.7
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 1.4
      ring1Ref.current.rotation.x = 0.8
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 1.2
      ring2Ref.current.rotation.y = 0.9
    }
  })

  return (
    <group>
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.1} wireframe />
      </mesh>
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.25, 0.04, 16, 48]} />
        <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={1.2} />
      </mesh>
      <mesh ref={ring2Ref}>
        <torusGeometry args={[1.5, 0.03, 16, 48]} />
        <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={1.0} />
      </mesh>
    </group>
  )
}

export function NeuralLoader3D() {
  return (
    <div className="h-44 w-44">
      <CanvasBoundary>
        <Canvas camera={{ position: [0, 0, 4.3], fov: 45 }} dpr={[1, 1.5]} gl={{ alpha: true }}>
          <ambientLight intensity={0.8} />
          <pointLight position={[3, 3, 3]} intensity={2} color="#38bdf8" />
          <NeuralCore />
        </Canvas>
      </CanvasBoundary>
    </div>
  )
}
