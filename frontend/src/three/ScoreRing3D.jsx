import React, { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { CanvasBoundary } from '../components/CanvasBoundary'

function AnimatedScoreTorus({ score }) {
  const outerRef = useRef()
  const innerRef = useRef()

  const color = score >= 80 ? '#34d399' : score >= 60 ? '#38bdf8' : '#f59e0b'
  const arc = Math.max(0.2, Math.min(1, score / 100)) * Math.PI * 2

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (outerRef.current) {
      outerRef.current.rotation.z = t * 0.35
      outerRef.current.rotation.x = Math.sin(t * 0.6) * 0.2
    }
    if (innerRef.current) {
      innerRef.current.rotation.z = -t * 0.45
      innerRef.current.rotation.y = Math.cos(t * 0.5) * 0.25
    }
  })

  return (
    <group>
      {/* Background guide ring */}
      <mesh>
        <torusGeometry args={[1.45, 0.08, 20, 64]} />
        <meshStandardMaterial color="#1e293b" transparent opacity={0.55} />
      </mesh>
      {/* Score progress torus */}
      <mesh ref={outerRef} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[1.45, 0.12, 24, 64, arc]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.0} metalness={0.4} roughness={0.2} />
      </mesh>
      {/* Inner orbit ring */}
      <mesh ref={innerRef}>
        <torusGeometry args={[1.05, 0.035, 16, 48]} />
        <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={0.8} />
      </mesh>
    </group>
  )
}

export function ScoreRing3D({ score = 0 }) {
  return (
    <div className="relative flex h-48 w-48 items-center justify-center">
      <div className="absolute inset-0">
        <CanvasBoundary>
          <Canvas camera={{ position: [0, 0, 4.2], fov: 45 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
            <ambientLight intensity={0.8} />
            <pointLight position={[3, 3, 4]} intensity={2} color="#38bdf8" />
            <AnimatedScoreTorus score={score} />
          </Canvas>
        </CanvasBoundary>
      </div>
      <div className="pointer-events-none relative z-10 text-center">
        <div className="font-display text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          {Math.round(score)}
        </div>
        <div className="text-xs font-medium uppercase tracking-widest text-cyan-500">/ 100</div>
      </div>
    </div>
  )
}
