import { getDashboardOverview } from '../services/dashboard.service.js';

/**
 * GET /api/dashboard
 */
export async function getDashboard(req, res, next) {
  try {
    const overview = await getDashboardOverview(req.user._id);
    res.status(200).json(overview);
  } catch (error) {
    next(error);
  }
}
