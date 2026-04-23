"use client"

import type React from "react"
import { useRef, useEffect, useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { RotateCcw, Eraser, Paintbrush, Minus, Plus } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface DrawingPoint {
  x: number
  y: number
  isDrawing: boolean
  color: string
  size: number
  timestamp: number
}

interface TouchDrawingCanvasProps {
  isDrawer: boolean
  drawingData: DrawingPoint[]
  onDrawingChange?: (points: DrawingPoint[]) => void
  onClearCanvas?: () => void
  gameStartTime?: number | null
  isSelectingWord?: boolean
}

export function TouchDrawingCanvas({
  isDrawer,
  drawingData,
  onDrawingChange,
  onClearCanvas,
  gameStartTime,
  isSelectingWord = false,
}: TouchDrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentColor, setCurrentColor] = useState("#000000") // Default to black for neo-brutalism
  const [brushSize, setBrushSize] = useState(6) // Thicker default brush
  const [isEraser, setIsEraser] = useState(false)
  const [localDrawingPoints, setLocalDrawingPoints] = useState<DrawingPoint[]>([])
  const [showWatchMessage, setShowWatchMessage] = useState(true)

  // Hide "Watch and guess" message after 5 seconds when drawing starts
  useEffect(() => {
    if (!isDrawer && drawingData.length > 0 && showWatchMessage) {
      const timer = setTimeout(() => {
        setShowWatchMessage(false)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [isDrawer, drawingData.length, showWatchMessage])

  // Reset message visibility when new round starts
  useEffect(() => {
    if (gameStartTime) {
      setShowWatchMessage(true)
    }
  }, [gameStartTime])

  const getCoordinates = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }

    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height

    if ("touches" in e) {
      const touch = e.touches[0] || e.changedTouches[0]
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      }
    } else {
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      }
    }
  }, [])

  const startDrawing = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!isDrawer) return
      e.preventDefault()

      setIsDrawing(true)
      const { x, y } = getCoordinates(e)

      const newPoint: DrawingPoint = {
        x,
        y,
        isDrawing: true,
        color: isEraser ? "#FFFFFF" : currentColor,
        size: brushSize,
        timestamp: Date.now(),
      }

      setLocalDrawingPoints((prev) => [...prev, newPoint])
    },
    [isDrawer, currentColor, brushSize, getCoordinates, isEraser],
  )

  const draw = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!isDrawing || !isDrawer) return
      e.preventDefault()

      const { x, y } = getCoordinates(e)

      const newPoint: DrawingPoint = {
        x,
        y,
        isDrawing: true,
        color: isEraser ? "#FFFFFF" : currentColor,
        size: brushSize,
        timestamp: Date.now(),
      }

      setLocalDrawingPoints((prev) => [...prev, newPoint])
    },
    [isDrawing, isDrawer, currentColor, brushSize, getCoordinates, isEraser],
  )

  const stopDrawing = useCallback(
    (e?: React.MouseEvent | React.TouchEvent) => {
      if (!isDrawer) return
      if (e) e.preventDefault()

      setIsDrawing(false)
      setLocalDrawingPoints((prev) => [
        ...prev,
        { x: 0, y: 0, isDrawing: false, color: isEraser ? "#FFFFFF" : currentColor, size: brushSize, timestamp: Date.now() },
      ])
    },
    [isDrawer, currentColor, brushSize, isEraser],
  )

  const clearCanvas = useCallback(() => {
    if (!isDrawer) return
    setLocalDrawingPoints([])
    onClearCanvas?.()
  }, [isDrawer, onClearCanvas])

  const latestPointsRef = useRef(localDrawingPoints);
  const lastSentLengthRef = useRef(0);

  useEffect(() => {
    latestPointsRef.current = localDrawingPoints;
  }, [localDrawingPoints]);

  useEffect(() => {
    if (!isDrawer) return;
    const interval = setInterval(() => {
      if (latestPointsRef.current.length > lastSentLengthRef.current) {
        onDrawingChange?.(latestPointsRef.current);
        lastSentLengthRef.current = latestPointsRef.current.length;
      }
    }, 150); // Throttle drawing updates to ~6 times per second to prevent network flooding
    return () => clearInterval(interval);
  }, [isDrawer, onDrawingChange]);

  const activeDrawingData = isDrawer ? localDrawingPoints : drawingData

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.lineCap = "round"
    ctx.lineJoin = "round"

    for (let i = 0; i < activeDrawingData.length; i++) {
      const point = activeDrawingData[i]
      const lastPoint = i > 0 ? activeDrawingData[i - 1] : null
      
      if (point.isDrawing) {
        if (lastPoint && lastPoint.isDrawing) {
          ctx.beginPath()
          ctx.strokeStyle = point.color
          ctx.lineWidth = point.size
          ctx.moveTo(lastPoint.x, lastPoint.y)
          ctx.lineTo(point.x, point.y)
          ctx.stroke()
        } else {
          ctx.beginPath()
          ctx.fillStyle = point.color
          ctx.arc(point.x, point.y, point.size / 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
  }, [activeDrawingData])

  useEffect(() => {
    if (drawingData.length === 0) {
      setLocalDrawingPoints([])
    }
  }, [drawingData])

  const colors = [
    "#000000", "#57534E", "#EF4444", "#F97316", "#EAB308", 
    "#22C55E", "#06B6D4", "#3B82F6", "#8B5CF6", "#D946EF",
    "#F43F5E", "#A8A29E"
  ]

  return (
    <div className="flex flex-col items-center w-full h-full gap-4">
      <div className="relative w-full flex-1 min-h-[250px] bg-white rounded-3xl overflow-hidden shadow-[8px_8px_0_rgba(15,23,42,1)] border-4 border-slate-900 group">
        <canvas
          ref={canvasRef}
          width={800} 
          height={600}
          className={`w-full h-full object-fill touch-none ${
            isDrawer ? (isEraser ? "cursor-cell" : "cursor-crosshair") : "cursor-not-allowed"
          }`}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
        
        <AnimatePresence>
          {!isDrawer && !isSelectingWord && showWatchMessage && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/30 flex items-center justify-center pointer-events-none"
            >
              <div className="bg-yellow-400 border-4 border-slate-900 px-6 py-4 rounded-3xl shadow-[4px_4px_0_rgba(15,23,42,1)] flex items-center gap-4">
                <div className="w-3 h-3 bg-red-500 border-2 border-slate-900 rounded-full animate-ping" />
                <p className="text-slate-900 font-black uppercase tracking-widest text-lg">Waiting for the artist...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {isDrawer && (
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white border-4 border-slate-900 shadow-[4px_4px_0_rgba(15,23,42,1)] p-2 rounded-2xl w-full flex flex-wrap items-center justify-between gap-2 z-10 shrink-0"
        >
          <div className="flex items-center gap-1 bg-slate-100 border-2 border-slate-200 p-1 rounded-xl">
            <Button
              onClick={() => setIsEraser(false)}
              variant="ghost"
              className={`w-10 h-10 p-0 rounded-lg transition-all ${!isEraser ? "bg-cyan-400 border-2 border-slate-900 shadow-[inset_0_-2px_4px_rgba(0,0,0,0.2)] text-slate-900 hover:bg-cyan-300" : "text-slate-500 hover:bg-slate-200"}`}
            >
              <Paintbrush className="w-5 h-5" />
            </Button>
            <Button
              onClick={() => setIsEraser(true)}
              variant="ghost"
              className={`w-10 h-10 p-0 rounded-lg transition-all ${isEraser ? "bg-pink-400 border-2 border-slate-900 shadow-[inset_0_-2px_4px_rgba(0,0,0,0.2)] text-white hover:bg-pink-300" : "text-slate-500 hover:bg-slate-200"}`}
            >
              <Eraser className="w-5 h-5" />
            </Button>
          </div>

          <div className="flex flex-wrap gap-1 md:gap-2 justify-center">
            {colors.map((color) => (
              <motion.button
                key={color}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className={`w-6 h-6 md:w-8 md:h-8 rounded-full transition-all ${
                  currentColor === color && !isEraser
                    ? "border-2 md:border-4 border-slate-900 scale-110 shadow-[2px_2px_0_rgba(15,23,42,1)]"
                    : "border-2 md:border-4 border-transparent hover:border-slate-300 shadow-sm"
                }`}
                style={{ backgroundColor: color }}
                onClick={() => {
                  setCurrentColor(color)
                  setIsEraser(false)
                }}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 bg-slate-100 border-2 border-slate-200 px-2 py-1 rounded-xl">
             <div className="flex items-center gap-1">
               <Button 
                variant="ghost" 
                size="sm" 
                className="w-8 h-8 p-0 text-slate-500 hover:text-slate-900 hover:bg-slate-200 rounded-lg"
                onClick={() => setBrushSize(Math.max(2, brushSize - 2))}
               >
                 <Minus className="w-4 h-4" />
               </Button>
               <div className="w-6 text-center text-slate-900 font-black text-xs">{brushSize}</div>
               <Button 
                variant="ghost" 
                size="sm" 
                className="w-8 h-8 p-0 text-slate-500 hover:text-slate-900 hover:bg-slate-200 rounded-lg"
                onClick={() => setBrushSize(Math.min(50, brushSize + 2))}
               >
                 <Plus className="w-4 h-4" />
               </Button>
             </div>
             <div className="w-[2px] h-6 bg-slate-300 rounded-full" />
             <Button
                onClick={clearCanvas}
                variant="ghost"
                className="text-red-500 hover:text-red-600 hover:bg-red-100 font-black gap-1 h-8 px-2 rounded-lg text-xs"
              >
                <RotateCcw className="w-4 h-4" />
                CLEAR
              </Button>
          </div>
        </motion.div>
      )}

      {!isDrawer && !isSelectingWord && !showWatchMessage && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-pink-400 border-4 border-slate-900 rounded-2xl px-8 py-4 shadow-[4px_4px_0_rgba(15,23,42,1)] z-10"
        >
          <p className="text-white text-outline font-black text-sm tracking-widest text-center uppercase">
            Guess what is being drawn in the chat!
          </p>
        </motion.div>
      )}
    </div>
  )
}
