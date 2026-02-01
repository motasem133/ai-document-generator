const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticate } = require('../middleware/auth');
const { checkUsageLimit, recordUsage } = require('../middleware/usageLimiter');
const { generateDocument } = require('../services/openaiService');
const { generatePDFBuffer } = require('../services/pdfService');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Generate document
router.post('/generate',
  checkUsageLimit,
  [
    body('prompt').trim().notEmpty().withMessage('Prompt is required'),
    body('documentType').optional().trim()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { prompt, documentType } = req.body;
      const userId = req.user.id;

      // Generate document using OpenAI
      const generated = await generateDocument(prompt, documentType);

      // Save document to database
      const result = await pool.query(
        `INSERT INTO documents (user_id, title, content, html_content, prompt)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, title, content, html_content, created_at`,
        [userId, generated.title, generated.content, generated.htmlContent, prompt]
      );

      const document = result.rows[0];

      // Record usage
      await recordUsage(userId, document.id);

      res.status(201).json({
        message: 'Document generated successfully',
        document: {
          id: document.id,
          title: document.title,
          content: document.content,
          htmlContent: document.html_content,
          createdAt: document.created_at,
          usageInfo: req.usageInfo
        }
      });
    } catch (error) {
      console.error('Document generation error:', error);
      res.status(500).json({ message: error.message || 'Failed to generate document' });
    }
  }
);

// Generate PDF
router.post('/:id/pdf', async (req, res) => {
  try {
    const documentId = parseInt(req.params.id);
    const userId = req.user.id;

    // Get document
    const result = await pool.query(
      'SELECT html_content, title FROM documents WHERE id = $1 AND user_id = $2',
      [documentId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const { html_content, title } = result.rows[0];

    // Generate PDF
    const pdfBuffer = await generatePDFBuffer(html_content);

    // Update document with PDF URL (in production, upload to S3 or similar)
    const pdfUrl = `/api/documents/${documentId}/pdf`;
    await pool.query('UPDATE documents SET pdf_url = $1 WHERE id = $2', [pdfUrl, documentId]);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${title.replace(/[^a-z0-9]/gi, '_')}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ message: 'Failed to generate PDF' });
  }
});

// Get all user documents
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      `SELECT id, title, content, html_content, pdf_url, created_at, updated_at
       FROM documents
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    );

    res.json({
      documents: result.rows.map(doc => ({
        id: doc.id,
        title: doc.title,
        content: doc.content,
        htmlContent: doc.html_content,
        pdfUrl: doc.pdf_url,
        createdAt: doc.created_at,
        updatedAt: doc.updated_at
      }))
    });
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({ message: 'Failed to fetch documents' });
  }
});

// Get single document
router.get('/:id', async (req, res) => {
  try {
    const documentId = parseInt(req.params.id);
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT id, title, content, html_content, pdf_url, created_at, updated_at
       FROM documents
       WHERE id = $1 AND user_id = $2`,
      [documentId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const doc = result.rows[0];
    res.json({
      document: {
        id: doc.id,
        title: doc.title,
        content: doc.content,
        htmlContent: doc.html_content,
        pdfUrl: doc.pdf_url,
        createdAt: doc.created_at,
        updatedAt: doc.updated_at
      }
    });
  } catch (error) {
    console.error('Error fetching document:', error);
    res.status(500).json({ message: 'Failed to fetch document' });
  }
});

// Delete document
router.delete('/:id', async (req, res) => {
  try {
    const documentId = parseInt(req.params.id);
    const userId = req.user.id;

    const result = await pool.query(
      'DELETE FROM documents WHERE id = $1 AND user_id = $2 RETURNING id',
      [documentId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Document not found' });
    }

    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({ message: 'Failed to delete document' });
  }
});

module.exports = router;

