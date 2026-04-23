"use client"

import type React from "react"
import { useState, useRef, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Send, MessageCircle, CheckCircle, Clock, Info, Zap, Paintbrush } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import Levenshtein from "fast-levenshtein"

interface ChatMessage {
  id: string
  playerId: string
  playerName: string
  message: string
  timestamp: number
  isCorrectGuess?: boolean
  isSystem?: boolean
  isProximity?: boolean
}

interface EnhancedChatPanelProps {
  messages: ChatMessage[]
  currentPlayerId: string
  onSendMessage: (message: string) => void
  isDrawer: boolean
  correctGuessers: string[]
  players: any[]
  timeLeft: number
  firstCorrectGuessTime: number | null
  currentWord?: string | null
}

export function EnhancedChatPanel({
  messages,
  currentPlayerId,
  onSendMessage,
  isDrawer,
  correctGuessers,
  players,
  timeLeft,
  firstCorrectGuessTime,
  currentWord,
}: EnhancedChatPanelProps) {
  const [inputMessage, setInputMessage] = useState("")
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)

  const hasGuessedCorrectly = correctGuessers.includes(currentPlayerId)
  const canGuess = !isDrawer && !hasGuessedCorrectly

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const msg = inputMessage.trim()
    if (!msg) return

    if (canGuess && currentWord) {
      const distance = Levenshtein.get(msg.toLowerCase(), currentWord.toLowerCase())
      
      if (distance > 0 && distance <= 2) {
        // Show local proximity alert
        const proximityMsg: ChatMessage = {
          id: `prox-${Date.now()}`,
          playerId: "system",
          playerName: "SYSTEM",
          message: `"${msg}" is so close!`,
          timestamp: Date.now(),
          isProximity: true
        }
        setLocalMessages(prev => [...prev, proximityMsg])
        
        // Auto-clear proximity after 3s
        setTimeout(() => {
          setLocalMessages(prev => prev.filter(m => m.id !== proximityMsg.id))
        }, 3000)
      }
    }

    if (canGuess) {
      onSendMessage(msg)
      setInputMessage("")
    }
  }

  // Merge server and local messages
  const allMessages = useMemo(() => {
    const combined = [...messages, ...localMessages]
    return combined.sort((a, b) => a.timestamp - b.timestamp)
  }, [messages, localMessages])

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [allMessages])

  const getPlayerName = (playerId: string) => {
    const player = players.find((p) => p.id === playerId)
    return player ? player.name : "Unknown"
  }

  const getGuessOrder = (playerId: string) => {
    return correctGuessers.indexOf(playerId) + 1
  }

  return (
    <div className="neo-card flex flex-col h-full bg-white overflow-hidden">
      {/* HUD Header */}
      <div className="p-4 bg-slate-100 border-b-4 border-slate-900">
        <div className="flex items-center gap-3 mb-4">
          <MessageCircle className="w-6 h-6 text-slate-900" />
          <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest">Game Chat</h3>
        </div>

        {/* Correct Guessers - Mini Dashboard */}
        <AnimatePresence>
          {correctGuessers.length > 0 && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              className="space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <CheckCircle className="w-4 h-4 text-green-500" />
                   <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">Guessed Correctly!</span>
                </div>
                {firstCorrectGuessTime && (
                  <Badge className="bg-yellow-300 text-slate-900 border-2 border-slate-900 text-[8px] font-black uppercase">
                    +30s TIME ADDED
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {correctGuessers.map((pid) => (
                  <motion.div
                    key={pid}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={`px-3 py-1 rounded-full text-[10px] font-black flex items-center gap-2 border-2 border-slate-900 shadow-[2px_2px_0_rgba(15,23,42,1)] ${
                      pid === currentPlayerId ? "bg-green-400 text-slate-900" : "bg-white text-slate-900"
                    }`}
                  >
                    <span className="opacity-50">#{getGuessOrder(pid)}</span>
                    {getPlayerName(pid).toUpperCase()}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Messages Feed */}
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth bg-slate-50"
      >
        <AnimatePresence initial={false}>
          {allMessages.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <Zap className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No messages yet...</p>
            </motion.div>
          ) : (
            allMessages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, x: msg.playerId === currentPlayerId ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex flex-col ${msg.playerId === currentPlayerId ? "items-end" : "items-start"}`}
              >
                <div className={`max-w-[85%] rounded-2xl p-3 relative group border-4 border-slate-900 shadow-[4px_4px_0_rgba(15,23,42,1)] ${
                  msg.isCorrectGuess
                    ? "bg-green-400"
                    : msg.isProximity
                      ? "bg-yellow-400"
                      : msg.playerId === currentPlayerId
                        ? "bg-cyan-300"
                        : "bg-white"
                }`}>
                  {!msg.isSystem && !msg.isProximity && (
                    <div className={`text-[10px] font-black uppercase tracking-widest mb-1 ${
                      msg.playerId === currentPlayerId ? "text-slate-700" : "text-slate-500"
                    }`}>
                      {msg.playerName}
                    </div>
                  )}
                  <p className={`text-sm font-black leading-tight text-slate-900`}>
                    {msg.message}
                  </p>
                  
                  {msg.isCorrectGuess && (
                    <div className="absolute -right-3 -top-3 bg-white border-2 border-slate-900 rounded-full p-1 shadow-sm">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    </div>
                  )}
                </div>
                <span className="text-[8px] font-black text-slate-400 mt-2 uppercase tracking-tighter">
                   {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </motion.div>
            ))
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Control Input */}
      <div className="p-4 bg-slate-100 border-t-4 border-slate-900">
        <form onSubmit={handleSubmit} className="relative">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={
              isDrawer ? "You cannot guess your own drawing" : hasGuessedCorrectly ? "You guessed it! Stand by." : "Type your guess here..."
            }
            disabled={!canGuess}
            className="h-14 bg-white border-4 border-slate-900 text-slate-900 placeholder:text-slate-400 font-black rounded-2xl pr-14 focus-visible:ring-0 focus-visible:border-cyan-400 shadow-[4px_4px_0_rgba(15,23,42,1)]"
            maxLength={100}
          />
          <Button
            type="submit"
            disabled={!inputMessage.trim() || !canGuess}
            className="absolute right-2 top-2 h-10 w-10 p-0 neo-btn bg-yellow-400 border-2 rounded-xl border-slate-900 shadow-[2px_2px_0_rgba(15,23,42,1)] hover:shadow-[4px_4px_0_rgba(15,23,42,1)]"
          >
            <Send className="w-4 h-4 text-slate-900" />
          </Button>
        </form>

         <div className="mt-4 flex items-center justify-center gap-4">
           {isDrawer ? (
             <div className="flex items-center gap-2 text-[10px] font-black text-pink-500 animate-pulse">
               <Paintbrush className="w-4 h-4" />
               YOU ARE CURRENTLY DRAWING
             </div>
           ) : hasGuessedCorrectly ? (
             <div className="flex items-center gap-2 text-[10px] font-black text-green-600 uppercase tracking-widest">
               <CheckCircle className="w-4 h-4" />
               YOU GUESSED THE WORD!
             </div>
           ) : (
             <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
               <Info className="w-4 h-4" />
               Chat with everyone
             </div>
           )}
        </div>
      </div>
    </div>
  )
}
