
import mongoose from 'mongoose'

// Schema for each interview question
const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: true,
  },

  answerText: {
    type: String,
    default: '',
  },

  evaluation: {
    technicalCorrectness: Number,
    conceptualUnderstanding: Number,
    explanationClarity: Number,
    totalScore: Number,
    feedback: String,
  },
})
// Schema for voice interview transcript messages
const voiceTranscriptSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['assistant', 'user'],
    required: true,
  },

  text: {
    type: String,
    required: true,
  },
})
// Schema for a complete interview
const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    interviewType: {
      type: String,
      enum: ['normal', 'resume'],
      default: 'normal',
    },
    interactionMode: {
      type: String,
      enum: ['text', 'voice'],
      default: 'text',
    },

    role: {
      type: String,
      required: true,
    },

    difficulty: {
      type: String,
      required: true,
    },

    techStack: {
      type: String,
      required: true,
    },

    questionCount: {
      type: Number,
      required: true,
    },

    resumeContext: {
      type: String,
      default: '',
    },

    questions: [questionSchema],

    voiceTranscript: {
      type: [voiceTranscriptSchema],
      default: [],
   },

    answersSubmitted: {
      type: Boolean,
      default: false,
    },

    overallEvaluation: {
      overallScore: Number,
      strengths: [String],
      weaknesses: [String],
      improvementSuggestions: [String],
      summary: String,
    },

    status: {
      type: String,
      enum: ['in-progress', 'completed'],
      default: 'in-progress',
    },
  },
  {
    timestamps: true,
  }
)

const Interview = mongoose.model('Interview', interviewSchema)

export default Interview
