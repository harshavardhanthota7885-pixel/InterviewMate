
import './History.css'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import API_BASE_URL from '../config/api'

function History() {
  const navigate = useNavigate()

  const [interviews, setInterviews] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    async function fetchInterviews() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/interviews`,
          {
            credentials: 'include',
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load interview history')
        }

        const sortedInterviews = [...data.interviews].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        )

        setInterviews(sortedInterviews)
      } catch (error) {
        console.error('History loading error:', error)
        setError(error.message || 'Could not load interview history.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchInterviews()
  }, [])

  // Delete an in-progress interview
  async function handleDelete(interview) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete this ${interview.role} interview?\n\nIts questions and answers will also be deleted. This action cannot be undone.`
    )

    if (!confirmed) return

    try {
      setDeletingId(interview._id)
      setError('')

      const response = await fetch(
        `${API_BASE_URL}/api/interviews/${interview._id}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete interview.')
      }

      // Remove the deleted interview from the history list
      setInterviews((previousInterviews) =>
        previousInterviews.filter(
          (item) => item._id !== interview._id
        )
      )
    } catch (error) {
      console.error('Interview deletion error:', error)
      setError(error.message || 'Could not delete interview.')
    } finally {
      setDeletingId(null)
    }
  }

  if (isLoading) {
    return <div className="page-message">Loading interview history...</div>
  }

  if (error && interviews.length === 0) {
    return <div className="page-message error-message">{error}</div>
  }

  return (
    <section className="history-page">
      <div className="history-heading">
        <h1>Interview History</h1>
        <p>Review your previous mock interviews and performance.</p>
      </div>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {interviews.length === 0 ? (
        <div className="empty-history">
          <h2>No interviews yet</h2>
          <p>Start your first mock interview to see it here.</p>

          <button onClick={() => navigate('/')}>
            Start Interview
          </button>
        </div>
      ) : (
        <div className="history-list">
          {interviews.map((interview) => (
            <div className="history-card" key={interview._id}>
              <div className="history-card-info">
                <div className="history-badges">
  {/* Interview type */}
  <span
    className={`interview-type-badge ${
      interview.interviewType === 'resume'
        ? 'resume-type'
        : 'normal-type'
    }`}
  >
    {interview.interviewType === 'resume'
      ? 'Resume-Based Interview'
      : 'Normal Interview'}
  </span>

  {/* Interview mode */}
  <span
    className={`interview-mode-badge ${
      interview.interactionMode === 'voice'
        ? 'voice-mode'
        : 'text-mode'
    }`}
  >
    {interview.interactionMode === 'voice'
      ? 'Voice-Based'
      : 'Text-Based'}
  </span>
</div>

                <h2>{interview.role}</h2>

                <p>
                  {interview.techStack} · {interview.difficulty}
                </p>

                <p>
                  Questions: {interview.questionCount}
                </p>

                <p>
                  Date: {new Date(interview.createdAt).toLocaleDateString()}
                </p>

                <p>
                  Status: {interview.status}
                </p>

                {interview.status === 'completed' &&
                  interview.overallEvaluation && (
                    <p>
                      Overall Score:{' '}
                      {interview.overallEvaluation.overallScore}/10
                    </p>
                  )}
              </div>

              <div className="history-card-action">
                {interview.status === 'completed' ? (
                  <button
                    onClick={() => navigate(`/report/${interview._id}`)}
                  >
                    View Report
                  </button>
                ) : (
                  <>
                    <span>In Progress</span>

                    <button
                      className="delete-interview-btn"
                      onClick={() => handleDelete(interview)}
                      disabled={deletingId === interview._id}
                    >
                      {deletingId === interview._id
                        ? 'Deleting...'
                        : 'Delete'}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default History
