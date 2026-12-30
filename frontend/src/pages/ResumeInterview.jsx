
import './ResumeInterview.css'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  UploadCloud,
  FileText,
  Settings2,
  GraduationCap,
  ListOrdered,
  MessageSquare,
  Sparkles,
  ArrowLeft,
  Trash2,
} from 'lucide-react'
import API_BASE_URL from '../config/api'

function ResumeInterview() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [resume, setResume] = useState(null)
  const [difficulty, setDifficulty] = useState('Beginner')
  const [questionCount, setQuestionCount] = useState('5')
  const [interactionMode, setInteractionMode] = useState('text')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleFileChange(event) {
    const file = event.target.files[0]

    if (!file) return

    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]

    if (!allowedTypes.includes(file.type)) {
      setError('Please upload a PDF or DOCX file.')
      event.target.value = ''
      return
    }

    setError('')
    setResume(file)
  }

  function handleRemoveResume() {
    setResume(null)
    setError('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!resume) {
      setError('Please upload your resume first.')
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      const formData = new FormData()

      formData.append('resume', resume)
      formData.append('difficulty', difficulty)
      formData.append('questionCount', questionCount)
      formData.append('interactionMode', interactionMode)

      const response = await fetch(
        `${API_BASE_URL}/api/interview/resume-questions`,
        {
          method: 'POST',
          credentials: 'include',
          body: formData,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to start resume interview.')
      }

      navigate(`/interview/${data.interviewId}`)
    } catch (error) {
      console.error('Resume interview error:', error.message)
      setError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="resume-page">

      <div className="resume-heading">
        <div className="resume-tag">
          <Sparkles size={14} />
          <span>PERSONALIZED AI PRACTICE</span>
        </div>

        <h1>
          Interview Based on <span>Your Resume</span>
        </h1>

        <p>
          Upload your resume and let AI prepare personalized interview
          questions based on your skills, projects and experience.
        </p>
      </div>

      <div className="resume-config-card">

        <div className="resume-card-heading">
          <div className="resume-heading-icon">
            <Settings2 size={23} />
          </div>

          <div>
            <h2>Configure Your Interview</h2>
            <p>Customize your interview before getting started.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>

          <label className="resume-field-label">
            <FileText size={16} />
            Upload Your Resume
          </label>

          {!resume ? (
            <div
              className="resume-upload-area"
              onClick={() => {
                if (!isSubmitting) fileInputRef.current?.click()
              }}
              aria-disabled={isSubmitting}
              role="button"
              tabIndex={isSubmitting ? -1 : 0}
              onKeyDown={(event) => {
                if (
                  !isSubmitting &&
                  (event.key === 'Enter' || event.key === ' ')
                ) {
                  event.preventDefault()
                  fileInputRef.current?.click()
                }
              }}
            >
              <div className="upload-icon">
                <UploadCloud size={29} />
              </div>

              <h3>Click to upload your resume</h3>

              <p>Choose a PDF or DOCX file from your device</p>

              <span>Supported formats: PDF, DOCX</span>
            </div>
          ) : (
            <div className="selected-resume">

              <div className="resume-file-icon">
                <FileText size={23} />
              </div>

              <div className="resume-file-details">
                <h3 title={resume.name}>{resume.name}</h3>
                <p>
                  {resume.name.toLowerCase().endsWith('.docx')
                    ? 'DOCX Document'
                    : 'PDF Document'}
                  {' · '}
                  {(resume.size / 1024).toFixed(1)} KB
                </p>
              </div>

              <button
                type="button"
                className="resume-remove-button"
                onClick={handleRemoveResume}
                disabled={isSubmitting}
                aria-label="Remove uploaded resume"
                title="Remove resume"
              >
                <Trash2 size={17} />
              </button>

            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileChange}
            disabled={isSubmitting}
            hidden
          />

          {error && (
            <p className="resume-error">{error}</p>
          )}

          <div className="resume-divider"></div>

          <div className="resume-field">
            <label htmlFor="resumeDifficulty">
              <GraduationCap size={16} />
              Interview Difficulty
            </label>

            <select
              id="resumeDifficulty"
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value)}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="resume-field">
            <label htmlFor="resumeQuestionCount">
              <ListOrdered size={16} />
              Number of Questions
            </label>

            <select
              id="resumeQuestionCount"
              value={questionCount}
              onChange={(event) => setQuestionCount(event.target.value)}
            >
              <option value="5">5 Questions</option>
              <option value="10">10 Questions</option>
              <option value="15">15 Questions</option>
            </select>
          </div>

          <div className="resume-field">
            <label htmlFor="resumeInteractionMode">
              <MessageSquare size={16} />
              Interview Mode
            </label>

            <select
              id="resumeInteractionMode"
              value={interactionMode}
              onChange={(event) => setInteractionMode(event.target.value)}
            >
              <option value="text">Text Interview</option>
              <option value="voice">AI Voice Interview</option>
            </select>
          </div>

          <button
            type="submit"
            className="resume-start-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="resume-spinner"></span>
                Generating Questions...
              </>
            ) : (
              <>
                Start Resume-Based Interview
                <Sparkles size={18} />
              </>
            )}
          </button>

        </form>

        <div className="resume-info">
          <Sparkles size={16} />
          <span>
            Questions will be generated from your resume content.
          </span>
        </div>

      </div>

      <button
        type="button"
        className="back-home-button"
        onClick={() => navigate('/')}
      >
        <ArrowLeft size={16} />
        Back to Home
      </button>

    </section>
  )
}

export default ResumeInterview
