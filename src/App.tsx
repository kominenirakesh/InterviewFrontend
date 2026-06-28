import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { Mic, Settings, BarChart3, ChevronRight, Sparkles } from 'lucide-react'

// Components
import SetupForm from './components/SetupForm'
import InterviewRoom from './components/InterviewRoom'
import FeedbackDashboard from './components/FeedbackDashboard'

// Types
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

interface SessionData {
  sessionId: string
  status: 'setup' | 'in_progress' | 'completed'
  overallScore?: number
  scoreCategory?: string
}

// Helper function
const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ')
}

function App() {
  const [currentView, setCurrentView] = useState<'setup' | 'interview' | 'feedback'>('setup')
  const [interviewConfig, setInterviewConfig] = useState<InterviewConfig | null>(null)
  const [sessionData, setSessionData] = useState<SessionData | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  
  const navigate = useNavigate()
  
  // Handle setup completion
  const handleSetupComplete = async (config: InterviewConfig) => {
    setInterviewConfig(config)
    setCurrentView('interview')
    navigate('/interview')
  }
  
  // Handle interview end
  const handleInterviewEnd = (sessionId: string, evaluation?: { score: number; category: string }) => {
    setSessionData({
      sessionId,
      status: 'completed',
      overallScore: evaluation?.score,
      scoreCategory: evaluation?.category
    })
    setCurrentView('feedback')
    navigate('/feedback')
  }
  
  // Handle new interview
  const handleNewInterview = () => {
    setInterviewConfig(null)
    setSessionData(null)
    setCurrentView('setup')
    navigate('/')
  }
  
  // Handle back to setup
  const handleBackToSetup = () => {
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Mic className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-white">AI Voice Interviewer</h1>
                <p className="text-xs text-slate-400">Powered by Advanced AI</p>
              </div>
            </div>
            
            <nav className="flex items-center gap-4">
              <button
                onClick={handleBackToSetup}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                  currentView === 'setup'
                    ? "bg-indigo-600 text-white"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                )}
              >
                <Settings className="w-4 h-4" />
                Setup
              </button>
              
              {sessionData?.status === 'completed' && (
                <button
                  onClick={() => navigate('/feedback')}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                    currentView === 'feedback'
                      ? "bg-indigo-600 text-white"
                      : "text-slate-300 hover:text-white hover:bg-slate-800"
                  )}
                >
                  <BarChart3 className="w-4 h-4" />
                  Results
                </button>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route
            path="/"
            element={
              currentView === 'setup' || !interviewConfig ? (
                <div className="space-y-8">
                  {/* Hero Section */}
                  <div className="text-center py-12">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-6">
                      <Sparkles className="w-4 h-4" />
                      AI-Powered Voice Interviews
                    </div>
                    <h2 className="text-4xl font-bold text-white mb-4">
                      Professional Technical Interviews
                    </h2>
                    <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                      Experience realistic voice-based technical interviews powered by advanced AI.
                      Get comprehensive feedback and evaluations instantly.
                    </p>
                  </div>

                  {/* Setup Form */}
                  <div className="max-w-3xl mx-auto">
                    <SetupForm onComplete={handleSetupComplete} />
                  </div>
                </div>
              ) : (
                <Navigate to="/interview" replace />
              )
            }
          />
          
          <Route
            path="/interview"
            element={
              interviewConfig ? (
                <InterviewRoom
                  config={interviewConfig}
                  sessionId={sessionData?.sessionId}
                  onInterviewEnd={handleInterviewEnd}
                  onConnectionChange={setIsConnected}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          
          <Route
            path="/feedback"
            element={
              sessionData?.status === 'completed' ? (
                <FeedbackDashboard
                  sessionId={sessionData.sessionId}
                  onNewInterview={handleNewInterview}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <p>AI Voice Interviewer © 2024</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                System Online
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
