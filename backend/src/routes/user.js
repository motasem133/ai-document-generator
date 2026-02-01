const express = require('express');
const { pool } = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get user profile
router.get('/profile', async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      'SELECT id, email, first_name, last_name, created_at FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = result.rows[0];
    res.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        createdAt: user.created_at
      }
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
});

// Get usage statistics
router.get('/usage', async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    // Get current subscription
    const subResult = await pool.query(
      `SELECT sp.documents_per_month, sp.name
       FROM user_subscriptions us
       JOIN subscription_plans sp ON us.plan_id = sp.id
       WHERE us.user_id = $1 AND us.status = 'active'
       ORDER BY us.created_at DESC
       LIMIT 1`
    );

    let limit = 5; // Default free plan
    let planName = 'free';

    if (subResult.rows.length > 0) {
      limit = subResult.rows[0].documents_per_month;
      planName = subResult.rows[0].name;
    } else {
      // Check free plan
      const freePlan = await pool.query(
        'SELECT documents_per_month FROM subscription_plans WHERE name = $1',
        ['free']
      );
      if (freePlan.rows.length > 0) {
        limit = freePlan.rows[0].documents_per_month;
      }
    }

    // Get current usage
    const usageResult = await pool.query(
      `SELECT COUNT(*) as count
       FROM usage_tracking
       WHERE user_id = $1 AND month = $2 AND year = $3`,
      [userId, currentMonth, currentYear]
    );

    const currentUsage = parseInt(usageResult.rows[0].count);

    // Get total documents
    const totalDocsResult = await pool.query(
      'SELECT COUNT(*) as count FROM documents WHERE user_id = $1',
      [userId]
    );

    const totalDocuments = parseInt(totalDocsResult.rows[0].count);

    res.json({
      usage: {
        currentMonth,
        currentYear,
        currentUsage,
        limit,
        remaining: Math.max(0, limit - currentUsage),
        planName,
        totalDocuments
      }
    });
  } catch (error) {
    console.error('Error fetching usage:', error);
    res.status(500).json({ message: 'Failed to fetch usage statistics' });
  }
});

module.exports = router;

