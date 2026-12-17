
const mongoose = require('mongoose')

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

// Schema for a complete interview
const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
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

    questions: [questionSchema],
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

module.exports = mongoose.model('Interview', interviewSchema)
