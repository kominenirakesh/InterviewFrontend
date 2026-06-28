import { useState, useEffect, useRef, useCallback } from 'react'
import { 
  Mic, MicOff, Phone, PhoneOff, Volume2, VolumeX,
  Loader2, AlertCircle, CheckCircle2, MessageSquare,
  Clock, User, Zap, Pause, Play
} from 'lucide-react'
import VoiceVisualizer from './VoiceVisualizer'
import useVoiceSession from '../hooks/useVoiceSession'

// Types
interface InterviewRoomProps {
  config: InterviewConfig
  sessionId?: string
  onInterviewEnd: (sessionId: string, evaluation?: { score: number; category: string }) => void
  onConnectionChange: (connected: boolean) => void
}

interface InterviewConfig {
  candidateName: string
  candidateEmail: string
  jobTitle: string
  roleDescription: string
  requiredSkills: string[]
  coreCompetencies: string[]
  durationMinutes: number
  strictnessLevel: 'lenient' | 'medium' | 'strict'
  interviewType: string
}

// Helper
const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ')
}

type InterviewStatus = 
  | 'connecting'
  | 'ready'
  | 'interviewer_speaking'
  | 'interviewer_thinking'
  | 'interviewer_listening'
  | 'candidate_speaking'
  | 'ended'
  | 'error'

export default function InterviewRoom({ 
  config, 
  sessionId,
  onInterviewEnd,
  onConnectionChange 
}: InterviewRoomProps) {
  // State
  const [status, setStatus] = useState<InterviewStatus>('connecting')
  const [isMuted, setIsMuted] = useState(false)
  const [isAudioEnabled, setIsAudioEnabled] = useState(false)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [currentQuestion, setCurrentQuestion] = useState<string>('')
  const [messages, setMessages] = useState<Array<{ role: string; content: string; time: Date }>>([])
  const [errorMessage, setErrorMessage] = useState<string>('')
  
  // Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const audioLevelRef = useRef(0)
  const startTimeRef = useRef<Date | null>(null)
  
  // Use voice session hook
  const { 
    connect, 
    disconnect, 
    sendCandidateResponse,
    endInterview,
    isConnected,
    connectionState
  } = useVoiceSession({
    onMessage: (message) => {
      if (message.type === 'interviewer_speaking') {
        setStatus('interviewer_speaking')
        setCurrentQuestion(message.text)
        setMessages(prev => [...prev, { 
          role: 'interviewer', 
          content: message.text,
          time: new Date()
        }])
      } else if (message.type === 'status') {
        if (message.status === 'interviewer_thinking') {
          setStatus('interviewer_thinking')
        } else if (message.status === 'interviewer_listening') {
          setStatus('interviewer_listening')
        }
      } else if (message.type === 'state') {
        setMessages(prev => [...prev, ...Array(message.message_count - prev.length).fill(null).map(() => ({
          role: 'interviewer',
          content: '',
          time: new Date()
        }))])
      }
    },
    onError: (error) => {
      setErrorMessage(error)
      setStatus('error')
    },
    onClose: () => {
      onConnectionChange(false)
    }
  })

  // Connect on mount
  useEffect(() => {
    const initializeSession = async () => {
      try {
        // Request microphone access
        const stream = await navigator.mediaDevices.getUserMedia({ 
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          }
        })
        
        // Setup audio context for visualization
        audioContextRef.current = new AudioContext()
        const source = audioContextRef.current.createMediaStreamSource(stream)
        analyserRef.current = audioContextRef.current.createAnalyser()
        analyserRef.current.fftSize = 256
        source.connect(analyserRef.current)
        
        // Setup media recorder
        mediaRecorderRef.current = new MediaRecorder(stream, {
          mimeType: 'audio/webm;codecs=opus'
        })
        
        setIsAudioEnabled(true)
        
        // Initialize voice session
        if (sessionId) {
          await connect(sessionId)
        } else {
          // Setup new interview via API
          const response = await fetch('/api/interview/setup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              candidate_name: config.candidateName,
              candidate_email: config.candidateEmail,
              job_title: config.jobTitle,
              role_description: config.roleDescription,
              required_skills: config.requiredSkills,
              core_competencies: config.coreCompetencies,
              duration_minutes: config.durationMinutes,
              strictness_level: config.strictnessLevel,
              interview_type: config.interviewType
            })
          })
          
          if (!response.ok) {
            throw new Error('Failed to setup interview')
          }
          
          const data = await response.json()
          await connect(data.session_id)
        }
        
        startTimeRef.current = new Date()
        setStatus('ready')
        onConnectionChange(true)
        
      } catch (error) {
        console.error('Initialization error:', error)
        setErrorMessage('Failed to access microphone. Please ensure microphone permissions are granted.')
        setStatus('error')
      }
    }
    
    initializeSession()
    
    return () => {
      disconnect()
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  // Timer effect
  useEffect(() => {
    if (status !== 'ended' && startTimeRef.current) {
      const interval = setInterval(() => {
        const now = new Date()
        const elapsed = Math.floor((now.getTime() - startTimeRef.current!.getTime()) / 1000)
        setElapsedTime(elapsed)
        
        // Auto-end if time limit reached
        if (elapsed >= config.durationMinutes * 60) {
          handleEndInterview()
        }
      }, 1000)
      
      return () => clearInterval(interval)
    }
  }, [status, config.durationMinutes])

  // Get audio level from analyser
  useEffect(() => {
    if (!analyserRef.current || !isAudioEnabled) return
    
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
    
    const updateLevel = () => {
      if (analyserRef.current) {
        analyserRef.current.getByteFrequencyData(dataArray)
        const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length
        audioLevelRef.current = average / 255
      }
      requestAnimationFrame(updateLevel)
    }
    
    updateLevel()
  }, [isAudioEnabled])

  // Toggle mute
  const toggleMute = useCallback(() => {
    if (mediaRecorderRef.current) {
      if (isMuted) {
        mediaRecorderRef.current.resume()
      } else {
        mediaRecorderRef.current.pause()
      }
      setIsMuted(!isMuted)
    }
  }, [isMuted])

  // Send response
  const handleSendResponse = useCallback(async () => {
    // For demo, simulate a response
    const simulatedResponses = [
      "I've worked extensively with that technology in my previous role.",
      "Yes, I can elaborate on that. In my experience...",
      "That's a great question. Let me think about the best example...",
      "I encountered similar challenges and here's how I approached it...",
      "Absolutely. Here's a specific project where I applied this..."
    ]
    
    const response = simulatedResponses[Math.floor(Math.random() * simulatedResponses.length)]
    
    setStatus('candidate_speaking')
    setMessages(prev => [...prev, { 
      role: 'candidate', 
      content: response,
      time: new Date()
    }])
    
    await sendCandidateResponse(response)
  }, [sendCandidateResponse])

  // End interview
  const handleEndInterview = useCallback(async () => {
    try {
      setStatus('ended')
      
      if (sessionId) {
        const response = await fetch(`/api/interview/${sessionId}/end`, {
          method: 'POST'
        })
        
        if (response.ok) {
          const data = await response.json()
          onInterviewEnd(sessionId, {
            score: data.overall_score,
            category: data.score_category
          })
        } else {
          onInterviewEnd(sessionId)
        }
      } else {
        await endInterview()
        onInterviewEnd('demo-session')
      }
      
      disconnect()
      
    } catch (error) {
      console.error('Error ending interview:', error)
      onInterviewEnd(sessionId || 'unknown')
    }
  }, [sessionId, disconnect, endInterview, onInterviewEnd])

  // Format time
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Get status display
  const getStatusDisplay = () => {
    switch (status) {
      case 'connecting':
        return { text: 'Connecting...', color: 'text-yellow-400', icon: Loader2 }
      case 'ready':
        return { text: 'Ready to begin', color: 'text-green-400', icon: CheckCircle2 }
      case 'interviewer_speaking':
        return { text: 'Interviewer is speaking...', color: 'text-indigo-400', icon: Volume2 }
      case 'interviewer_thinking':
        return { text: 'Interviewer is thinking...', color: 'text-purple-400', icon: Loader2 }
      case 'interviewer_listening':
        return { text: 'Interviewer is listening...', color: 'text-emerald-400', icon: Mic }
      case 'candidate_speaking':
        return { text: 'Your response is being processed...', color: 'text-blue-400', icon: Mic }
      case 'ended':
        return { text: 'Interview ended', color: 'text-slate-400', icon: CheckCircle2 }
      case 'error':
        return { text: 'Connection error', color: 'text-red-400', icon: AlertCircle }
      default:
        return { text: 'Unknown', color: 'text-slate-400', icon: AlertCircle }
    }
  }

  const statusDisplay = getStatusDisplay()
  const StatusIcon = statusDisplay.icon

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Interview Header */}
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center",
              isConnected ? "bg-emerald-500/20" : "bg-red-500/20"
            )}>
              {isConnected ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              ) : (
                <AlertCircle className="w-6 h-6 text-red-400" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">{config.jobTitle}</h2>
              <p className="text-sm text-slate-400">Interview with {config.candidateName}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Timer */}
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-900/50 rounded-lg">
              <Clock className="w-4 h-4 text-slate-400" />
              <span className="text-lg font-mono text-white">
                {formatTime(elapsedTime)} / {formatTime(config.durationMinutes * 60)}
              </span>
            </div>
            
            {/* End Interview Button */}
            <button
              onClick={handleEndInterview}
              disabled={status === 'ended'}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                status === 'ended'
                  ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                  : "bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30"
              )}
            >
              <PhoneOff className="w-4 h-4" />
              End Interview
            </button>
          </div>
        </div>
      </div>

      {/* Main Interview Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Voice Visualizer Panel */}
        <div className="lg:col-span-2 bg-slate-800/50 rounded-2xl border border-slate-700/50 p-6">
          {/* Status Indicator */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-3 h-3 rounded-full",
                status === 'interviewer_speaking' || status === 'interviewer_thinking'
                  ? "bg-indigo-500 animate-pulse"
                  : status === 'interviewer_listening'
                    ? "bg-emerald-500 animate-pulse"
                    : status === 'connecting'
                      ? "bg-yellow-500 animate-pulse"
                      : status === 'error'
                        ? "bg-red-500"
                        : "bg-slate-500"
              )} />
              <span className={cn("text-sm font-medium", statusDisplay.color)}>
                {statusDisplay.text}
              </span>
              {statusDisplay.icon === Loader2 && (
                <Loader2 className={cn("w-4 h-4 animate-spin", statusDisplay.color)} />
              )}
            </div>
            
            {/* Audio Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={toggleMute}
                disabled={!isAudioEnabled}
                className={cn(
                  "p-3 rounded-xl transition-all",
                  isMuted
                    ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                    : isAudioEnabled
                      ? "bg-slate-700 text-white hover:bg-slate-600"
                      : "bg-slate-800 text-slate-500 cursor-not-allowed"
                )}
              >
                {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Visualizer */}
          <VoiceVisualizer
            isActive={isConnected && status !== 'ended'}
            isSpeaking={status === 'interviewer_speaking'}
            audioLevel={audioLevelRef.current}
          />

          {/* Current Question */}
          {currentQuestion && (
            <div className="mt-6 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                  <Zap className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-indigo-400 mb-1">Interviewer</p>
                  <p className="text-white leading-relaxed">{currentQuestion}</p>
                </div>
              </div>
            </div>
          )}

          {/* Response Input */}
          {status === 'interviewer_listening' && (
            <div className="mt-6 space-y-4">
              <p className="text-sm text-slate-400 text-center">
                Your response will be processed. Click when ready to speak.
              </p>
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={handleSendResponse}
                  className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all"
                >
                  <MessageSquare className="w-5 h-5" />
                  Send Response
                </button>
              </div>
            </div>
          )}

          {/* Error Display */}
          {status === 'error' && (
            <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-red-400">Connection Error</p>
                  <p className="text-sm text-slate-300 mt-1">{errorMessage}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Side Panel - Interview Info & Chat */}
        <div className="space-y-6">
          {/* Skills Being Tested */}
          <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-6">
            <h3 className="text-sm font-medium text-slate-300 mb-4">Skills Being Tested</h3>
            <div className="space-y-2">
              {config.requiredSkills.slice(0, 5).map((skill, i) => (
                <div 
                  key={i}
                  className="flex items-center gap-3 p-2 rounded-lg bg-slate-900/50"
                >
                  <div className="w-2 h-2 rounded-full bg-indigo-500" />
                  <span className="text-sm text-white">{skill}</span>
                </div>
              ))}
              {config.requiredSkills.length > 5 && (
                <p className="text-xs text-slate-500 mt-2">
                  +{config.requiredSkills.length - 5} more skills
                </p>
              )}
            </div>
          </div>

          {/* Interview Progress */}
          <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-6">
            <h3 className="text-sm font-medium text-slate-300 mb-4">Interview Progress</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-400">Time Elapsed</span>
                  <span className="text-white">{Math.round((elapsedTime / (config.durationMinutes * 60)) * 100)}%</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all"
                    style={{ width: `${(elapsedTime / (config.durationMinutes * 60)) * 100}%` }}
                  />
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <User className="w-4 h-4 text-slate-400" />
                <span className="text-slate-400">Strictness:</span>
                <span className="text-white capitalize">{config.strictnessLevel}</span>
              </div>
            </div>
          </div>

          {/* Recent Messages */}
          <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-6 max-h-64 overflow-y-auto">
            <h3 className="text-sm font-medium text-slate-300 mb-4">Conversation</h3>
            <div className="space-y-3">
              {messages.slice(-5).map((msg, i) => (
                <div 
                  key={i}
                  className={cn(
                    "p-3 rounded-lg text-sm",
                    msg.role === 'interviewer'
                      ? "bg-indigo-500/10 text-indigo-200"
                      : "bg-slate-900/50 text-slate-300"
                  )}
                >
                  <span className="font-medium text-xs text-slate-500 block mb-1">
                    {msg.role === 'interviewer' ? 'Interviewer' : 'You'}
                  </span>
                  {msg.content || <span className="text-slate-600 italic">...</span>}
                </div>
              ))}
              {messages.length === 0 && (
                <p className="text-sm text-slate-500 text-center py-4">
                  No messages yet
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-4">
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={toggleMute}
            disabled={!isAudioEnabled}
            className={cn(
              "p-4 rounded-full transition-all",
              isMuted
                ? "bg-red-500/20 text-red-400 hover:bg-red-500/30 border-2 border-red-500"
                : isAudioEnabled
                  ? "bg-slate-700 text-white hover:bg-slate-600"
                  : "bg-slate-800 text-slate-500 cursor-not-allowed"
            )}
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>
          
          <button
            onClick={handleSendResponse}
            disabled={status !== 'interviewer_listening'}
            className={cn(
              "p-4 rounded-full transition-all",
              status === 'interviewer_listening'
                ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                : "bg-slate-700 text-slate-500 cursor-not-allowed"
            )}
          >
            <MessageSquare className="w-6 h-6" />
          </button>
          
          <button
            onClick={handleEndInterview}
            disabled={status === 'ended'}
            className={cn(
              "p-4 rounded-full transition-all",
              status === 'ended'
                ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                : "bg-red-500 hover:bg-red-600 text-white"
            )}
          >
            <PhoneOff className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  )
}
