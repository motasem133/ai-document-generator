const express = require('express');
const { pool } = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all available plans
router.get('/plans', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, price_monthly, documents_per_month, features FROM subscription_plans ORDER BY price_monthly'
    );

    res.json({
      plans: result.rows.map(plan => ({
        id: plan.id,
        name: plan.name,
        priceMonthly: parseFloat(plan.price_monthly),
        documentsPerMonth: plan.documents_per_month,
        features: plan.features
      }))
    });
  } catch (error) {
    console.error('Error fetching plans:', error);
    res.status(500).json({ message: 'Failed to fetch subscription plans' });
  }
});

// Get user's current subscription
router.get('/current', async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT us.id, us.status, us.current_period_start, us.current_period_end,
              sp.id as plan_id, sp.name, sp.price_monthly, sp.documents_per_month, sp.features
       FROM user_subscriptions us
       JOIN subscription_plans sp ON us.plan_id = sp.id
       WHERE us.user_id = $1 AND us.status = 'active'
       ORDER BY us.created_at DESC
       LIMIT 1`,
      [userId]
    );

    if (result.rows.length === 0) {
      // Return free plan as default
      const freePlan = await pool.query(
        'SELECT id, name, price_monthly, documents_per_month, features FROM subscription_plans WHERE name = $1',
        ['free']
      );
      
      if (freePlan.rows.length > 0) {
        return res.json({
          subscription: {
            plan: {
              id: freePlan.rows[0].id,
              name: freePlan.rows[0].name,
              priceMonthly: parseFloat(freePlan.rows[0].price_monthly),
              documentsPerMonth: freePlan.rows[0].documents_per_month,
              features: freePlan.rows[0].features
            },
            status: 'active'
          }
        });
      }
      
      return res.status(404).json({ message: 'No subscription found' });
    }

    const sub = result.rows[0];
    res.json({
      subscription: {
        id: sub.id,
        plan: {
          id: sub.plan_id,
          name: sub.name,
          priceMonthly: parseFloat(sub.price_monthly),
          documentsPerMonth: sub.documents_per_month,
          features: sub.features
        },
        status: sub.status,
        currentPeriodStart: sub.current_period_start,
        currentPeriodEnd: sub.current_period_end
      }
    });
  } catch (error) {
    console.error('Error fetching subscription:', error);
    res.status(500).json({ message: 'Failed to fetch subscription' });
  }
});

// Update subscription (in production, integrate with payment processor)
router.post('/update', async (req, res) => {
  try {
    const userId = req.user.id;
    const { planId } = req.body;

    if (!planId) {
      return res.status(400).json({ message: 'Plan ID is required' });
    }

    // Verify plan exists
    const planResult = await pool.query('SELECT id FROM subscription_plans WHERE id = $1', [planId]);
    if (planResult.rows.length === 0) {
      return res.status(404).json({ message: 'Plan not found' });
    }

    // Deactivate current subscription
    await pool.query(
      'UPDATE user_subscriptions SET status = $1 WHERE user_id = $2 AND status = $3',
      ['inactive', userId, 'active']
    );

    // Create new subscription
    const periodStart = new Date();
    const periodEnd = new Date();
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const result = await pool.query(
      `INSERT INTO user_subscriptions (user_id, plan_id, current_period_start, current_period_end)
       VALUES ($1, $2, $3, $4)
       RETURNING id, status, current_period_start, current_period_end`,
      [userId, planId, periodStart, periodEnd]
    );

    res.json({
      message: 'Subscription updated successfully',
      subscription: {
        id: result.rows[0].id,
        status: result.rows[0].status,
        currentPeriodStart: result.rows[0].current_period_start,
        currentPeriodEnd: result.rows[0].current_period_end
      }
    });
  } catch (error) {
    console.error('Error updating subscription:', error);
    res.status(500).json({ message: 'Failed to update subscription' });
  }
});

module.exports = router;

