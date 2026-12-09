import React, { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Html } from '@react-three/drei'
import { CanvasBoundary } from '../components/CanvasBoundary'

function RoadmapNodes({ stages }) {
  const groupRef = useRef()
  const colors = ['#38bdf8', '#8b5cf6', '#34d399']

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.16
    }
  })

  return (
    <group ref={groupRef}>
      {/* Connecting bar */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 4.4, 16]} />
        <meshStandardMaterial color="#334155" emissive="#38bdf8" emissiveIntensity={0.4} />
      </mesh>

      {stages.slice(0, 3).map((stage, idx) => {
        const x = (idx - 1) * 2.1
        const color = colors[idx % colors.length]
        return (
          <Float key={stage.phase} speed={2} floatIntensity={0.35} position={[x, 0, 0]}>
            <group>
              <mesh>
                <octahedronGeometry args={[0.38, 0]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} metalness={0.4} roughness={0.25} />
              </mesh>
              <Html center position={[0, -0.78, 0]} style={{ pointerEvents: 'none' }}>
                <div className="w-36 rounded-lg border border-white/15 bg-slate-950/90 px-2 py-1 text-center text-[10px] font-medium text-slate-100 shadow-lg">
                  Step {idx + 1}: {(stage.skills || []).slice(0, 2).join(', ')}
                </div>
              </Html>
            </group>
          </Float>
        )
      })}
    </group>
  )
}

export function CareerRoadmap3D({ stages = [] }) {
  if (!stages.length) return null
  return (
    <div className="h-[190px] w-full overflow-hidden rounded-xl border border-slate-200/60 bg-slate-950/40 dark:border-white/10">
      <CanvasBoundary>
        <Canvas camera={{ position: [0, 0.2, 5.2], fov: 46 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
          <ambientLight intensity={0.8} />
          <pointLight position={[3, 4, 4]} intensity={2} color="#38bdf8" />
          <RoadmapNodes stages={stages} />
        </Canvas>
      </CanvasBoundary>
    </div>
  )
}
