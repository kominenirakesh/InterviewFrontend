import { useState, useEffect } from 'react'
import { 
  Star, TrendingUp, AlertTriangle, CheckCircle2, MessageSquare,
  Target, Clock, User, Briefcase, ChevronDown, ChevronUp,
  RefreshCw, BarChart3, Award, Zap, ArrowLeft, Download, Share2
} from 'lucide-react'

// Types
interface FeedbackDashboardProps {
  sessionId: string
  onNewInterview: () => void
}

interface EvaluationData {
  overall_score: number
  score_category: string
  technical_skills_score: number
  communication_score: number
  problem_solving_score: number
  culture_fit_score: number
  strengths: string[]
  weaknesses: string[]
  technical_mistakes: Array<{
    topic: string
    mistake: string
    correct_answer: string
    severity: string
    question_asked: string
    candidate_response: string
    explanation: string
  }>
  communication_gaps: Array<{
    gap_type: string
    description: string
    example: string
    recommendation: string
  }>
  recommendations: string[]
  topics_covered: string[]
  topics_missed: string[]
  executive_summary: string
  detailed_feedback: string
}

// Helper
const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ')
}

const getScoreColor = (score: number): string => {
  if (score >= 85) return 'text-emerald-400'
  if (score >= 70) return 'text-green-400'
  if (score >= 55) return 'text-yellow-400'
  if (score >= 40) return 'text-orange-400'
  return 'text-red-400'
}

const getScoreBgColor = (score: number): string => {
  if (score >= 85) return 'bg-emerald-500/20'
  if (score >= 70) return 'bg-green-500/20'
  if (score >= 55) return 'bg-yellow-500/20'
  if (score >= 40) return 'bg-orange-500/20'
  return 'bg-red-500/20'
}

const getCategoryLabel = (category: string): string => {
  const labels: Record<string, string> = {
    exceptional: 'Exceptional',
    strong: 'Strong',
    adequate: 'Adequate',
    needs_improvement: 'Needs Improvement',
    unsatisfactory: 'Unsatisfactory'
  }
  return labels[category] || category
}

const getSeverityColor = (severity: string): string => {
  switch (severity) {
    case 'major': return 'bg-red-500/20 text-red-400 border-red-500/30'
    case 'moderate': return 'bg-orange-500/20 text-orange-400 border-orange-500/30'
    case 'minor': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
    default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30'
  }
}

export default function FeedbackDashboard({ sessionId, onNewInterview }: FeedbackDashboardProps) {
  const [evaluation, setEvaluation] = useState<EvaluationData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    technical: true,
    communication: true,
    mistakes: false,
    strengths: false,
    recommendations: false
  })

  // Fetch evaluation data
  useEffect(() => {
    const fetchEvaluation = async () => {
      try {
        setIsLoading(true)
        const response = await fetch(`/api/evaluation/${sessionId}`)
        
        if (!response.ok) {
          throw new Error('Failed to load evaluation')
        }
        
        const data = await response.json()
        setEvaluation(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
        // Set demo data for display
        setEvaluation(getDemoEvaluation())
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchEvaluation()
  }, [sessionId])

  // Toggle section
  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  // Demo evaluation data
  const getDemoEvaluation = (): EvaluationData => ({
    overall_score: 78,
    score_category: 'strong',
    technical_skills_score: 82,
    communication_score: 75,
    problem_solving_score: 80,
    culture_fit_score: 72,
    strengths: [
      'Strong understanding of system design principles and architectural patterns',
      'Excellent communication skills with clear articulation of technical concepts',
      'Good problem-solving approach with systematic breakdown of complex issues',
      'Demonstrated practical experience with cloud technologies and distributed systems',
      'Shows initiative in discussing optimization strategies and performance considerations'
    ],
    weaknesses: [
      'Limited depth in database optimization and query performance tuning',
      'Could benefit from more experience with container orchestration at scale',
      'Needs to strengthen knowledge of security best practices in cloud environments',
      'Occasionally jumped to solutions without fully considering edge cases'
    ],
    technical_mistakes: [
      {
        topic: 'Database Design',
        mistake: 'Suggested using a single database for all microservices without clear justification',
        correct_answer: 'Should have discussed database-per-service pattern or appropriate data partitioning strategies',
        severity: 'moderate',
        question_asked: 'How would you approach data management in a microservices architecture?',
        candidate_response: 'I would use a single shared database to ensure consistency and simplify operations',
        explanation: 'While shared databases can work in some scenarios, microservices typically benefit from service-specific data stores to enable independent scaling and deployment.'
      },
      {
        topic: 'Security',
        mistake: 'Did not mention input validation or SQL injection prevention in API implementation',
        correct_answer: 'Should always include input sanitization, parameterized queries, and security headers',
        severity: 'major',
        question_asked: 'What security considerations would you keep in mind when building a web API?',
        candidate_response: 'I would use authentication tokens and HTTPS for secure communication',
        explanation: 'While authentication and encryption are important, overlooking input validation creates significant vulnerability to injection attacks.'
      }
    ],
    communication_gaps: [
      {
        gap_type: 'incomplete',
        description: 'Sometimes provided incomplete answers when asked to elaborate',
        example: 'When asked about debugging strategies, answered "I use logs" without expanding',
        recommendation: 'Practice the STAR method for behavioral questions: Situation, Task, Action, Result'
      }
    ],
    recommendations: [
      'Strengthen database optimization skills through hands-on practice with query analysis tools',
      'Study container orchestration best practices using Kubernetes documentation and labs',
      'Review OWASP security guidelines and implement security checklist for API development',
      'Practice explaining technical concepts to different audiences to improve clarity',
      'Consider obtaining AWS or GCP certification to formalize cloud knowledge'
    ],
    topics_covered: [
      'System Design',
      'Database Design',
      'API Development',
      'Cloud Technologies',
      'Security',
      'Testing'
    ],
    topics_missed: [
      'Performance Optimization',
      'Monitoring & Observability'
    ],
    executive_summary: 'The candidate demonstrated solid technical fundamentals with strong problem-solving abilities. Communication skills are good with room for improvement in articulating complex concepts. Areas for development include database optimization and security practices.',
    detailed_feedback: 'Overall, this candidate shows promise for the role. They have a good grasp of system design principles and demonstrated practical experience with modern technologies. The main areas for improvement are in database optimization and security considerations. With focused development, they could become a strong contributor to the team.'
  })

  // Loading state
  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto py-12">
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
          <p className="text-slate-400">Loading evaluation...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error && !evaluation) {
    return (
      <div className="max-w-5xl mx-auto py-12">
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-center">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Failed to Load Evaluation</h3>
          <p className="text-slate-400 mb-4">{error}</p>
          <button
            onClick={onNewInterview}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all"
          >
            Start New Interview
          </button>
        </div>
      </div>
    )
  }

  if (!evaluation) return null

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onNewInterview}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Setup
        </button>
        
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm transition-all">
            <Download className="w-4 h-4" />
            Export PDF
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm transition-all">
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>
      </div>

      {/* Overall Score Card */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 rounded-2xl border border-slate-700/50 p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            {/* Score Circle */}
            <div className="relative">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-slate-700"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${(evaluation.overall_score / 100) * 352} 352`}
                  className={getScoreColor(evaluation.overall_score)}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <span className={`text-4xl font-bold ${getScoreColor(evaluation.overall_score)}`}>
                    {evaluation.overall_score}
                  </span>
                  <span className="text-lg text-slate-400">/100</span>
                </div>
              </div>
            </div>
            
            {/* Score Info */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Award className="w-5 h-5 text-indigo-400" />
                <span className="text-sm text-slate-400">Overall Score</span>
              </div>
              <h2 className={`text-2xl font-bold ${getScoreColor(evaluation.overall_score)}`}>
                {getCategoryLabel(evaluation.score_category)}
              </h2>
              <p className="text-sm text-slate-400 mt-2 max-w-md">
                {evaluation.executive_summary}
              </p>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-col gap-3">
            <button
              onClick={onNewInterview}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              New Interview
            </button>
          </div>
        </div>
      </div>

      {/* Detailed Scores */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Technical Skills', score: evaluation.technical_skills_score, icon: Target },
          { label: 'Communication', score: evaluation.communication_score, icon: MessageSquare },
          { label: 'Problem Solving', score: evaluation.problem_solving_score, icon: Zap },
          { label: 'Culture Fit', score: evaluation.culture_fit_score, icon: User }
        ].map((item, i) => (
          <div 
            key={i}
            className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", getScoreBgColor(item.score))}>
                <item.icon className={cn("w-5 h-5", getScoreColor(item.score))} />
              </div>
              <span className="text-sm font-medium text-slate-400">{item.label}</span>
            </div>
            <div className="flex items-end gap-2">
              <span className={cn("text-3xl font-bold", getScoreColor(item.score))}>
                {item.score}
              </span>
              <span className="text-sm text-slate-500 mb-1">/100</span>
            </div>
            <div className="mt-3 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div 
                className={cn("h-full transition-all", getScoreBgColor(item.score).replace('/20', ''))}
                style={{ width: `${item.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 overflow-hidden">
          <button
            onClick={() => toggleSection('strengths')}
            className="w-full flex items-center justify-between p-6 hover:bg-slate-700/20 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold text-white">Strengths</h3>
                <p className="text-sm text-slate-400">{evaluation.strengths.length} areas identified</p>
              </div>
            </div>
            {expandedSections.strengths ? (
              <ChevronUp className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            )}
          </button>
          
          {expandedSections.strengths && (
            <div className="px-6 pb-6 space-y-3">
              {evaluation.strengths.map((strength, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-slate-300">{strength}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Weaknesses */}
        <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 overflow-hidden">
          <button
            onClick={() => toggleSection('weaknesses')}
            className="w-full flex items-center justify-between p-6 hover:bg-slate-700/20 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-orange-400" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold text-white">Areas for Improvement</h3>
                <p className="text-sm text-slate-400">{evaluation.weaknesses.length} areas identified</p>
              </div>
            </div>
            {expandedSections.weaknesses ? (
              <ChevronUp className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            )}
          </button>
          
          {expandedSections.weaknesses && (
            <div className="px-6 pb-6 space-y-3">
              {evaluation.weaknesses.map((weakness, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-orange-500/5 rounded-lg border border-orange-500/10">
                  <AlertTriangle className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-slate-300">{weakness}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Technical Mistakes */}
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 overflow-hidden">
        <button
          onClick={() => toggleSection('mistakes')}
          className="w-full flex items-center justify-between p-6 hover:bg-slate-700/20 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-400" />
            </div>
            <div className="text-left">
              <h3 className="text-lg font-semibold text-white">Technical Mistakes</h3>
              <p className="text-sm text-slate-400">{evaluation.technical_mistakes.length} mistakes identified</p>
            </div>
          </div>
          {expandedSections.mistakes ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </button>
        
        {expandedSections.mistakes && (
          <div className="px-6 pb-6 space-y-4">
            {evaluation.technical_mistakes.map((mistake, i) => (
              <div 
                key={i}
                className="p-4 bg-slate-900/50 rounded-xl border border-slate-700/50 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 rounded text-xs font-medium bg-indigo-500/20 text-indigo-300">
                      {mistake.topic}
                    </span>
                    <span className={cn(
                      "px-2 py-1 rounded text-xs font-medium border",
                      getSeverityColor(mistake.severity)
                    )}>
                      {mistake.severity}
                    </span>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-red-400 mb-1">Mistake:</p>
                  <p className="text-sm text-slate-300">{mistake.mistake}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-emerald-400 mb-1">Correction:</p>
                  <p className="text-sm text-slate-300">{mistake.correct_answer}</p>
                </div>
                
                <div className="pt-2 border-t border-slate-700/50">
                  <p className="text-xs text-slate-500">
                    <span className="font-medium text-slate-400">Question:</span> {mistake.question_asked}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    <span className="font-medium text-slate-400">Response:</span> {mistake.candidate_response}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recommendations */}
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 overflow-hidden">
        <button
          onClick={() => toggleSection('recommendations')}
          className="w-full flex items-center justify-between p-6 hover:bg-slate-700/20 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="text-left">
              <h3 className="text-lg font-semibold text-white">Recommendations</h3>
              <p className="text-sm text-slate-400">{evaluation.recommendations.length} actionable items</p>
            </div>
          </div>
          {expandedSections.recommendations ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </button>
        
        {expandedSections.recommendations && (
          <div className="px-6 pb-6">
            <div className="space-y-3">
              {evaluation.recommendations.map((rec, i) => (
                <div key={i} className="flex items-start gap-4 p-4 bg-slate-900/50 rounded-xl border border-slate-700/50">
                  <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-indigo-400">{i + 1}</span>
                  </div>
                  <p className="text-sm text-slate-300 pt-1">{rec}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Topic Coverage */}
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Topic Coverage</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-emerald-400 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Topics Covered
            </h4>
            <div className="flex flex-wrap gap-2">
              {evaluation.topics_covered.map((topic, i) => (
                <span 
                  key={i}
                  className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-sm"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-orange-400 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Topics Missed
            </h4>
            <div className="flex flex-wrap gap-2">
              {evaluation.topics_missed.length > 0 ? evaluation.topics_missed.map((topic, i) => (
                <span 
                  key={i}
                  className="px-3 py-1 bg-orange-500/20 text-orange-300 rounded-full text-sm"
                >
                  {topic}
                </span>
              )) : (
                <span className="text-sm text-slate-500">All topics were covered</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Feedback */}
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Detailed Feedback</h3>
        <div className="prose prose-invert prose-sm max-w-none">
          <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
            {evaluation.detailed_feedback}
          </p>
        </div>
      </div>
    </div>
  )
}
