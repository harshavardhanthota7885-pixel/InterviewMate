
import './NormalInterview.css'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Settings2,
  BriefcaseBusiness,
  GraduationCap,
  Code2,
  ListOrdered,
  MessageSquare,
  Sparkles,
} from 'lucide-react'
import API_BASE_URL from '../config/api'

function NormalInterview() {
  const navigate = useNavigate()

  const [role, setRole] = useState('Software Engineer')
  const [level, setLevel] = useState('Fresher')
  const [techStack, setTechStack] = useState('Java')
  const [questionCount, setQuestionCount] = useState('5')
  const [interactionMode, setInteractionMode] = useState('text')
  const [isLoading, setIsLoading] = useState(false)

  async function handleStartInterview(event) {
    event.preventDefault()

    const controller = new AbortController()

    const timeoutId = setTimeout(() => {
      controller.abort()
    }, 30000)

    setIsLoading(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/interview/questions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            role,
            difficulty: level,
            techStack,
            questionCount: Number(questionCount),
          }),
          signal: controller.signal,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to generate questions')
      }

      const saveResponse = await fetch(
        `${API_BASE_URL}/api/interviews`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            role,
            difficulty: level,
            techStack,
            questionCount: Number(questionCount),
            interactionMode,
            questions: data.questions,
          }),
        }
      )

      const savedData = await saveResponse.json()

      if (!saveResponse.ok) {
        throw new Error(savedData.message || 'Failed to save interview')
      }

      navigate(`/interview/${savedData.interviewId}`)

    } catch (error) {
      console.error('Interview generation error:', error)

      if (error.name === 'AbortError') {
        alert('Question generation is taking too long. Please try again.')
      } else {
        alert(error.message || 'Could not start interview.')
      }
    } finally {
      clearTimeout(timeoutId)
      setIsLoading(false)
    }
  }

  return (
    <section className="normal-interview-page">

      <div className="normal-interview-heading">
        <div className="normal-interview-eyebrow">
          <Sparkles size={15} />
          <span>AI-POWERED PRACTICE</span>
        </div>

        <h1>
          Build Your <span>Interview</span>
        </h1>

        <p>
          Customize your interview settings and get ready
          to practice with personalized AI-generated questions.
        </p>
      </div>

      <div className="config-card">

        <div className="config-heading">
          <div className="config-heading-icon">
            <Settings2 size={23} />
          </div>

          <div>
            <h2>Configure Your Interview</h2>
            <p>Set up your preferred interview experience.</p>
          </div>
        </div>

        <form onSubmit={handleStartInterview}>

          <div className="config-field">
            <label htmlFor="role">
              <BriefcaseBusiness size={16} />
              Job Role
            </label>

            <input
              id="role"
              type="text"
              list="job-roles"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              placeholder="Enter your desired job role"
              required
            />

            <datalist id="job-roles">
              <option value="Software Engineer" />
              <option value="Java Developer" />
              <option value="Python Developer" />
              <option value="Frontend Developer" />
              <option value="Backend Developer" />
              <option value="Full Stack Developer" />
              <option value="Data Analyst" />
              <option value="Data Scientist" />
              <option value="Machine Learning Engineer" />
              <option value="DevOps Engineer" />
              <option value="Cloud Engineer" />
              <option value="Cybersecurity Analyst" />
            </datalist>
          </div>

          <div className="config-field">
            <label htmlFor="level">
              <GraduationCap size={16} />
              Experience Level
            </label>

            <select
              id="level"
              value={level}
              onChange={(event) => setLevel(event.target.value)}
            >
              <option value="Fresher">Fresher</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Experienced">Experienced</option>
            </select>
          </div>

          <div className="config-field">
            <label htmlFor="techStack">
              <Code2 size={16} />
              Technology
            </label>

            <select
              id="techStack"
              value={techStack}
              onChange={(event) => setTechStack(event.target.value)}
            >
              <option value="Java">Java</option>
              <option value="Python">Python</option>
              <option value="JavaScript">JavaScript</option>
              <option value="C">C</option>
            </select>
          </div>

          <div className="config-field">
            <label htmlFor="questionCount">
              <ListOrdered size={16} />
              Number of Questions
            </label>

            <select
              id="questionCount"
              value={questionCount}
              onChange={(event) => setQuestionCount(event.target.value)}
            >
              <option value="5">5 Questions</option>
              <option value="10">10 Questions</option>
              <option value="15">15 Questions</option>
            </select>
          </div>

          <div className="config-field">
            <label htmlFor="interactionMode">
              <MessageSquare size={16} />
              Interview Mode
            </label>

            <select
              id="interactionMode"
              value={interactionMode}
              onChange={(event) => setInteractionMode(event.target.value)}
            >
              <option value="text">Text Interview</option>
              <option value="voice">AI Voice Interview</option>
            </select>
          </div>

          <button
            type="submit"
            className="start-interview-btn"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="loading-spinner"></span>
                Generating Questions...
              </>
            ) : (
              <>
                Generate & Start Interview
                <Sparkles size={18} />
              </>
            )}
          </button>

        </form>
      </div>

      <p className="normal-interview-note">
        Your interview questions will be generated based on your selections.
      </p>

    </section>
  )
}

export default NormalInterview
