import Token from '../models/Token.js';
import Business from '../models/Business.js';
import User from '../models/User.js';
import Feedback from '../models/Feedback.js';

// @desc    Get Business Analytics (Owner / Admin)
// @route   GET /api/analytics/business
// @access  Private (Owner / Admin)
export const getBusinessAnalytics = async (req, res) => {
  try {
    const businessId = req.businessId || req.query.businessId;

    if (!businessId) {
      return res.status(400).json({ success: false, message: 'Business ID is required' });
    }

    const business = await Business.findById(businessId);
    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    // 1. Status Counts Today
    const [
      waitingToday,
      servingToday,
      completedToday,
      cancelledToday,
      skippedToday,
      totalAllTime
    ] = await Promise.all([
      Token.countDocuments({ businessId, status: 'WAITING' }),
      Token.countDocuments({ businessId, status: 'SERVING' }),
      Token.countDocuments({ businessId, status: 'COMPLETED', updatedAt: { $gte: today } }),
      Token.countDocuments({ businessId, status: 'CANCELLED', updatedAt: { $gte: today } }),
      Token.countDocuments({ businessId, status: 'SKIPPED', updatedAt: { $gte: today } }),
      Token.countDocuments({ businessId })
    ]);

    const totalToday = waitingToday + servingToday + completedToday + cancelledToday + skippedToday;

    // 2. Average wait time & service time calculation from completed tokens today
    const completedTokensToday = await Token.find({
      businessId,
      status: 'COMPLETED',
      updatedAt: { $gte: today },
      servingStartedAt: { $ne: null },
      completedAt: { $ne: null }
    }).select('createdAt servingStartedAt completedAt serviceId');

    let totalWaitMinutes = 0;
    let totalServiceMinutes = 0;

    completedTokensToday.forEach((t) => {
      const waitTime = Math.max(0, (new Date(t.servingStartedAt) - new Date(t.createdAt)) / (1000 * 60));
      const serviceTime = Math.max(0, (new Date(t.completedAt) - new Date(t.servingStartedAt)) / (1000 * 60));
      totalWaitMinutes += waitTime;
      totalServiceMinutes += serviceTime;
    });

    const avgWaitTimeMinutes = completedTokensToday.length > 0
      ? Math.round(totalWaitMinutes / completedTokensToday.length)
      : business.averageServiceDuration || 15;

    const avgServiceTimeMinutes = completedTokensToday.length > 0
      ? Math.round(totalServiceMinutes / completedTokensToday.length)
      : business.averageServiceDuration || 15;

    // 3. Hourly distribution of tokens today (Peak Queue Hours)
    const allTodayTokens = await Token.find({
      businessId,
      createdAt: { $gte: today }
    }).select('createdAt');

    const hourlyCounts = Array(12).fill(0); // 8 AM to 7 PM
    allTodayTokens.forEach((t) => {
      const hour = new Date(t.createdAt).getHours();
      if (hour >= 8 && hour <= 19) {
        hourlyCounts[hour - 8]++;
      }
    });

    const hourlyData = [
      '8 AM', '9 AM', '10 AM', '11 AM', '12 PM',
      '1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM', '7 PM'
    ].map((label, idx) => ({
      hour: label,
      tokens: hourlyCounts[idx]
    }));

    // Find peak hour
    let maxHourIdx = 0;
    let maxHourCount = 0;
    hourlyCounts.forEach((count, idx) => {
      if (count > maxHourCount) {
        maxHourCount = count;
        maxHourIdx = idx;
      }
    });
    const peakHour = maxHourCount > 0 ? hourlyData[maxHourIdx].hour : '10:00 AM - 12:00 PM';

    // 4. Service popularity breakdown
    const serviceBreakdown = await Token.aggregate([
      { $match: { businessId: business._id } },
      { $group: { _id: '$serviceId', count: { $sum: 1 } } },
      { $lookup: { from: 'services', localField: '_id', foreignField: '_id', as: 'service' } },
      { $unwind: { path: '$service', preserveNullAndEmptyArrays: true } },
      { $project: { name: '$service.name', count: 1 } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // 5. Rating metrics
    const feedbackList = await Feedback.find({ businessId }).sort('-createdAt').limit(5);

    res.json({
      success: true,
      data: {
        summary: {
          totalTokensToday: totalToday,
          waitingNow: waitingToday,
          servingNow: servingToday,
          completedToday,
          cancelledToday,
          skippedToday,
          totalAllTime,
          avgWaitTimeMinutes,
          avgServiceTimeMinutes,
          peakHour,
          rating: business.rating || 5.0,
          ratingCount: business.ratingCount || 0
        },
        hourlyActivity: hourlyData,
        servicePopularity: serviceBreakdown.map((s) => ({
          name: s.name || 'Standard Service',
          count: s.count
        })),
        recentFeedback: feedbackList
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get Platform Analytics (Admin)
// @route   GET /api/analytics/platform
// @access  Private (Admin)
export const getPlatformAnalytics = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalBusinesses,
      activeBusinesses,
      suspendedBusinesses,
      totalUsers,
      customersCount,
      ownersCount,
      staffCount,
      totalTokens,
      completedTokens,
      waitingTokens,
      todayTokens
    ] = await Promise.all([
      Business.countDocuments(),
      Business.countDocuments({ isSuspended: false }),
      Business.countDocuments({ isSuspended: true }),
      User.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'business_owner' }),
      User.countDocuments({ role: 'staff' }),
      Token.countDocuments(),
      Token.countDocuments({ status: 'COMPLETED' }),
      Token.countDocuments({ status: 'WAITING' }),
      Token.countDocuments({ createdAt: { $gte: today } })
    ]);

    // Category breakdown
    const categoryStats = await Business.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        businesses: {
          total: totalBusinesses,
          active: activeBusinesses,
          suspended: suspendedBusinesses,
          categories: categoryStats.map((c) => ({ category: c._id, count: c.count }))
        },
        users: {
          total: totalUsers,
          customers: customersCount,
          owners: ownersCount,
          staff: staffCount
        },
        tokens: {
          total: totalTokens,
          completed: completedTokens,
          waiting: waitingTokens,
          today: todayTokens
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
