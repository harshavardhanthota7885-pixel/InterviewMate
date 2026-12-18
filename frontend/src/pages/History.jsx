import './History.css'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function History() {
  const navigate = useNavigate()

  const [interviews, setInterviews] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchInterviews() {
      try {
        const response = await fetch(
          'http://localhost:5000/api/interviews'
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

  if (isLoading) {
    return <div className="page-message">Loading interview history...</div>
  }

  if (error) {
    return <div className="page-message error-message">{error}</div>
  }

  return (
    <section className="history-page">
      <div className="history-heading">
        <h1>Interview History</h1>
        <p>Review your previous mock interviews and performance.</p>
      </div>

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
                  <span>In Progress</span>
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