
import './VoiceInterview.css'
import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AudioWaveform,
  Bot,
  Mic,
  PhoneOff,
  MessagesSquare,
  User,
  CircleAlert,
} from 'lucide-react'

import vapi from '../services/vapi'
import API_BASE_URL from '../config/api'

function VoiceInterview({ interview }) {
  const [callStatus, setCallStatus] = useState('Not started')
  const [isCallActive, setIsCallActive] = useState(false)
  const [isStarting, setIsStarting] = useState(false)
  const [transcripts, setTranscripts] = useState([])
  const [error, setError] = useState('')
  const [micLevel, setMicLevel] = useState(0)
  const [isMicDetected, setIsMicDetected] = useState(false)

  const navigate = useNavigate()

  const [hasCallEnded, setHasCallEnded] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const transcriptEndRef = useRef(null)
  const [isEnding, setIsEnding] = useState(false)

  // Vapi event listeners
  useEffect(() => {
    function handleCallStart() {
      setIsCallActive(true)
      setIsStarting(false)
      setCallStatus('Listening')
    }

    function handleCallEnd() {
  setIsCallActive(false)
  setIsStarting(false)
  setIsEnding(false)
  setHasCallEnded(true)
  setCallStatus('Call ended')
  setMicLevel(0)
  setIsMicDetected(false)
}

    function handleSpeechStart() {
      setCallStatus('Assistant speaking')
    }

    function handleSpeechEnd() {
      setCallStatus('Listening')
    }
    function handleLocalVolumeLevel(level) {
    const safeLevel = Math.max(0, Math.min(level, 1))

      setMicLevel(safeLevel)
      setIsMicDetected(safeLevel > 0.02)
    }

    function handleMessage(message) {
      if (
        message?.type === 'transcript' &&
        message.transcriptType === 'final' &&
        typeof message.transcript === 'string' &&
        (message.role === 'user' || message.role === 'assistant')
      ) {
        setTranscripts((previous) => [
          ...previous,
          {
            role: message.role,
            text: message.transcript,
          },
        ])
      }
    }

    function handleError(error) {
      console.error('Vapi error:', error)

      setError(
        error?.error?.errorMsg ||
        error?.error?.message?.msg ||
        error?.message ||
        'Voice connection failed.'
      )

      setIsStarting(false)
      setCallStatus('Connection error')
    }

    vapi.on('call-start', handleCallStart)
    vapi.on('local-volume-level', handleLocalVolumeLevel)
    vapi.on('call-end', handleCallEnd)
    vapi.on('speech-start', handleSpeechStart)
    vapi.on('speech-end', handleSpeechEnd)
    vapi.on('message', handleMessage)
    vapi.on('error', handleError)


    return () => {
      vapi.removeListener('call-start', handleCallStart)
      vapi.removeListener('call-end', handleCallEnd)
      vapi.removeListener('speech-start', handleSpeechStart)
      vapi.removeListener('speech-end', handleSpeechEnd)
      vapi.removeListener('message', handleMessage)
      vapi.removeListener('error', handleError)

      vapi.removeListener('local-volume-level', handleLocalVolumeLevel)

      void vapi.stop()
    }
  }, [])

   // Automatically scroll to the latest transcript message
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    })
    }, [transcripts])

  // Start voice interview
  async function handleStartCall() {
    setError('')
    setTranscripts([])
    setMicLevel(0)
    setIsMicDetected(false)
    setIsStarting(true)
    setCallStatus('Connecting')
    setHasCallEnded(false)

    try {
      const questionsText = interview.questions
        .map(
          (question, index) =>
            `${index + 1}. ${question.questionText}`
        )
        .join('\n')

      await vapi.start(
        import.meta.env.VITE_VAPI_ASSISTANT_ID,
        {
          variableValues: {
            role: interview.role,
            difficulty: interview.difficulty,
            techStack: interview.techStack,
            questions: questionsText,
          },
        }
      )
    } catch (error) {
      console.error('Failed to start Vapi call:', error)

      setError(
        error?.message || 'Could not start voice interview.'
      )

      setIsStarting(false)
      setCallStatus('Connection failed')
    }
  }

  // End voice interview
  async function handleEndCall() {
  setIsEnding(true)

  try {
    await vapi.stop()
  } catch (error) {
    console.error('Failed to stop Vapi call:', error)
    setError('Could not end the voice session properly.')
    setIsEnding(false)
  }
}
  // Save voice transcript and evaluate interview
async function handleSubmitInterview() {
  if (transcripts.length === 0) {
    setError('No conversation transcript found. Please complete the interview first.')
    return
  }

  setError('')
  setIsSubmitting(true)
  setCallStatus('Saving interview')

  try {
    // 1. Save transcript and extract answers
    const saveResponse = await fetch(
      `${API_BASE_URL}/api/interviews/${interview._id}/voice-transcript`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          transcript: transcripts,
        }),
      }
    )

    const saveData = await saveResponse.json()

    if (!saveResponse.ok) {
      throw new Error(
        saveData.message || 'Failed to save voice transcript.'
      )
    }

    // 2. Evaluate the extracted answers
    setCallStatus('Evaluating your answers')

    const evaluateResponse = await fetch(
      `${API_BASE_URL}/api/interviews/${interview._id}/evaluate`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      }
    )

    const evaluateData = await evaluateResponse.json()

    if (!evaluateResponse.ok) {
      throw new Error(
        evaluateData.message || 'Interview evaluation failed.'
      )
    }

    // 3. Navigate to report
    setCallStatus('Evaluation completed')

    navigate(`/report/${interview._id}`)

  } catch (error) {
    console.error('Voice interview submission failed:', error)

    setError(
      error.message || 'Unable to submit your voice interview.'
    )

    setCallStatus('Submission failed')

  } finally {
    setIsSubmitting(false)
  }
}

  return (
    <div className="voice-page">

      {/* Header */}
      <header className="voice-header">
        <div className="voice-brand">
          <div className="voice-brand-icon">
            <AudioWaveform size={21} />
          </div>

          <span>InterviewMate</span>
        </div>

        <span className="voice-mode-badge">
          VOICE INTERVIEW
        </span>
      </header>

      {/* Interview Information */}
      <section className="voice-info">

        <div>
          <span>ROLE</span>
          <h3>{interview.role}</h3>
        </div>

        <div>
          <span>DIFFICULTY</span>
          <h3>{interview.difficulty}</h3>
        </div>

        <div>
          <span>TECHNOLOGY</span>
          <h3>{interview.techStack}</h3>
        </div>

        <div>
          <span>QUESTIONS</span>
          <h3>{interview.questions.length}</h3>
        </div>

      </section>

      {/* Main Interview Area */}
      <main className="voice-main">

        {/* Interviewer Panel */}
        <section className="voice-interviewer">

          <div className="voice-section-heading">
            <h2>Interview Room</h2>
            <span>AI Powered</span>
          </div>

          {/* AI Avatar */}
          <div className="voice-avatar">

            <div className={`voice-avatar-circle ${
              callStatus === 'Assistant speaking' ? 'avatar-speaking'
                : isCallActive
                ? 'avatar-listening' : ''}`}
            >
             <Bot size={42} />
</div>

            <h2>AI Interviewer</h2>

            <p>Your personal technical interviewer</p>

          </div>

          {/* Session Status */}
          <div className="voice-status">

            <span>SESSION STATUS</span>

            <h3>
              {isStarting ? 'Connecting...' : callStatus}
            </h3>

          </div>

<div className="voice-mic-monitor">
  <div className="voice-mic-monitor-heading">
    <span>
      <Mic size={15} />
      Microphone
    </span>

    <span className={isMicDetected ? 'mic-detected' : 'mic-waiting'}>
      {!isCallActive
        ? 'Not active'
        : isMicDetected
          ? 'Audio detected'
          : 'Waiting for audio'}
    </span>
  </div>

  <div className="voice-mic-level-track">
    <div
      className="voice-mic-level-fill"
      style={{ width: `${micLevel * 100}%` }}
    />
  </div>
</div>
          {/* Interview Controls */}
          <div className="voice-controls">

  {!isCallActive && !hasCallEnded ? (

    <button
      className="voice-start-button"
      onClick={handleStartCall}
      disabled={isStarting}
    >
      <Mic size={19} />

      {isStarting
        ? 'Connecting...'
        : 'Start Interview'}
    </button>

  ) : isCallActive ? (

    <button
        className="voice-end-button"
        onClick={handleEndCall}
        disabled={isEnding}
      >
      <PhoneOff size={19} />
      {isEnding ? 'Ending Interview...' : 'End Interview'}
    </button>

  ) : (

    <button
      className="voice-start-button"
      onClick={handleSubmitInterview}
      disabled={isSubmitting || transcripts.length === 0}
    >
      {isSubmitting
        ? 'Processing...'
        : 'Submit & Evaluate'}
    </button>

  )}

</div>

          {/* Error Message */}
          {error && (
            <div className="voice-error">
              <CircleAlert size={18} />
              <span>{error}</span>
            </div>
          )}

        </section>

        {/* Transcript Panel */}
        <section className="voice-transcript-panel">

          <div className="voice-section-heading">

            <h2>Live Transcript</h2>

            <span
              className={`transcript-live-indicator ${
                isCallActive ? 'active' : 'inactive'
              }`}
            >
              <span></span>

              {isCallActive
                ? 'LIVE'
                : hasCallEnded
                ? 'ENDED'
                : 'READY'}
            </span>

          </div>

          {/* Transcript Content */}
          <div className="voice-transcript-content">

            {transcripts.length === 0 ? (

              <div className="voice-empty-transcript">

                <MessagesSquare size={38} />

                <h3>Your conversation starts here</h3>

                <p>
                  Your AI interviewer's questions and your spoken
                  answers will appear here.
                </p>

              </div>

            ) : (

              transcripts.map((item, index) => (

                <div
                  className={`voice-message ${
                    item.role === 'assistant'
                      ? 'assistant-message'
                      : 'user-message'
                  }`}
                  key={index}
                >

                  <div className="voice-message-label">

                    {item.role === 'assistant' ? (
                      <Bot size={16} />
                    ) : (
                      <User size={16} />
                    )}

                    {item.role === 'assistant'
                      ? 'AI Interviewer'
                      : 'You'}

                  </div>

                  <p>{item.text}</p>

                </div>

              ))

            )}
            <div ref={transcriptEndRef} />

          </div>

        </section>

      </main>

    </div>
  )
}

export default VoiceInterview
