const { pool } = require('../config/database');

const checkUsageLimit = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    // Get user's current subscription plan
    const subscriptionResult = await pool.query(
      `SELECT sp.documents_per_month, sp.name
       FROM user_subscriptions us
       JOIN subscription_plans sp ON us.plan_id = sp.id
       WHERE us.user_id = $1 AND us.status = 'active'
       ORDER BY us.created_at DESC
       LIMIT 1`,
      [userId]
    );

    if (subscriptionResult.rows.length === 0) {
      // Default to free plan if no subscription
      const freePlanResult = await pool.query(
        'SELECT documents_per_month, name FROM subscription_plans WHERE name = $1',
        ['free']
      );
      if (freePlanResult.rows.length === 0) {
        return res.status(500).json({ message: 'Subscription plan not found' });
      }
      req.plan = freePlanResult.rows[0];
    } else {
      req.plan = subscriptionResult.rows[0];
    }

    // Get current month's usage
    const usageResult = await pool.query(
      `SELECT COUNT(*) as count
       FROM usage_tracking
       WHERE user_id = $1 AND month = $2 AND year = $3`,
      [userId, currentMonth, currentYear]
    );

    const currentUsage = parseInt(usageResult.rows[0].count);
    const limit = parseInt(req.plan.documents_per_month);

    if (currentUsage >= limit) {
      return res.status(403).json({
        message: 'Usage limit exceeded',
        currentUsage,
        limit,
        plan: req.plan.name
      });
    }

    req.usageInfo = {
      currentUsage,
      limit,
      remaining: limit - currentUsage
    };

    next();
  } catch (error) {
    console.error('Usage limit check error:', error);
    return res.status(500).json({ message: 'Error checking usage limit' });
  }
};

const recordUsage = async (userId, documentId) => {
  try {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    await pool.query(
      `INSERT INTO usage_tracking (user_id, document_id, month, year)
       VALUES ($1, $2, $3, $4)`,
      [userId, documentId, currentMonth, currentYear]
    );
  } catch (error) {
    console.error('Error recording usage:', error);
  }
};

module.exports = { checkUsageLimit, recordUsage };

