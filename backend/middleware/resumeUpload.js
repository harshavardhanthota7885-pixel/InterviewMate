
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import { randomUUID } from 'crypto'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Store uploaded files in the backend/uploads folder
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.resolve(__dirname, '../uploads'))
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase()

    const uniqueName = `${randomUUID()}${extension}`

    cb(null, uniqueName)
  },
})

// Allow only PDF and DOCX files
const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase()

  const allowedTypes = {
    '.pdf': 'application/pdf',
    '.docx':
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  }

  if (allowedTypes[extension] === file.mimetype) {
    cb(null, true)
  } else {
    cb(new Error('Only PDF and DOCX files are allowed.'), false)
  }
}

// Configure Multer
const uploadResume = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },
}).single('resume')

export default uploadResume
