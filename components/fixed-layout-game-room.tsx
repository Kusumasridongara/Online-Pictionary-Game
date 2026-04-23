"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TouchDrawingCanvas } from "./touch-drawing-canvas"
import { EnhancedChatPanel } from "./enhanced-chat-panel"
import { 
  Clock, Users, Trophy, Crown, Zap, Target, 
  LogOut, SkipForward, CheckCircle, Home, 
  ArrowRight, Sparkles, Paintbrush, Shield,
  Volume2, VolumeX, AlertCircle
} from 'lucide-react'
import { motion, AnimatePresence } from "framer-motion"
import confetti from "canvas-confetti"
import { Howl } from "howler"
import {
  getGameRoom,
  startGame,
  sendChatMessage,
  updateDrawing,
  skipTurn,
  updatePlayerStatus,
  selectWord,
  switchTeam,
} from "../actions/game-actions"

interface GameRoom {
  id: string
  name: string
  hostId: string
  players: any[]
  teams: any[]
  gameState: any
  chatMessages: any[]
  drawingData: any[]
  createdAt: number
  lastActivity: number
}

interface FixedLayoutGameRoomProps {
  roomId: string
  playerId: string
  playerName: string
  onLeaveRoom: () => void
  onBackToLobby?: () => void
}

export function FixedLayoutGameRoom({
  roomId,
  playerId,
  playerName,
  onLeaveRoom,
  onBackToLobby,
}: FixedLayoutGameRoomProps) {
  const [room, setRoom] = useState<GameRoom | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isMuted, setIsMuted] = useState(false)
  const lastCorrectCount = useRef(0)
  const lastPhase = useRef<string>("")
  
  // Sound Effects
  const sounds = useRef<{ [key: string]: Howl }>({})

  useEffect(() => {
    sounds.current = {
      correct: new Howl({ src: ["https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3"], volume: 0.5 }),
      start: new Howl({ src: ["https://assets.mixkit.co/active_storage/sfx/2017/2017-preview.mp3"], volume: 0.5 }),
      tick: new Howl({ src: ["https://assets.mixkit.co/active_storage/sfx/2190/2190-preview.mp3"], volume: 0.3 }),
      win: new Howl({ src: ["https://assets.mixkit.co/active_storage/sfx/2020/2020-preview.mp3"], volume: 0.6 }),
    }
    return () => {
      Object.values(sounds.current).forEach(s => s.unload())
    }
  }, [])

  const loadRoom = useCallback(async () => {
    const result = await getGameRoom(roomId)
    if (result.success) {
      const newRoom = result.room as GameRoom
      
      // Trigger sound/confetti for correct guesses
      if (newRoom.gameState.correctGuessers.length > lastCorrectCount.current) {
        if (!isMuted) sounds.current.correct?.play()
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#FBBF24", "#EC4899", "#3B82F6"] // Updated confetti colors to match neo-brutalism
        })
      }
      lastCorrectCount.current = newRoom.gameState.correctGuessers.length

      // Trigger sound for phase changes
      if (newRoom.gameState.phase !== lastPhase.current) {
        if (newRoom.gameState.phase === "playing" && !isMuted) sounds.current.start?.play()
        if (newRoom.gameState.phase === "finished") {
           if (!isMuted) sounds.current.win?.play()
           confetti({
             particleCount: 200,
             spread: 160,
             origin: { y: 0.6 }
           })
        }
        lastPhase.current = newRoom.gameState.phase
      }

      // Tick sound when time is low
      if (newRoom.gameState.phase === "playing" && newRoom.gameState.timeLeft <= 10 && newRoom.gameState.timeLeft > 0) {
        if (!isMuted) sounds.current.tick?.play()
      }

      setRoom(newRoom)
      setError(null)
    } else {
      setError(result.error??null)
    }
    setLoading(false)
  }, [roomId, isMuted])

  const updateStatus = useCallback(async () => {
    await updatePlayerStatus(roomId, playerId)
  }, [roomId, playerId])

  useEffect(() => {
    loadRoom()
    updateStatus()

    const interval = setInterval(() => {
      loadRoom()
      updateStatus()
    }, 1000)

    return () => clearInterval(interval)
  }, [loadRoom, updateStatus])

  const handleStartGame = async () => {
    const result = await startGame(roomId, playerId)
    if (result.success) {
      setRoom(result.room??null)
    } else {
      alert(result.error)
    }
  }

  const handleSendMessage = async (message: string) => {
    const result = await sendChatMessage(roomId, playerId, message)
    if (result.success) {
      setRoom(result.room??null)
    } else if (result.error) {
      // Don't alert for duplicate correct guesses, just ignore
    }
  }

  const handleDrawingChange = async (drawingData: any[]) => {
    await updateDrawing(roomId, playerId, drawingData)
  }

  const handleSkipTurn = async () => {
    const result = await skipTurn(roomId, playerId)
    if (result.success) {
      setRoom(result.room??null)
    }
  }

  const handleSelectWord = async (word: string) => {
    const result = await selectWord(roomId, playerId, word)
    if (result.success) {
      setRoom(result.room??null)
    }
  }

  const handleSwitchTeam = async (targetTeamId: "A" | "B") => {
    const result = await switchTeam(roomId, playerId, targetTeamId)
    if (result.success) {
      setRoom(result.room??null)
    } else {
      alert(result.error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-arcade-pattern flex flex-col items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-20 h-20 border-8 border-slate-900 border-t-yellow-400 rounded-full mb-8 shadow-[4px_4px_0_rgba(15,23,42,1)]"
        />
        <p className="text-slate-900 font-black tracking-widest uppercase text-lg">Syncing with Sector {roomId}...</p>
      </div>
    )
  }

  if (error || !room) {
    return (
      <div className="min-h-screen bg-arcade-pattern flex items-center justify-center p-4">
        <Card className="neo-card w-full max-w-md border-0 bg-white">
          <CardContent className="p-12 text-center">
            <AlertCircle className="w-20 h-20 text-red-500 mx-auto mb-6 drop-shadow-md" />
            <h2 className="text-4xl font-black text-slate-900 mb-4 uppercase">Connection Lost</h2>
            <p className="text-slate-600 font-bold mb-8">{error || "The communication link has been severed."}</p>
            <Button onClick={onLeaveRoom} className="w-full h-16 btn-danger text-xl">
              BACK TO LOBBY
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentPlayer = room.players.find((p: any) => p.id === playerId)
  const currentDrawer = room.players.find((p: any) => p.id === room.gameState.currentDrawer)
  const isHost = room.hostId === playerId
  const isCurrentPlayerDrawer = playerId === room.gameState.currentDrawer
  const currentTeam = room.teams.find((t: any) => t.id === room.gameState.currentTeam)

  // Waiting room
  if (room.gameState.phase === "waiting") {
    return (
      <div className="min-h-screen bg-arcade-pattern p-6 relative overflow-hidden">
        <div className="max-w-6xl mx-auto pt-12 relative z-10">
          <div className="text-center mb-12">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center justify-center w-24 h-24 bg-cyan-400 border-4 border-slate-900 rounded-3xl mb-6 shadow-[6px_6px_0_rgba(15,23,42,1)]"
            >
              <Shield className="w-12 h-12 text-slate-900" />
            </motion.div>
            <h1 className="text-7xl font-black text-white text-outline mb-4 uppercase tracking-tighter">{room.name}</h1>
            <div className="flex items-center justify-center gap-6">
              <div className="bg-white border-4 border-slate-900 px-6 py-3 rounded-2xl shadow-[4px_4px_0_rgba(15,23,42,1)] flex items-center gap-3">
                <span className="text-slate-500 font-black uppercase tracking-widest text-xs">Room Code:</span>
                <span className="text-slate-900 font-black text-2xl font-mono">{room.id}</span>
              </div>
              <div className="flex gap-3">
                 <Button onClick={() => setIsMuted(!isMuted)} className="neo-btn bg-white w-14 h-14 p-0 rounded-2xl">
                   {isMuted ? <VolumeX className="w-6 h-6 text-red-500" /> : <Volume2 className="w-6 h-6 text-green-500" />}
                 </Button>
                 {onBackToLobby && (
                  <Button onClick={onBackToLobby} className="neo-btn bg-white px-6 h-14 rounded-2xl font-black text-slate-900 gap-2">
                    <Home className="w-5 h-5" />
                    LOBBY
                  </Button>
                 )}
                 <Button onClick={onLeaveRoom} className="neo-btn bg-white px-6 h-14 rounded-2xl font-black text-red-500 gap-2">
                    <LogOut className="w-5 h-5" />
                    LEAVE
                  </Button>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {room.teams.map((team: any) => (
              <Card key={team.id} className={`neo-card transition-all duration-500 bg-white`}>
                <CardHeader className="text-center pb-4 pt-8">
                  <CardTitle className={`text-4xl font-black flex items-center justify-center gap-4 uppercase ${team.id === "A" ? "text-red-500" : "text-blue-500"}`}>
                    {team.name}
                    <Badge className="neo-badge">
                      {team.players.length} / 4
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-6 pb-8 relative">
                  {currentPlayer?.team !== team.id && (
                    <div className="absolute top-4 right-4">
                      <Button
                        size="sm"
                        className={`neo-btn bg-white text-slate-900 font-black px-6 h-10 ${team.id === "A" ? "hover:bg-red-200" : "hover:bg-blue-200"}`}
                        onClick={() => handleSwitchTeam(team.id as "A" | "B")}
                      >
                        JOIN
                      </Button>
                    </div>
                  )}
                  <div className="space-y-4">
                    {team.players.map((player: any) => (
                      <motion.div
                        key={player.id}
                        initial={{ opacity: 0, x: team.id === "A" ? -10 : 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`p-4 rounded-2xl flex justify-between items-center border-4 border-slate-900 shadow-[2px_2px_0_rgba(15,23,42,1)] ${
                          player.id === playerId
                            ? "bg-yellow-300"
                            : "bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-4 h-4 rounded-full border-2 border-slate-900 ${player.isOnline ? "bg-green-400" : "bg-slate-300"}`} />
                          <span className={`font-black text-xl text-slate-900`}>
                            {player.name}
                            {player.id === playerId && " (YOU)"}
                          </span>
                        </div>
                        {player.id === room.hostId && (
                          <Badge className="neo-badge bg-yellow-400">
                            <Crown className="w-4 h-4 mr-1" />
                            HOST
                          </Badge>
                        )}
                      </motion.div>
                    ))}
                    {team.players.length === 0 && (
                      <div className="text-center py-12 border-4 border-dashed border-slate-300 rounded-3xl bg-white/50">
                        <Users className="w-16 h-16 text-slate-400 mx-auto mb-2" />
                        <p className="text-slate-500 font-black uppercase tracking-widest text-sm">Waiting for Players</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="neo-card p-12 text-center bg-white"
          >
            {isHost ? (
              <div className="space-y-8">
                <div className="w-24 h-24 bg-green-400 border-4 border-slate-900 rounded-full flex items-center justify-center mx-auto shadow-[6px_6px_0_rgba(15,23,42,1)]">
                  <Zap className="w-12 h-12 text-slate-900" />
                </div>
                <div>
                  <h3 className="text-5xl font-black text-slate-900 mb-2 uppercase tracking-tighter">Ready to Start?</h3>
                  <p className="text-slate-500 font-black uppercase tracking-widest">
                    {room.teams.every((t: any) => t.players.length > 0)
                      ? "Players are in teams. Ready to play."
                      : "Waiting for players to join teams."}
                  </p>
                </div>
                <Button
                  onClick={handleStartGame}
                  disabled={!room.teams.every((t: any) => t.players.length > 0)}
                  className="h-20 px-12 text-3xl btn-success"
                >
                  ▶️ START GAME
                </Button>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="w-24 h-24 bg-blue-400 border-4 border-slate-900 rounded-full flex items-center justify-center mx-auto shadow-[6px_6px_0_rgba(15,23,42,1)] animate-bounce">
                  <Clock className="w-12 h-12 text-slate-900" />
                </div>
                <div>
                  <h3 className="text-5xl font-black text-slate-900 mb-2 uppercase tracking-tighter">Waiting for Host</h3>
                  <p className="text-slate-500 font-black uppercase tracking-widest">The host is starting the game...</p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    )
  }

  // Game finished
  if (room.gameState.phase === "finished") {
    const winner = room.teams.reduce((prev: any, current: any) => (prev.score > current.score ? prev : current))
    const isDraw = room.teams[0].score === room.teams[1].score

    return (
      <div className="min-h-screen bg-arcade-pattern flex items-center justify-center p-6 relative overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-4xl neo-card overflow-hidden bg-white"
        >
          <div className="bg-yellow-400 h-6 w-full border-b-4 border-slate-900" />
          <CardHeader className="text-center pt-12 pb-8">
            <motion.div 
              animate={{ y: [0, -20, 0], rotate: [0, 10, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="w-36 h-36 bg-yellow-400 border-4 border-slate-900 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-[8px_8px_0_rgba(15,23,42,1)]"
            >
              <Trophy className="w-20 h-20 text-slate-900" />
            </motion.div>
            <CardTitle className="text-7xl font-black text-slate-900 mb-4 tracking-tighter uppercase">
              {isDraw ? "IT'S A DRAW!" : `${winner.name.toUpperCase()} WINS!`}
            </CardTitle>
            <p className="text-slate-400 font-black uppercase tracking-[0.5em] text-lg">Game Over</p>
          </CardHeader>
          <CardContent className="px-12 pb-12">
            <div className="grid grid-cols-2 gap-8 mb-12">
              {room.teams.map((team: any) => (
                <div
                  key={team.id}
                  className={`p-10 rounded-3xl text-center border-4 border-slate-900 shadow-[6px_6px_0_rgba(15,23,42,1)] transition-all relative overflow-hidden ${
                    !isDraw && team.score === winner.score
                      ? "bg-yellow-100 scale-105"
                      : "bg-slate-100"
                  }`}
                >
                  <div className={`w-20 h-20 border-4 border-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[4px_4px_0_rgba(15,23,42,1)] ${team.id === "A" ? "bg-red-500" : "bg-blue-500"}`}>
                    <Users className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="font-black text-3xl text-slate-900 mb-2 uppercase">{team.name}</h3>
                  <p className="text-7xl font-black text-slate-900 mb-4 text-outline">{team.score}</p>
                  <div className="text-slate-500 font-black text-sm uppercase tracking-widest">{team.players.length} Players</div>
                </div>
              ))}
            </div>
            
            <div className="flex flex-wrap gap-4 justify-center">
                {onBackToLobby && (
                  <Button onClick={onBackToLobby} className="h-16 px-10 neo-btn bg-white text-slate-900 text-xl gap-3">
                    <Home className="w-6 h-6" />
                    BACK TO LOBBY
                  </Button>
                )}
                <Button onClick={onLeaveRoom} className="h-16 px-10 btn-danger text-xl gap-3">
                  <LogOut className="w-6 h-6" />
                  LEAVE GAME
                </Button>
                {isHost && (
                  <Button onClick={() => window.location.reload()} className="h-16 px-10 btn-primary text-xl gap-3">
                    🔄 PLAY AGAIN
                  </Button>
                )}
            </div>
          </CardContent>
        </motion.div>
      </div>
    )
  }

  // Active game
  const timeProgress = (room.gameState.timeLeft / 90) * 100
  const correctGuessers = room.gameState.correctGuessers || []
  const nonDrawerPlayers = room.players.filter((p: any) => p.id !== room.gameState.currentDrawer)

  return (
    <div className="bg-arcade-pattern flex flex-col overflow-hidden viewport-height w-full">
      {/* HUD Header */}
      <div className="bg-white border-b-4 border-slate-900 shadow-[0_4px_0_rgba(15,23,42,1)] p-4 flex-shrink-0 relative z-20">
        <div className="max-w-[1800px] mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
             <div className="w-14 h-14 bg-yellow-400 border-4 border-slate-900 rounded-2xl flex items-center justify-center shadow-[4px_4px_0_rgba(15,23,42,1)] transform rotate-3">
                <Paintbrush className="w-7 h-7 text-slate-900" />
             </div>
             <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">{room.name}</h1>
                <div className="flex items-center gap-2">
                   <span className="neo-badge text-[10px] bg-pink-400 text-white uppercase px-2 py-0.5 border-2 border-slate-900">Player</span>
                   <span className="text-xs font-black text-slate-700 uppercase tracking-widest">{playerName}</span>
                </div>
             </div>
          </div>

          {/* Center Status Display */}
          <div className="flex items-center gap-4 lg:gap-8 bg-slate-100 px-4 lg:px-8 py-3 rounded-2xl border-4 border-slate-900 shadow-[4px_4px_0_rgba(15,23,42,1)]">
             <div className="text-center min-w-[60px] lg:min-w-[80px]">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Current Turn</div>
                <div className={`text-lg font-black uppercase ${currentTeam?.id === "A" ? "text-red-600" : "text-blue-600"}`}>{currentTeam?.name}</div>
             </div>
             <div className="w-1 h-8 bg-slate-300 rounded-full" />
             <div className="text-center min-w-[80px]">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Time Left</div>
                <motion.div 
                  className={`text-3xl font-black font-mono ${room.gameState.timeLeft <= 10 ? "text-red-500 animate-hurry" : "text-slate-900"}`}
                >
                  {room.gameState.timeLeft}s
                </motion.div>
             </div>
             <div className="w-1 h-8 bg-slate-300 rounded-full" />
             <div className="text-center min-w-[80px]">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Round</div>
                <div className="text-lg font-black text-slate-900 uppercase">{room.gameState.round} <span className="text-slate-400">/ {room.gameState.maxRounds}</span></div>
             </div>
          </div>

          <div className="flex gap-3">
             <Button onClick={() => setIsMuted(!isMuted)} className="neo-btn bg-white w-12 h-12 p-0 rounded-2xl">
               {isMuted ? <VolumeX className="w-5 h-5 text-red-500" /> : <Volume2 className="w-5 h-5 text-green-500" />}
             </Button>
             {onBackToLobby && (
              <Button onClick={onBackToLobby} className="neo-btn bg-white px-4 h-12 rounded-2xl font-black text-slate-900 text-xs gap-2">
                <Home className="w-4 h-4" />
                BASE
              </Button>
             )}
          </div>
        </div>
      </div>

      {/* Main Battle Interface */}
      <div className="flex-1 overflow-x-hidden overflow-y-auto lg:overflow-hidden p-6 relative z-10">
        <div className="max-w-[1800px] mx-auto h-full flex flex-col lg:flex-row gap-6">
          
          {/* Left Column: Squad Intel */}
          <div className="w-full lg:w-72 grid grid-cols-2 lg:flex lg:flex-col gap-6 flex-shrink-0">
            {room.teams.map((team: any) => (
              <Card key={team.id} className="neo-card flex-1 bg-white flex flex-col overflow-hidden">
                <div className="p-4 flex justify-between items-center bg-slate-50 border-b-4 border-slate-900">
                   <h3 className={`font-black text-lg uppercase ${team.id === "A" ? "text-red-500" : "text-blue-500"}`}>{team.name}</h3>
                   <span className="text-3xl font-black text-slate-900">{team.score}</span>
                </div>
                <div className="flex-1 p-3 space-y-3 overflow-y-auto">
                   {team.players.map((player: any) => (
                      <motion.div 
                        key={player.id}
                        className={`p-3 rounded-2xl flex items-center justify-between border-4 border-slate-900 shadow-[2px_2px_0_rgba(15,23,42,1)] ${
                          player.id === room.gameState.currentDrawer
                            ? "bg-yellow-300"
                            : correctGuessers.includes(player.id)
                              ? "bg-green-300"
                              : player.id === playerId
                                ? "bg-slate-100"
                                : "bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                           <div className={`w-3 h-3 border-2 border-slate-900 rounded-full ${player.isOnline ? "bg-green-400" : "bg-slate-300"}`} />
                           <span className="text-sm font-black text-slate-900 truncate uppercase">
                              {player.name}
                              {player.id === room.gameState.currentDrawer && " 🎨"}
                           </span>
                        </div>
                        {correctGuessers.includes(player.id) && (
                          <CheckCircle className="w-5 h-5 text-slate-900" />
                        )}
                      </motion.div>
                   ))}
                </div>
              </Card>
            ))}
          </div>

          {/* Center Column: The Canvas */}
          <div className="flex-1 flex flex-col gap-6 min-h-[400px] lg:min-h-0">
            {/* Word Selection / Info Bar */}
            <AnimatePresence mode="wait">
              {isCurrentPlayerDrawer && room.gameState.wordOptions && !room.gameState.currentWord ? (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-yellow-400 border-4 border-slate-900 p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-[8px_8px_0_rgba(15,23,42,1)] z-10"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white border-4 border-slate-900 rounded-2xl flex items-center justify-center shadow-[2px_2px_0_rgba(15,23,42,1)]">
                      <Zap className="w-7 h-7 text-slate-900" />
                    </div>
                    <span className="text-slate-900 font-black uppercase tracking-widest text-lg lg:text-xl">Choose a Word to Draw:</span>
                  </div>
                  <div className="flex gap-4 flex-wrap justify-end">
                    {room.gameState.wordOptions.map((word: string) => (
                      <Button
                        key={word}
                        onClick={() => handleSelectWord(word)}
                        className="bg-white text-slate-900 border-4 border-slate-900 font-black px-8 h-14 rounded-2xl shadow-[4px_4px_0_rgba(15,23,42,1)] hover:-translate-y-1 hover:shadow-[6px_6px_0_rgba(15,23,42,1)] active:translate-y-1 active:shadow-none transition-all text-xl uppercase"
                      >
                        {word}
                      </Button>
                    ))}
                    <Button onClick={handleSkipTurn} className="neo-btn bg-slate-300 text-slate-900 h-14 px-6">
                      SKIP
                    </Button>
                  </div>
                </motion.div>
              ) : isCurrentPlayerDrawer && room.gameState.currentWord ? (
                <motion.div 
                   initial={{ opacity: 0, y: -10 }}
                   animate={{ opacity: 1, y: 0 }}
                   className="bg-cyan-300 border-4 border-slate-900 p-4 rounded-3xl flex flex-col md:flex-row items-center justify-center gap-6 shadow-[6px_6px_0_rgba(15,23,42,1)] z-10"
                >
                  <div className="text-slate-700 font-black uppercase tracking-widest text-sm">You are drawing:</div>
                  <div className="text-4xl md:text-5xl font-black text-slate-900 uppercase">{room.gameState.currentWord}</div>
                  <div className="neo-badge bg-pink-400 text-white text-[10px] tracking-widest">DRAWING PHASE</div>
                </motion.div>
              ) : !isCurrentPlayerDrawer && currentDrawer ? (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white border-4 border-slate-900 p-4 rounded-3xl flex items-center justify-center gap-4 shadow-[6px_6px_0_rgba(15,23,42,1)] z-10"
                >
                  <div className="w-10 h-10 bg-blue-400 border-4 border-slate-900 rounded-xl flex items-center justify-center">
                    <Target className="w-5 h-5 text-slate-900 animate-pulse" />
                  </div>
                  <span className="text-slate-600 font-black uppercase tracking-widest text-sm lg:text-base text-center">
                    Player <span className="text-slate-900">{currentDrawer.name}</span> is drawing...
                  </span>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <div className="flex-1 flex flex-col items-center justify-center relative min-h-[300px]">
               <TouchDrawingCanvas
                  isDrawer={isCurrentPlayerDrawer && !!room.gameState.currentWord}
                  isSelectingWord={isCurrentPlayerDrawer && !room.gameState.currentWord}
                  drawingData={room.drawingData}
                  onDrawingChange={handleDrawingChange}
                  onClearCanvas={() => {}}
                  gameStartTime={room.gameState.roundStartTime}
                />
            </div>
          </div>

          {/* Right Column: Chat/Comms */}
          <div className="w-full lg:w-[400px] flex flex-col gap-6 h-[500px] lg:h-auto flex-shrink-0">
             <EnhancedChatPanel
                messages={room.chatMessages}
                currentPlayerId={playerId}
                onSendMessage={handleSendMessage}
                isDrawer={isCurrentPlayerDrawer}
                correctGuessers={correctGuessers}
                players={room.players}
                timeLeft={room.gameState.timeLeft}
                firstCorrectGuessTime={room.gameState.firstCorrectGuessTime}
                currentWord={room.gameState.currentWord}
              />
          </div>
        </div>
      </div>
    </div>
  )
}
