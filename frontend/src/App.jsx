
import { useState } from 'react'
import './App.css'

function App() {
  // Interview configuration states
  const [role, setRole] = useState('Software Engineer')
  const [level, setLevel] = useState('Fresher')
  const [techStack, setTechStack] = useState('Java')
  const [questionCount, setQuestionCount] = useState('5')

  // Interview states
  const [questions, setQuestions] = useState([])
  const [interviewId, setInterviewId] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [interviewFinished, setInterviewFinished] = useState(false)

  // AI evaluation states
  const [isEvaluating, setIsEvaluating] = useState(false)
  const [evaluationReport, setEvaluationReport] = useState(null)
  const [evaluationError, setEvaluationError] = useState('')

  const [interviewHistory, setInterviewHistory] = useState([])
  const [showHistory, setShowHistory] = useState(false)
  const [selectedInterview, setSelectedInterview] = useState(null)

  // Handle answer input
  function handleAnswerChange(event) {
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [currentQuestionIndex]: event.target.value,
    }))
  }

  // Call backend AI evaluation API
  async function evaluateInterview() {
    setIsEvaluating(true)
    setEvaluationError('')

    try {
      const response = await fetch(
        `http://localhost:5000/api/interviews/${interviewId}/evaluate`,
        {
          method: 'POST',
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'AI evaluation failed')
      }

      setEvaluationReport(data.interview)
    } catch (error) {
      console.error('AI evaluation error:', error)
      setEvaluationError(
        error.message || 'Could not evaluate your interview.'
      )
    } finally {
      setIsEvaluating(false)
    }
  }

  // Move to next question or finish interview
  async function handleNextQuestion() {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((previousIndex) => previousIndex + 1)
    } else {
      try {
        const answerList = questions.map(
          (_, index) => answers[index] || ''
        )

        // Step 1: Save answers in MongoDB
        const response = await fetch(
          `http://localhost:5000/api/interviews/${interviewId}/answers`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              answers: answerList,
            }),
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to save answers')
        }

        // Step 2: Mark interview as finished
        setInterviewFinished(true)

        // Step 3: Start AI evaluation
        await evaluateInterview()

      } catch (error) {
        console.error('Interview submission error:', error)
        setEvaluationError(
          error.message || 'Could not save your answers.'
        )
      }
    }
  }

  // Start a new interview
  async function handleStartInterview(event) {
    event.preventDefault()

    const interviewConfig = {
      role,
      level,
      techStack,
      questionCount: Number(questionCount),
    }

    const controller = new AbortController()

    const timeoutId = setTimeout(() => {
      controller.abort()
    }, 30000)

    setIsLoading(true)
    setQuestions([])
    setInterviewId(null)
    setCurrentQuestionIndex(0)
    setAnswers({})
    setInterviewFinished(false)
    setIsEvaluating(false)
    setEvaluationReport(null)
    setEvaluationError('')

    try {
      // Step 1: Generate questions using Gemini
      const response = await fetch(
        'http://localhost:5000/api/interview/questions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            role: interviewConfig.role,
            difficulty: interviewConfig.level,
            techStack: interviewConfig.techStack,
            questionCount: interviewConfig.questionCount,
          }),
          signal: controller.signal,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to get questions')
      }

      // Step 2: Save generated interview in MongoDB
      const saveResponse = await fetch(
        'http://localhost:5000/api/interviews',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            role: interviewConfig.role,
            difficulty: interviewConfig.level,
            techStack: interviewConfig.techStack,
            questionCount: interviewConfig.questionCount,
            questions: data.questions,
          }),
        }
      )

      const savedData = await saveResponse.json()

      if (!saveResponse.ok) {
        throw new Error(savedData.message || 'Failed to save interview')
      }

      // Step 3: Store MongoDB interview ID
      setInterviewId(savedData.interviewId)

      // Step 4: Display generated questions
      setQuestions(data.questions)

    } catch (error) {
      console.error('Error fetching interview questions:', error)

      if (error.name === 'AbortError') {
        alert(
          'Question generation is taking too long. Please try again.'
        )
      } else {
        alert(error.message || 'Could not load interview questions.')
      }
    } finally {
      clearTimeout(timeoutId)
      setIsLoading(false)
    }
  }

  // Reset everything for a new interview
  function handleNewInterview() {
    setQuestions([])
    setInterviewId(null)
    setAnswers({})
    setCurrentQuestionIndex(0)
    setInterviewFinished(false)
    setIsEvaluating(false)
    setEvaluationReport(null)
    setEvaluationError('')
  }

  // Fetch previous interviews from MongoDB
async function fetchInterviewHistory() {
  try {
    const response = await fetch(
      'http://localhost:5000/api/interviews'
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch interview history')
    }

    setInterviewHistory(data.interviews)

  } catch (error) {
    console.error('Error fetching interview history:', error)
  }
}

// Fetch one interview report using its ID
async function viewInterviewReport(interviewId) {
  try {
    const response = await fetch(
      `http://localhost:5000/api/interviews/${interviewId}`
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch interview report')
    }

    setSelectedInterview(data.interview)

  } catch (error) {
    console.error('Error fetching interview report:', error)
    alert(error.message || 'Could not load interview report.')
  }
}

  return (
    <div className="app">
      <header className="app-header">
        <h1>InterviewMate</h1>
        <p>Your AI-powered mock interview platform</p>
        <button
  type="button"
  onClick={() => {
    setShowHistory(!showHistory)
    fetchInterviewHistory()
  }}
>
  {showHistory ? 'Hide History' : 'Interview History'}
</button>
      </header>

      <main className="container">
        {/* Selected Interview Report */}
{selectedInterview && (
  <section className="report-section">
    <h2>Interview Evaluation Report</h2>

    <p>Role: {selectedInterview.role}</p>
    <p>Technology: {selectedInterview.techStack}</p>
    <p>Difficulty: {selectedInterview.difficulty}</p>

    <h3>
      Overall Score: {
        selectedInterview.overallEvaluation?.overallScore
      }/10
    </h3>

    <p>{selectedInterview.overallEvaluation?.summary}</p>

    <h3>Question-wise Evaluation</h3>

    {selectedInterview.questions.map((question, index) => (
      <div key={question._id || index}>
        <h4>Question {index + 1}: {question.questionText}</h4>

        <p>
          Your Answer: {question.answerText || 'No answer provided.'}
        </p>

        <p>
          Technical Correctness: {question.evaluation?.technicalCorrectness}/10
        </p>

        <p>
          Conceptual Understanding: {question.evaluation?.conceptualUnderstanding}/10
        </p>

        <p>
          Explanation Clarity: {question.evaluation?.explanationClarity}/10
        </p>

        <p>
          Total Score: {question.evaluation?.totalScore}/10
        </p>

        <p>
          Feedback: {question.evaluation?.feedback}
        </p>
      </div>
    ))}

    <h3>Strengths</h3>
    <ul>
      {selectedInterview.overallEvaluation?.strengths?.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>

    <h3>Weaknesses</h3>
    <ul>
      {selectedInterview.overallEvaluation?.weaknesses?.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>

    <h3>Improvement Suggestions</h3>
    <ul>
      {selectedInterview.overallEvaluation?.improvementSuggestions?.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>

    <button
      type="button"
      onClick={() => setSelectedInterview(null)}
    >
      Close Report
    </button>
  </section>
)}
        {/* Interview History Section */}
{showHistory && (
  <section className="history-section">
    <h2>Previous Interviews</h2>

    {interviewHistory.length === 0 ? (
      <p>No previous interviews found.</p>
    ) : (
      interviewHistory.map((interview) => (
        <div key={interview._id} className="history-card">
          <h3>{interview.role}</h3>

          <p>Technology: {interview.techStack}</p>
          <p>Difficulty: {interview.difficulty}</p>
          <p>Questions: {interview.questionCount}</p>
          <p>Status: {interview.status}</p>

          <p>
            Date: {new Date(interview.createdAt).toLocaleDateString()}
          </p>

          {interview.overallEvaluation && (
            <p>
              Overall Score: {
                interview.overallEvaluation.overallScore
              }/10
            </p>
          )}
          {interview.status === 'completed' && (
  <button
    type="button"
    onClick={() => viewInterviewReport(interview._id)}
  >
    View Report
  </button>
)}
        </div>
      ))
    )}
  </section>
)}
        <section className="interview-card">
          <h2>Configure Your Interview</h2>
          <p>Choose your preferences to get started.</p>

          <form onSubmit={handleStartInterview}>
            <label htmlFor="role">Job Role</label>
            <input
              id="role"
              type="text"
              list="job-roles"
              placeholder="Type or choose a job role"
              value={role}
              onChange={(event) => setRole(event.target.value)}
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
              <option value="Software Tester" />
              <option value="Android Developer" />
              <option value="AI Engineer" />
            </datalist>

            <label htmlFor="level">Experience Level</label>
            <select
              id="level"
              value={level}
              onChange={(event) => setLevel(event.target.value)}
            >
              <option value="Fresher">Fresher</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Experienced">Experienced</option>
            </select>

            <label htmlFor="techStack">Technology</label>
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

            <label htmlFor="questionCount">Number of Questions</label>
            <select
              id="questionCount"
              value={questionCount}
              onChange={(event) => setQuestionCount(event.target.value)}
            >
              <option value="5">5 Questions</option>
              <option value="10">10 Questions</option>
              <option value="15">15 Questions</option>
            </select>

            <button type="submit" disabled={isLoading}>
              {isLoading ? 'Loading Questions...' : 'Start Interview'}
            </button>
          </form>
        </section>

        {/* Interview and evaluation section */}
        {questions.length > 0 && (
          <section className="questions-section">

            {/* AI evaluation loading screen */}
            {isEvaluating ? (
              <div className="evaluation-loading">
                <h2>AI is Evaluating Your Answers...</h2>
                <p>
                  Please wait while Gemini analyzes your interview performance.
                </p>
              </div>

            ) : evaluationError ? (
              /* Evaluation error screen */
              <div className="evaluation-error">
                <h2>Evaluation Failed</h2>
                <p>{evaluationError}</p>

                <button
                  type="button"
                  onClick={evaluateInterview}
                >
                  Retry Evaluation
                </button>
              </div>

            ) : !interviewFinished ? (
              /* Interview questions screen */
              <>
                <h2>Your Mock Interview</h2>

                <p>
                  Role: {role} | Level: {level} | Technology: {techStack}
                </p>

                <p>
                  Question {currentQuestionIndex + 1} of {questions.length}
                </p>

                <h3>{questions[currentQuestionIndex]}</h3>

                <label htmlFor="answer">Your Answer</label>

                <textarea
                  id="answer"
                  rows="6"
                  placeholder="Write your answer here..."
                  value={answers[currentQuestionIndex] || ''}
                  onChange={handleAnswerChange}
                />

                <button
                  type="button"
                  onClick={handleNextQuestion}
                >
                  {currentQuestionIndex === questions.length - 1
                    ? 'Finish Interview'
                    : 'Next Question'}
                </button>
              </>

            ) : evaluationReport ? (
              /* AI evaluation report */
              <>
                <h2>Interview Evaluation Report</h2>

                <h3>
                  Overall Score: {
                    evaluationReport.overallEvaluation.overallScore
                  }/10
                </h3>

                <p>
                  {evaluationReport.overallEvaluation.summary}
                </p>

                <h3>Question-wise Evaluation</h3>

                <ol>
                  {evaluationReport.questions.map((question, index) => (
                    <li key={question._id || index}>
                      <p>
                        <strong>{question.questionText}</strong>
                      </p>

                      <p>
                        Your Answer: {question.answerText || 'No answer provided.'}
                      </p>

                      <p>
                        Technical Correctness: {
                          question.evaluation.technicalCorrectness
                        }/10
                      </p>

                      <p>
                        Conceptual Understanding: {
                          question.evaluation.conceptualUnderstanding
                        }/10
                      </p>

                      <p>
                        Explanation Clarity: {
                          question.evaluation.explanationClarity
                        }/10
                      </p>

                      <p>
                        Total Score: {question.evaluation.totalScore}/10
                      </p>

                      <p>
                        Feedback: {question.evaluation.feedback}
                      </p>
                    </li>
                  ))}
                </ol>

                <h3>Strengths</h3>
                <ul>
                  {evaluationReport.overallEvaluation.strengths.map(
                    (item, index) => (
                      <li key={index}>{item}</li>
                    )
                  )}
                </ul>

                <h3>Weaknesses</h3>
                <ul>
                  {evaluationReport.overallEvaluation.weaknesses.map(
                    (item, index) => (
                      <li key={index}>{item}</li>
                    )
                  )}
                </ul>

                <h3>Improvement Suggestions</h3>
                <ul>
                  {evaluationReport.overallEvaluation.improvementSuggestions.map(
                    (item, index) => (
                      <li key={index}>{item}</li>
                    )
                  )}
                </ul>

                <button
                  type="button"
                  onClick={handleNewInterview}
                >
                  Start New Interview
                </button>
              </>

            ) : (
              /* Fallback screen */
              <>
                <h2>Interview Completed!</h2>
                <p>Your answers have been saved.</p>
              </>
            )}

          </section>
        )}
      </main>
    </div>
  )
}

export default App
