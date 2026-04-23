"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { User, Sparkles, Paintbrush, Palette, Gamepad2 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface EnhancedPlayerSetupProps {
  onPlayerReady: (playerName: string) => void
}

const floatingShapes = [
  { color: "bg-pink-400", type: "circle" },
  { color: "bg-yellow-400", type: "square" },
  { color: "bg-cyan-400", type: "triangle" },
  { color: "bg-green-400", type: "circle" },
  { color: "bg-purple-400", type: "square" },
]

export function EnhancedPlayerSetup({ onPlayerReady }: EnhancedPlayerSetupProps) {
  const [playerName, setPlayerName] = useState("")
  const [isHovered, setIsHovered] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (playerName.trim()) {
      onPlayerReady(playerName.trim())
    }
  }

  return (
    <div className="min-h-screen bg-arcade-pattern flex items-center justify-center p-4 relative overflow-hidden">
      {/* Playful Floating Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(15)].map((_, i) => {
          const shape = floatingShapes[i % floatingShapes.length]
          return (
            <motion.div
              key={i}
              className={`absolute border-4 border-slate-900 shadow-[4px_4px_0_rgba(15,23,42,1)] ${shape.color} ${
                shape.type === "circle" ? "rounded-full" : shape.type === "triangle" ? "rounded-lg" : "rounded-2xl"
              }`}
              style={{
                width: ((i * 17) % 60) + 40,
                height: ((i * 17) % 60) + 40,
                left: `${(i * 23) % 100}%`,
                top: `${(i * 31) % 100}%`,
                transform: shape.type === "triangle" ? "rotate(45deg)" : "none",
              }}
              animate={{
                y: [0, ((i * 13) % 100) - 50],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: ((i * 7) % 10) + 15,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          )
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="premium-card">
          <CardHeader className="text-center pb-2 relative z-10">
            <motion.div 
              className="w-28 h-28 bg-yellow-400 rounded-full border-4 border-slate-900 shadow-[6px_6px_0_rgba(15,23,42,1)] flex items-center justify-center mx-auto mb-6 transform -rotate-6"
              whileHover={{ rotate: 5, scale: 1.1 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Palette className="w-14 h-14 text-slate-900" />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <CardTitle className="text-6xl font-black tracking-tighter text-white text-outline mb-2">
                PICTIONARY
              </CardTitle>
              <div className="flex items-center justify-center gap-2 mb-4">
                <span className="neo-badge bg-pink-400 text-white text-[10px] tracking-widest">MULTIPLAYER</span>
                <span className="neo-badge bg-cyan-400 text-slate-900 text-[10px] tracking-widest">PARTY GAME</span>
              </div>
            </motion.div>
          </CardHeader>

          <CardContent className="p-8 relative z-10">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-3">
                <label
                  htmlFor="playerName"
                  className="text-sm font-black text-slate-700 uppercase tracking-widest flex items-center gap-2"
                >
                  <User className="w-5 h-5 text-purple-500" />
                  Enter Your Name
                </label>
                <div className="relative group">
                  <Input
                    id="playerName"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="E.g. DaVinci"
                    maxLength={15}
                    className="h-16 bg-slate-100 border-4 border-slate-900 text-slate-900 placeholder:text-slate-400 text-center text-2xl font-black rounded-2xl focus-visible:ring-0 focus-visible:border-purple-500 transition-all shadow-[4px_4px_0_rgba(15,23,42,1)]"
                  />
                  <AnimatePresence>
                    {playerName && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="absolute right-4 top-1/2 -translate-y-1/2"
                      >
                        <Sparkles className="w-6 h-6 text-yellow-500 animate-pulse" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <motion.div whileHover={{ scale: 1.02 }}>
                <Button
                  type="submit"
                  disabled={!playerName.trim()}
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={() => setIsHovered(false)}
                  className="w-full h-20 text-3xl btn-primary overflow-hidden"
                >
                  <span className="relative z-10 flex items-center justify-center gap-3">
                    {isHovered ? <Paintbrush className="w-8 h-8 animate-bounce" /> : <Gamepad2 className="w-8 h-8" />}
                    PLAY NOW!
                  </span>
                </Button>
              </motion.div>
            </form>

            <div className="mt-8 flex justify-center items-center gap-4 text-slate-400 font-black text-[10px]">
              <div className="flex items-center gap-1"><Paintbrush className="w-4 h-4"/> DRAW</div>
              <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              <div className="flex items-center gap-1"><Sparkles className="w-4 h-4"/> GUESS</div>
              <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              <div className="flex items-center gap-1"><Gamepad2 className="w-4 h-4"/> WIN</div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
