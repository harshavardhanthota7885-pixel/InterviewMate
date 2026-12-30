
import './Interview.css'
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import VoiceInterview from './VoiceInterview'
import API_BASE_URL from '../config/api'

function Interview() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [interview, setInterview] = useState(null)
  const [answers, setAnswers] = useState({})
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Fetch interview questions from MongoDB
  useEffect(() => {
    async function fetchInterview() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/interviews/${id}`,
          {
            credentials: 'include',
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load interview')
        }

        setInterview(data.interview)

        const previousAnswers = {}

        data.interview.questions.forEach((question, index) => {
          previousAnswers[index] = question.answerText || ''
        })

        setAnswers(previousAnswers)

      } catch (error) {
        console.error('Interview loading error:', error)
        setError(error.message || 'Could not load interview.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchInterview()
  }, [id])

  // Handle answer input
  function handleAnswerChange(event) {
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [currentQuestionIndex]: event.target.value,
    }))
  }

  // Submit answers and start AI evaluation
  async function handleFinishInterview() {
    setIsSubmitting(true)
    setError('')

    try {
      const answerList = interview.questions.map(
        (_, index) => answers[index] || ''
      )

      // Step 1: Save answers in MongoDB
      const saveResponse = await fetch(
        `${API_BASE_URL}/api/interviews/${id}/answers`,
        {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            answers: answerList,
          }),
        }
      )

      const saveData = await saveResponse.json()

      if (!saveResponse.ok) {
        throw new Error(saveData.message || 'Failed to save answers')
      }

      // Step 2: Evaluate answers using Gemini
      const evaluationResponse = await fetch(
        `${API_BASE_URL}/api/interviews/${id}/evaluate`,
        {
          method: 'POST',
          credentials: 'include',
        }
      )

      const evaluationData = await evaluationResponse.json()

      if (!evaluationResponse.ok) {
        throw new Error(
          evaluationData.message || 'AI evaluation failed'
        )
      }

      // Step 3: Navigate to evaluation report
      navigate(`/report/${id}`)

    } catch (error) {
      console.error('Interview submission error:', error)
      setError(error.message || 'Could not submit interview.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <div className="page-message">Loading interview...</div>
  }

  if (error && !interview) {
    return <div className="page-message error-message">{error}</div>
  }

  if (!interview) {
    return <div className="page-message">Interview not found.</div>
  }

  // Display voice interview when voice mode is selected
  if (interview.interactionMode === 'voice') {
    return <VoiceInterview interview={interview} />
  }

  const currentQuestion = interview.questions[currentQuestionIndex]

  const isLastQuestion =
    currentQuestionIndex === interview.questions.length - 1

  return (
    <section className="interview-page">
      <div className="interview-heading">
        <span className="interview-mode-label">
             Text-Based Interview
        </span>

        <h1>Your Mock Interview</h1>

         <p>
         {interview.role} · {interview.difficulty} · {interview.techStack}
         </p>
      </div>

      <div className="question-card">
        <div className="question-progress">
          <span>
            Question {currentQuestionIndex + 1} of {interview.questions.length}
          </span>

          <span>
            {Math.round(
              ((currentQuestionIndex + 1) / interview.questions.length) * 100
            )}%
          </span>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${
                ((currentQuestionIndex + 1) / interview.questions.length) * 100
              }%`,
            }}
          />
        </div>

        <h2>{currentQuestion.questionText}</h2>

        <label htmlFor="answer">Your Answer</label>

        <textarea
          id="answer"
          rows="9"
          placeholder="Type your answer here. Explain your understanding clearly..."
          value={answers[currentQuestionIndex] || ''}
          onChange={handleAnswerChange}
        />

        {error && (
          <p className="error-message">{error}</p>
        )}

        <div className="question-actions">
          <button
            type="button"
            className="secondary-button"
            disabled={currentQuestionIndex === 0 || isSubmitting}
            onClick={() =>
              setCurrentQuestionIndex((previous) => previous - 1)
            }
          >
            Previous
          </button>

          {!isLastQuestion ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() =>
                setCurrentQuestionIndex((previous) => previous + 1)
              }
            >
              Next Question
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleFinishInterview}
            >
              {isSubmitting
                ? 'Evaluating Your Answers...'
                : 'Finish Interview'}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

export default Interview
