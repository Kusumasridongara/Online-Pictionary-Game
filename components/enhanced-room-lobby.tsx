"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, Play, Clock, Trophy, Plus, LogIn, RefreshCw, Crown } from "lucide-react"
import { createGameRoom, joinGameRoom, getAvailableRooms } from "../actions/game-actions"
import { motion, AnimatePresence } from "framer-motion"

interface RoomLobbyProps {
  playerId: string
  playerName: string
  onJoinRoom: (roomId: string) => void
}

export function EnhancedRoomLobby({ playerId, playerName, onJoinRoom }: RoomLobbyProps) {
  const [roomName, setRoomName] = useState("")
  const [joinRoomId, setJoinRoomId] = useState("")
  const [availableRooms, setAvailableRooms] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const loadRooms = async () => {
    setIsRefreshing(true)
    const result = await getAvailableRooms()
    if (result.success) {
      setAvailableRooms(result.rooms)
    }
    setTimeout(() => setIsRefreshing(false), 500)
  }

  useEffect(() => {
    loadRooms()
    const interval = setInterval(loadRooms, 3000)
    return () => clearInterval(interval)
  }, [])

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!roomName.trim()) return

    setLoading(true)
    const result = await createGameRoom(roomName.trim(), playerId, playerName)
    setLoading(false)

    if (result.success) {
      onJoinRoom(result.room.id)
    } else {
      alert(result.error)
    }
  }

  const handleJoinRoom = async (roomId: string, teamId: "A" | "B" = "A") => {
    setLoading(true)
    const result = await joinGameRoom(roomId, playerId, playerName, teamId)
    setLoading(false)

    if (result.success) {
      onJoinRoom(roomId)
    } else {
      alert(result.error)
    }
  }

  const handleJoinRoomById = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!joinRoomId.trim()) return
    await handleJoinRoom(joinRoomId.trim().toUpperCase())
  }

  return (
    <div className="min-h-screen bg-arcade-pattern p-6 relative overflow-hidden">
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12 pt-8"
        >
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="inline-flex items-center justify-center w-24 h-24 bg-yellow-400 border-4 border-slate-900 rounded-3xl mb-6 shadow-[6px_6px_0_rgba(15,23,42,1)]"
          >
            <Trophy className="w-12 h-12 text-slate-900" />
          </motion.div>
          <h1 className="text-6xl font-black text-white text-outline mb-4">LOBBY</h1>
          <div className="flex items-center justify-center gap-4">
             <div className="neo-badge bg-pink-400 text-white flex items-center gap-2">
               <span className="text-xs uppercase tracking-widest opacity-80">Player:</span>
               <span className="font-black text-sm">{playerName}</span>
             </div>
             <div className="neo-badge bg-cyan-400 text-slate-900 flex items-center gap-2">
               <span className="text-xs uppercase tracking-widest opacity-80">Status:</span>
               <span className="font-black text-sm">READY</span>
             </div>
          </div>
        </motion.div>

        {/* Action Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Create Room */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="neo-card h-full transition-all duration-500 bg-yellow-300">
              <CardHeader className="text-center pb-6">
                <div className="w-16 h-16 bg-white border-4 border-slate-900 shadow-[4px_4px_0_rgba(15,23,42,1)] rounded-2xl flex items-center justify-center mx-auto mb-4 hover:scale-110 transition-transform">
                  <Plus className="w-8 h-8 text-slate-900" />
                </div>
                <CardTitle className="text-3xl font-black text-slate-900">CREATE ROOM</CardTitle>
                <p className="text-slate-700 font-bold uppercase text-sm tracking-widest">Start a new game room</p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateRoom} className="space-y-6">
                  <div className="relative">
                    <Input
                      value={roomName}
                      onChange={(e) => setRoomName(e.target.value)}
                      placeholder="Room Name (e.g. Party Room)"
                      maxLength={30}
                      className="h-14 bg-white border-4 border-slate-900 text-slate-900 placeholder:text-slate-400 text-lg font-bold rounded-2xl focus-visible:ring-0 focus-visible:border-purple-500 shadow-[4px_4px_0_rgba(15,23,42,1)]"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={!roomName.trim() || loading}
                    className="w-full h-16 text-xl btn-success"
                  >
                    {loading ? "CREATING..." : "✨ CREATE ROOM"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          {/* Join by Room ID */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="neo-card h-full transition-all duration-500 bg-cyan-300">
              <CardHeader className="text-center pb-6">
                <div className="w-16 h-16 bg-white border-4 border-slate-900 shadow-[4px_4px_0_rgba(15,23,42,1)] rounded-2xl flex items-center justify-center mx-auto mb-4 hover:scale-110 transition-transform">
                  <LogIn className="w-8 h-8 text-slate-900" />
                </div>
                <CardTitle className="text-3xl font-black text-slate-900">JOIN ROOM</CardTitle>
                <p className="text-slate-700 font-bold uppercase text-sm tracking-widest">Join an existing game</p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleJoinRoomById} className="space-y-6">
                  <div className="relative">
                    <Input
                      value={joinRoomId}
                      onChange={(e) => setJoinRoomId(e.target.value.toUpperCase())}
                      placeholder="Room Code"
                      maxLength={6}
                      className="h-14 bg-white border-4 border-slate-900 text-slate-900 placeholder:text-slate-400 text-xl font-black rounded-2xl text-center font-mono focus-visible:ring-0 focus-visible:border-pink-500 shadow-[4px_4px_0_rgba(15,23,42,1)]"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={!joinRoomId.trim() || loading}
                    className="w-full h-16 text-xl btn-danger"
                  >
                    {loading ? "JOINING..." : "🎯 JOIN GAME"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Available Rooms */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="neo-card overflow-hidden bg-white">
            <CardHeader className="border-b-4 border-slate-900 bg-slate-100 px-8 py-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-pink-400 border-4 border-slate-900 rounded-2xl flex items-center justify-center shadow-[4px_4px_0_rgba(15,23,42,1)]">
                    <Users className="w-6 h-6 text-slate-900" />
                  </div>
                  <div>
                    <CardTitle className="text-3xl font-black text-slate-900">AVAILABLE ROOMS</CardTitle>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Public games you can join</p>
                  </div>
                </div>
                <Button 
                  onClick={loadRooms} 
                  className="h-12 px-6 btn-primary"
                >
                  <RefreshCw className={`w-5 h-5 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
                  SYNC DATA
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-8 bg-slate-50">
              <AnimatePresence mode="popLayout">
                {availableRooms.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center py-20"
                  >
                    <div className="w-20 h-20 bg-slate-200 border-4 border-slate-300 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Users className="w-10 h-10 text-slate-400" />
                    </div>
                    <p className="text-slate-600 text-xl font-black mb-2 uppercase">NO ROOMS FOUND</p>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">Create a room to start playing</p>
                  </motion.div>
                ) : (
                  <div className="grid gap-6">
                    {availableRooms.map((room, index) => (
                      <motion.div
                        key={room.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex flex-col md:flex-row items-center justify-between p-6 bg-white rounded-3xl border-4 border-slate-900 shadow-[4px_4px_0_rgba(15,23,42,1)] hover:shadow-[6px_6px_0_rgba(15,23,42,1)] hover:-translate-y-1 transition-all group"
                      >
                        <div className="flex items-center gap-6 w-full md:w-auto mb-6 md:mb-0">
                          <div className="w-16 h-16 bg-yellow-400 border-4 border-slate-900 rounded-2xl flex items-center justify-center shadow-[4px_4px_0_rgba(15,23,42,1)] group-hover:rotate-12 transition-transform">
                            <span className="text-slate-900 font-black text-3xl">{room.name.charAt(0).toUpperCase()}</span>
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                              <h3 className="text-2xl font-black text-slate-900 uppercase">{room.name}</h3>
                              <Badge className="bg-pink-400 text-white border-2 border-slate-900 font-black uppercase tracking-widest text-[10px]">
                                {room.phase}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-slate-600">
                              <span className="flex items-center gap-2 font-bold text-sm uppercase tracking-widest">
                                <Users className="w-4 h-4" />
                                {room.playerCount} PLAYERS
                              </span>
                              <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                              <span className="font-mono font-black text-sm tracking-widest text-slate-500">
                                #{room.id}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-4 w-full md:w-auto">
                          <Button
                            onClick={() => handleJoinRoom(room.id, "A")}
                            disabled={!room.isJoinable || loading}
                            className="flex-1 md:flex-none h-14 px-8 neo-btn bg-red-500 text-white hover:bg-red-400"
                          >
                            TEAM RED
                          </Button>
                          <Button
                            onClick={() => handleJoinRoom(room.id, "B")}
                            disabled={!room.isJoinable || loading}
                            className="flex-1 md:flex-none h-14 px-8 neo-btn bg-blue-500 text-white hover:bg-blue-400"
                          >
                            TEAM BLUE
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
