import './Report.css'
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

function Report() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [interview, setInterview] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchReport() {
      try {
        const response = await fetch(
          `http://localhost:5000/api/interviews/${id}`
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load report')
        }

        setInterview(data.interview)
      } catch (error) {
        console.error('Report loading error:', error)
        setError(error.message || 'Could not load the report.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchReport()
  }, [id])

  if (isLoading) {
    return <div className="page-message">Loading your report...</div>
  }

  if (error) {
    return <div className="page-message error-message">{error}</div>
  }

  if (!interview) {
    return <div className="page-message">Interview not found.</div>
  }

  if (
    interview.status !== 'completed' ||
    !interview.overallEvaluation
  ) {
    return (
      <section className="report-page">
        <h1>Report Not Available</h1>
        <p>This interview has not been evaluated yet.</p>

        <button onClick={() => navigate('/history')}>
          Back to History
        </button>
      </section>
    )
  }

  const evaluation = interview.overallEvaluation

  return (
    <section className="report-page">
      <div className="report-heading">
        <h1>Interview Performance Report</h1>

        <p>
          {interview.role} · {interview.techStack} · {interview.difficulty}
        </p>

        <p>
          Completed on:{' '}
          {new Date(interview.updatedAt).toLocaleDateString()}
        </p>
      </div>

      <div className="overall-score-card">
        <h2>Overall Score</h2>

        <div className="overall-score">
          {evaluation.overallScore}/10
        </div>

        <p>{evaluation.summary}</p>
      </div>

      <div className="report-section">
        <h2>Strengths</h2>

        <ul>
          {evaluation.strengths?.map((strength, index) => (
            <li key={index}>{strength}</li>
          ))}
        </ul>
      </div>

      <div className="report-section">
        <h2>Areas to Improve</h2>

        <ul>
          {evaluation.weaknesses?.map((weakness, index) => (
            <li key={index}>{weakness}</li>
          ))}
        </ul>
      </div>

      <div className="report-section">
        <h2>Improvement Suggestions</h2>

        <ul>
          {evaluation.improvementSuggestions?.map((suggestion, index) => (
            <li key={index}>{suggestion}</li>
          ))}
        </ul>
      </div>

      <div className="question-reports">
        <h2>Question-wise Evaluation</h2>

        {interview.questions.map((question, index) => {
          const result = question.evaluation

          return (
            <div className="question-report-card" key={index}>
              <h3>
                Question {index + 1}: {question.questionText}
              </h3>

              <div className="answer-review">
                <h4>Your Answer</h4>
                <p>
                  {question.answerText || 'No answer provided.'}
                </p>
              </div>

              {result ? (
                <>
                  <div className="score-breakdown">
                    <p>
                      Technical Correctness:{' '}
                      {result.technicalCorrectness}/10
                    </p>

                    <p>
                      Conceptual Understanding:{' '}
                      {result.conceptualUnderstanding}/10
                    </p>

                    <p>
                      Explanation Clarity:{' '}
                      {result.explanationClarity}/10
                    </p>

                    <h4>
                      Question Score: {result.totalScore}/10
                    </h4>
                  </div>

                  <div className="question-feedback">
                    <h4>AI Feedback</h4>
                    <p>{result.feedback}</p>
                  </div>
                </>
              ) : (
                <p>Evaluation is not available for this question.</p>
              )}
            </div>
          )
        })}
      </div>

      <div className="report-actions">
        <button onClick={() => navigate('/history')}>
          Back to History
        </button>

        <button onClick={() => navigate('/')}>
          Start New Interview
        </button>
      </div>
    </section>
  )
}

export default Report