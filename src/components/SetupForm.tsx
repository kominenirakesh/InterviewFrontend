import { useState } from 'react'
import { 
  User, Briefcase, Clock, Shield, Plus, X, ChevronRight, 
  Mic, Sparkles, CheckCircle2, AlertCircle
} from 'lucide-react'

// Types
interface SetupFormProps {
  onComplete: (config: InterviewConfig) => void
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

const STRICTNESS_OPTIONS = [
  { value: 'lenient', label: 'Lenient', description: 'Gentle probing, benefit of doubt' },
  { value: 'medium', label: 'Medium', description: 'Standard evaluation, fair challenge' },
  { value: 'strict', label: 'Strict', description: 'Thorough probing, high standards' },
] as const

const INTERVIEW_TYPES = [
  { value: 'technical', label: 'Technical', description: 'Focus on technical skills' },
  { value: 'behavioral', label: 'Behavioral', description: 'Focus on soft skills and culture fit' },
  { value: 'mixed', label: 'Mixed', description: 'Both technical and behavioral' },
] as const

const DURATION_OPTIONS = [
  { value: 15, label: '15 min', description: 'Quick interview' },
  { value: 30, label: '30 min', description: 'Standard interview' },
  { value: 45, label: '45 min', description: 'Extended interview' },
  { value: 60, label: '60 min', description: 'Comprehensive interview' },
] as const

export default function SetupForm({ onComplete }: SetupFormProps) {
  // Form state
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState<Omit<InterviewConfig, 'requiredSkills' | 'coreCompetencies'> & { requiredSkills: string; coreCompetencies: string }>({
    candidateName: '',
    candidateEmail: '',
    jobTitle: '',
    roleDescription: '',
    requiredSkills: '',
    coreCompetencies: '',
    durationMinutes: 30,
    strictnessLevel: 'medium',
    interviewType: 'technical',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Validation
  const validateStep = (currentStep: number): boolean => {
    const newErrors: Record<string, string> = {}
    
    if (currentStep === 1) {
      if (!formData.candidateName.trim()) {
        newErrors.candidateName = 'Candidate name is required'
      }
      if (!formData.jobTitle.trim()) {
        newErrors.jobTitle = 'Job title is required'
      }
    }
    
    if (currentStep === 2) {
      if (!formData.roleDescription.trim() || formData.roleDescription.length < 20) {
        newErrors.roleDescription = 'Please provide a more detailed role description (at least 20 characters)'
      }
      const skills = formData.requiredSkills.split(',').map(s => s.trim()).filter(Boolean)
      if (skills.length === 0) {
        newErrors.requiredSkills = 'Please add at least one required skill'
      }
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Handle input change
  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  // Handle next step
  const handleNext = () => {
    if (validateStep(step)) {
      setStep(prev => Math.min(prev + 1, 3))
    }
  }

  // Handle previous step
  const handleBack = () => {
    setStep(prev => Math.max(prev - 1, 1))
  }

  // Handle submit
  const handleSubmit = () => {
    if (!validateStep(2)) return
    
    setIsSubmitting(true)
    
    const config: InterviewConfig = {
      candidateName: formData.candidateName.trim(),
      candidateEmail: formData.candidateEmail.trim(),
      jobTitle: formData.jobTitle.trim(),
      roleDescription: formData.roleDescription.trim(),
      requiredSkills: formData.requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
      coreCompetencies: formData.coreCompetencies.split(',').map(s => s.trim()).filter(Boolean),
      durationMinutes: formData.durationMinutes,
      strictnessLevel: formData.strictnessLevel,
      interviewType: formData.interviewType,
    }
    
    // Simulate brief loading
    setTimeout(() => {
      setIsSubmitting(false)
      onComplete(config)
    }, 500)
  }

  return (
    <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 overflow-hidden">
      {/* Progress Bar */}
      <div className="bg-slate-900/50 px-6 py-4 border-b border-slate-700/50">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-300">Step {step} of 3</span>
          <span className="text-sm text-slate-400">
            {step === 1 && 'Candidate & Position'}
            {step === 2 && 'Role Details & Skills'}
            {step === 3 && 'Interview Settings'}
          </span>
        </div>
        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500 ease-out"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </div>

      {/* Form Content */}
      <div className="p-6 space-y-6">
        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                <User className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Candidate Information</h3>
                <p className="text-sm text-slate-400">Enter candidate and position details</p>
              </div>
            </div>

            {/* Candidate Name */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Candidate Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={formData.candidateName}
                onChange={(e) => handleChange('candidateName', e.target.value)}
                placeholder="John Smith"
                className={cn(
                  "w-full px-4 py-3 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500",
                  "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent",
                  "transition-all",
                  errors.candidateName ? "border-red-500" : "border-slate-600"
                )}
              />
              {errors.candidateName && (
                <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.candidateName}
                </p>
              )}
            </div>

            {/* Candidate Email */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Candidate Email <span className="text-slate-500">(Optional)</span>
              </label>
              <input
                type="email"
                value={formData.candidateEmail}
                onChange={(e) => handleChange('candidateEmail', e.target.value)}
                placeholder="john.smith@email.com"
                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Job Title */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Job Title <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={formData.jobTitle}
                onChange={(e) => handleChange('jobTitle', e.target.value)}
                placeholder="Senior Software Engineer"
                className={cn(
                  "w-full px-4 py-3 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500",
                  "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent",
                  "transition-all",
                  errors.jobTitle ? "border-red-500" : "border-slate-600"
                )}
              />
              {errors.jobTitle && (
                <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.jobTitle}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Role Details */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Role Requirements</h3>
                <p className="text-sm text-slate-400">Define the role and required skills</p>
              </div>
            </div>

            {/* Role Description */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Role Description <span className="text-red-400">*</span>
              </label>
              <textarea
                value={formData.roleDescription}
                onChange={(e) => handleChange('roleDescription', e.target.value)}
                placeholder="Describe the role responsibilities, expectations, and key requirements..."
                rows={4}
                className={cn(
                  "w-full px-4 py-3 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500",
                  "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent",
                  "resize-none transition-all",
                  errors.roleDescription ? "border-red-500" : "border-slate-600"
                )}
              />
              {errors.roleDescription && (
                <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.roleDescription}
                </p>
              )}
              <p className="mt-2 text-xs text-slate-500">
                {formData.roleDescription.length}/500 characters (minimum 20)
              </p>
            </div>

            {/* Required Skills */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Required Technical Skills <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={formData.requiredSkills}
                onChange={(e) => handleChange('requiredSkills', e.target.value)}
                placeholder="Python, React, AWS, PostgreSQL (comma-separated)"
                className={cn(
                  "w-full px-4 py-3 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500",
                  "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent",
                  "transition-all",
                  errors.requiredSkills ? "border-red-500" : "border-slate-600"
                )}
              />
              {errors.requiredSkills && (
                <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.requiredSkills}
                </p>
              )}
              <p className="mt-2 text-xs text-slate-500">
                Separate multiple skills with commas
              </p>
              
              {/* Skill Preview */}
              {formData.requiredSkills && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {formData.requiredSkills.split(',').map(s => s.trim()).filter(Boolean).map((skill, i) => (
                    <span 
                      key={i}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-sm"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Core Competencies */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Core Competencies <span className="text-slate-500">(Optional)</span>
              </label>
              <input
                type="text"
                value={formData.coreCompetencies}
                onChange={(e) => handleChange('coreCompetencies', e.target.value)}
                placeholder="Leadership, Communication, Problem-solving (comma-separated)"
                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
              <p className="mt-2 text-xs text-slate-500">
                Soft skills and behavioral competencies to evaluate
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Interview Settings */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <Clock className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Interview Settings</h3>
                <p className="text-sm text-slate-400">Configure interview parameters</p>
              </div>
            </div>

            {/* Duration */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Interview Duration
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {DURATION_OPTIONS.map(option => (
                  <button
                    key={option.value}
                    onClick={() => handleChange('durationMinutes', option.value)}
                    className={cn(
                      "p-4 rounded-xl border text-center transition-all",
                      formData.durationMinutes === option.value
                        ? "bg-indigo-500/20 border-indigo-500 text-white"
                        : "bg-slate-900/50 border-slate-600 text-slate-300 hover:border-slate-500"
                    )}
                  >
                    <div className="text-lg font-semibold">{option.label}</div>
                    <div className="text-xs text-slate-400 mt-1">{option.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Interview Type */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Interview Type
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {INTERVIEW_TYPES.map(option => (
                  <button
                    key={option.value}
                    onClick={() => handleChange('interviewType', option.value)}
                    className={cn(
                      "p-4 rounded-xl border text-left transition-all",
                      formData.interviewType === option.value
                        ? "bg-indigo-500/20 border-indigo-500 text-white"
                        : "bg-slate-900/50 border-slate-600 text-slate-300 hover:border-slate-500"
                    )}
                  >
                    <div className="text-sm font-medium">{option.label}</div>
                    <div className="text-xs text-slate-400 mt-1">{option.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Strictness Level */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Evaluation Strictness
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {STRICTNESS_OPTIONS.map(option => (
                  <button
                    key={option.value}
                    onClick={() => handleChange('strictnessLevel', option.value)}
                    className={cn(
                      "p-4 rounded-xl border text-left transition-all",
                      formData.strictnessLevel === option.value
                        ? "bg-indigo-500/20 border-indigo-500 text-white"
                        : "bg-slate-900/50 border-slate-600 text-slate-300 hover:border-slate-500"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      <span className="text-sm font-medium">{option.label}</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-2">{option.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/50">
              <h4 className="text-sm font-medium text-slate-300 mb-3">Interview Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Candidate:</span>
                  <span className="text-white">{formData.candidateName || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Position:</span>
                  <span className="text-white">{formData.jobTitle || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Duration:</span>
                  <span className="text-white">{formData.durationMinutes} minutes</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Skills:</span>
                  <span className="text-white">{formData.requiredSkills.split(',').filter(s => s.trim()).length} items</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-4 bg-slate-900/50 border-t border-slate-700/50 flex items-center justify-between">
        <button
          onClick={handleBack}
          disabled={step === 1}
          className={cn(
            "px-6 py-2 rounded-lg text-sm font-medium transition-all",
            step === 1
              ? "text-slate-600 cursor-not-allowed"
              : "text-slate-300 hover:text-white hover:bg-slate-800"
          )}
        >
          Back
        </button>
        
        {step < 3 ? (
          <button
            onClick={handleNext}
            className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-all"
          >
            Next Step
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={cn(
              "flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-medium transition-all",
              isSubmitting
                ? "bg-indigo-600/50 cursor-wait"
                : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white"
            )}
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Starting...
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                Start Interview
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
