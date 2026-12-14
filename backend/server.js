require('dotenv').config()

const express = require('express')
const cors = require('cors')
const { GoogleGenAI } = require('@google/genai')
const connectDB = require('./config/db')
const Interview = require('./models/interview')
const mongoose = require('mongoose')

const app = express()

app.use(
  cors({
    origin: 'http://localhost:5173',
  })
)

app.use(express.json())

const PORT = 5000

// Initialize Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    retryOptions: {
      attempts: 1,
    },
  },
})

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function generateContentWithRetry(request) {
  const maxAttempts = 3

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const attemptStartTime = Date.now()

try {
  const response = await ai.models.generateContent(request)

  console.log(
    `Gemini attempt ${attempt} succeeded in ${(Date.now() - attemptStartTime) / 1000} seconds`
  )

  return response
} catch (error) {
  console.log(
    `Gemini attempt ${attempt} failed after ${(Date.now() - attemptStartTime) / 1000} seconds`
  )

  throw error
}
    } catch (error) {
      console.error('Gemini error details:', {
  name: error.name,
  message: error.message,
  status: error.status,
  code: error.code,
  cause: error.cause
    ? {
        name: error.cause.name,
        message: error.cause.message,
        code: error.cause.code,
      }
    : undefined,
})
      const errorMessage = String(error.message || '')
      const errorStatus = Number(error.status || error.code)

      const isTemporaryError =
        errorStatus === 429 ||
        errorStatus === 503 ||
        errorMessage.includes('429') ||
        errorMessage.includes('503') ||
        errorMessage.includes('UNAVAILABLE') ||
        errorMessage.includes('RESOURCE_EXHAUSTED')

      if (!isTemporaryError || attempt === maxAttempts) {
        throw error
      }

      const delay = 1000 * 2 ** (attempt - 1)

      console.log(
        `Gemini temporarily unavailable. Retrying in ${delay / 1000}s (attempt ${attempt + 1}/${maxAttempts})...`
      )

      await sleep(delay)
    }
  }
}


// Home route
app.get('/', (req, res) => {
  res.json({
    message: 'InterviewMate backend is running!',
    status: 'success',
  })
})

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'InterviewMate API is healthy!',
  })
})

// Test Gemini connection
app.get('/api/gemini-test', async (req, res) => {
  try {
    const startTime = Date.now()

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents:
        'Reply with exactly: InterviewMate Gemini connection successful!',
    })
    console.log(
  `Gemini simple test took ${(Date.now() - startTime) / 1000} seconds`
)

    res.json({
      success: true,
      message: response.text,
    })
  } catch (error) {
    console.error('Gemini test failed:', error.message)

    res.status(500).json({
      success: false,
      message: 'Gemini connection failed. Check the backend terminal.',
    })
  }
})

// Validate interview configuration
app.post('/api/interview/config', (req, res) => {
  const { role, difficulty, techStack, questionCount } = req.body

  if (!role || !difficulty || !techStack || questionCount === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Please provide all interview configuration fields.',
    })
  }

  if (![5, 10, 15].includes(questionCount)) {
    return res.status(400).json({
      success: false,
      message: 'Question count must be 5, 10, or 15.',
    })
  }

  if (
    typeof role !== 'string' ||
    typeof difficulty !== 'string' ||
    typeof techStack !== 'string' ||
    !role.trim() ||
    !difficulty.trim() ||
    !techStack.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: 'Role, difficulty, and tech stack must be valid text.',
    })
  }

  return res.json({
    success: true,
    message: 'Interview configuration received!',
    config: {
      role: role.trim(),
      difficulty: difficulty.trim(),
      techStack: techStack.trim(),
      questionCount,
    },
  })
})

// Generate interview questions using Gemini
app.post('/api/interview/questions', async (req, res) => {
  const { role, difficulty, techStack, questionCount } = req.body

  console.log('Received interview config:', {
  role,
  difficulty,
  techStack,
  questionCount,
}) 

  // Validate required fields
  if (
    typeof role !== 'string' ||
    typeof difficulty !== 'string' ||
    typeof techStack !== 'string' ||
    !role.trim() ||
    !difficulty.trim() ||
    !techStack.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: 'Role, difficulty, and tech stack are required.',
    })
  }

  // Validate question count
  if (![5, 10, 15].includes(questionCount)) {
    return res.status(400).json({
      success: false,
      message: 'Question count must be 5, 10, or 15.',
    })
  }

  try {
    const prompt = `
You are an expert technical interviewer.

Generate exactly ${questionCount} interview questions for these settings:
- Role: ${role.trim()}
- Difficulty: ${difficulty.trim()}
- Technology stack: ${techStack.trim()}

Requirements:
- Make every question relevant to the selected technology stack and role.
- Match the requested difficulty.
- Avoid duplicate questions.
- Return only a valid JSON array of strings.
- Do not include Markdown formatting or explanations.

Example format:
["Question 1?", "Question 2?"]
`
const startTime = Date.now()
    const response = await generateContentWithRetry({
  model: 'gemini-3.5-flash-lite',
  contents: prompt,
  config: {
  responseMimeType: 'application/json',
  thinkingConfig: {
    thinkingLevel: 'low',
  },
},
})
console.log(
  `Gemini question generation took ${(Date.now() - startTime) / 1000} seconds`
)

    const generatedText = response.text

    if (!generatedText) {
      throw new Error('Gemini returned an empty response.')
    }

    let questions

    try {
      questions = JSON.parse(generatedText)
    } catch {
      throw new Error('Gemini returned invalid JSON.')
    }

    // Validate Gemini's output
    if (
      !Array.isArray(questions) ||
      questions.length !== questionCount ||
      !questions.every(
        (question) =>
          typeof question === 'string' && question.trim().length > 0
      )
    ) {
      throw new Error('Gemini returned an invalid question list.')
    }

    // Return questions in the format expected by React
    return res.json({
      success: true,
      message: 'Interview questions generated successfully.',
      config: {
        role: role.trim(),
        difficulty: difficulty.trim(),
        techStack: techStack.trim(),
        questionCount,
      },
      questions: questions.map((question) => question.trim()),
    })
  } catch (error) {
    console.error('Question generation failed:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to generate interview questions. Please try again.',
    })
  }
})

// Start server

// Save interview in MongoDB
app.post('/api/interviews', async (req, res) => {
  try {
    const { role, difficulty, techStack, questions } = req.body

    // Validate interview details
    if (
      typeof role !== 'string' ||
      typeof difficulty !== 'string' ||
      typeof techStack !== 'string' ||
      !role.trim() ||
      !difficulty.trim() ||
      !techStack.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid role, difficulty and tech stack are required.',
      })
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one interview question is required.',
      })
    }

    const formattedQuestions = questions.map((item) => ({
      questionText:
        typeof item === 'string' ? item : item.questionText,
      answerText:
        typeof item === 'string' ? '' : item.answerText || '',
    }))

    if (
      formattedQuestions.some(
        (item) =>
          typeof item.questionText !== 'string' ||
          !item.questionText.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Every question must contain valid text.',
      })
    }

    const interview = await Interview.create({
      role: role.trim(),
      difficulty: difficulty.trim(),
      techStack: techStack.trim(),
      questionCount: formattedQuestions.length,
      questions: formattedQuestions,
    })

    return res.status(201).json({
      success: true,
      message: 'Interview saved successfully!',
      interviewId: interview._id,
    })
  } catch (error) {
    console.error('Interview saving failed:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to save interview.',
    })
  }
})
// Get all saved interviews from MongoDB
app.get('/api/interviews', async (req, res) => {
  try {
    const interviews = await Interview.find().sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: interviews.length,
      interviews: interviews,
    })
  } catch (error) {
    console.error('Fetching interviews failed:', error.message)

    res.status(500).json({
      success: false,
      message: 'Unable to fetch interviews.',
    })
  }
})
// Get a single interview by ID
app.get('/api/interviews/:id', async (req, res) => {
  try {
    const { id } = req.params

    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid interview ID.',
      })
    }

    // Find interview using ID
    const interview = await Interview.findById(id)

    // Check if interview exists
    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found.',
      })
    }

    return res.status(200).json({
      success: true,
      interview: interview,
    })
  } catch (error) {
    console.error('Fetching interview failed:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch interview.',
    })
  }
})
// Save candidate answers for an interview
app.put('/api/interviews/:id/answers', async (req, res) => {
  try {
    const { id } = req.params
    const { answers } = req.body

    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid interview ID.',
      })
    }

    // Validate answers
    if (!Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: 'Answers must be an array.',
      })
    }

    // Find existing interview
    const interview = await Interview.findById(id)

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found.',
      })
    }

    // Check answer count
    if (answers.length !== interview.questions.length) {
      return res.status(400).json({
        success: false,
        message: 'Number of answers must match number of questions.',
      })
    }

    // Validate answer values
    if (!answers.every((answer) => typeof answer === 'string')) {
      return res.status(400).json({
        success: false,
        message: 'Every answer must be text.',
      })
    }

    // Update answers
    interview.questions.forEach((question, index) => {
      question.answerText = answers[index].trim()
    })

    // Save updated interview
    await interview.save()

    return res.status(200).json({
      success: true,
      message: 'Interview answers saved successfully!',
      interview,
    })
  } catch (error) {
    console.error('Saving answers failed:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to save interview answers.',
    })
  }
})

// Connect database and start server
const startServer = async () => {
  try {
    await connectDB()

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Failed to start server:', error.message)
    process.exit(1)
  }
}

startServer()