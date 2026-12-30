
import fs from 'fs/promises'
import { PDFParse } from 'pdf-parse'
import mammoth from 'mammoth'
import path from 'path'

const extractResumeText = async (filePath) => {
  const extension = path.extname(filePath).toLowerCase()

  try {
    let extractedText = ''

    if (extension === '.pdf') {
      const fileBuffer = await fs.readFile(filePath)

      const parser = new PDFParse({
        data: fileBuffer,
      })

      try {
        const result = await parser.getText()
        extractedText = result.text
      } finally {
        await parser.destroy()
      }
    } 
    
    else if (extension === '.docx') {
      const result = await mammoth.extractRawText({
        path: filePath,
      })

      extractedText = result.value
    } 
    
    else {
      throw new Error('Unsupported resume format.')
    }

    extractedText = extractedText.trim()

    if (!extractedText) {
      throw new Error(
        'No readable text found in the resume. Please upload a text-based PDF or DOCX.'
      )
    }

    return extractedText

  } catch (error) {
    console.error('Resume extraction failed:', error.message)
    throw new Error(error.message || 'Failed to extract resume text.')
  }
}

export default extractResumeText
