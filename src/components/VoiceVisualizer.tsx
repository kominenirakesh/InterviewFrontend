import { useEffect, useRef, useState, useCallback } from 'react'

interface VoiceVisualizerProps {
  isActive: boolean
  isSpeaking: boolean
  audioLevel?: number
  className?: string
}

export default function VoiceVisualizer({ 
  isActive, 
  isSpeaking, 
  audioLevel = 0,
  className = '' 
}: VoiceVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()
  const [dimensions, setDimensions] = useState({ width: 300, height: 80 })
  
  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current?.parentElement) {
        const parent = canvasRef.current.parentElement
        setDimensions({
          width: parent.clientWidth,
          height: 80
        })
      }
    }
    
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])
  
  // Draw visualization
  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    const { width, height } = dimensions
    const centerY = height / 2
    const barCount = 32
    const barWidth = width / barCount - 2
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height)
    
    if (!isActive) {
      // Draw idle state - subtle static bars
      ctx.fillStyle = 'rgba(100, 116, 139, 0.3)'
      for (let i = 0; i < barCount; i++) {
        const x = i * (barWidth + 2) + 1
        const barHeight = 4 + Math.sin(i * 0.5) * 2
        ctx.fillRect(x, centerY - barHeight / 2, barWidth, barHeight)
      }
      return
    }
    
    // Draw active visualization
    const time = Date.now() / 1000
    
    for (let i = 0; i < barCount; i++) {
      const x = i * (barWidth + 2) + 1
      
      // Calculate bar height based on audio level and speaking state
      let barHeight: number
      const baseHeight = 8
      const maxHeight = height - 20
      
      if (isSpeaking) {
        // Speaking state - dynamic waves
        const phase = (i / barCount) * Math.PI * 2
        const wave = Math.sin(time * 4 + phase) * 0.5 + 0.5
        const audioBoost = audioLevel * 0.5
        barHeight = baseHeight + (maxHeight - baseHeight) * (wave + audioBoost)
        
        // Gradient color based on height
        const intensity = barHeight / maxHeight
        ctx.fillStyle = `rgba(99, 102, 241, ${0.6 + intensity * 0.4})`
      } else {
        // Listening state - gentle pulse
        const pulse = Math.sin(time * 2 + i * 0.3) * 0.3 + 0.7
        const audioBoost = audioLevel * 0.4
        barHeight = baseHeight * pulse + audioBoost * 30
        
        // Purple tint for listening
        ctx.fillStyle = `rgba(168, 85, 247, ${0.5 + audioLevel * 0.3})`
      }
      
      // Draw rounded bar
      const radius = Math.min(barWidth / 2, barHeight / 2)
      ctx.beginPath()
      ctx.roundRect(x, centerY - barHeight / 2, barWidth, barHeight, radius)
      ctx.fill()
    }
    
    animationRef.current = requestAnimationFrame(draw)
  }, [isActive, isSpeaking, audioLevel, dimensions])
  
  // Start/stop animation
  useEffect(() => {
    if (isActive) {
      animationRef.current = requestAnimationFrame(draw)
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      // Draw idle state once
      draw()
    }
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isActive, draw])
  
  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="w-full h-20"
      />
      
      {/* Glow effect when speaking */}
      {isSpeaking && isActive && (
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(99, 102, 241, 0.2) 0%, transparent 70%)',
            filter: 'blur(10px)'
          }}
        />
      )}
    </div>
  )
}
