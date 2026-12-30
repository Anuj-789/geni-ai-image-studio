
import User from "../models/User.js";
import Image from "../models/Image.js";
import DailyUsage from "../models/DailyUsage.js";

// Get current date in India
const getIndiaDateRange = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  const dateKey = `${values.year}-${values.month}-${values.day}`;

  const startDate = new Date(
    `${dateKey}T00:00:00+05:30`
  );

  const endDate = new Date(
    startDate.getTime() + 24 * 60 * 60 * 1000
  );

  return {
    dateKey,
    startDate,
    endDate,
  };
};

// Admin dashboard statistics
const getAdminDashboardStats = async (req, res, next) => {
  try {
    const {
      dateKey,
      startDate,
      endDate,
    } = getIndiaDateRange();

    const [
      totalUsers,
      verifiedUsers,
      totalImages,
      todayUsers,
      todayImages,
      textToImageCount,
      exploreStylesCount,
      todayUsage,
    ] = await Promise.all([
      // Total registered users
      User.countDocuments(),

      // Email verified users
      User.countDocuments({
        isEmailVerified: true,
      }),

      // Total generated images
      Image.countDocuments(),

      // Users registered today
      User.countDocuments({
        createdAt: {
          $gte: startDate,
          $lt: endDate,
        },
      }),

      // Images generated today
      Image.countDocuments({
        createdAt: {
          $gte: startDate,
          $lt: endDate,
        },
      }),

      // All-time Text-to-Image count
      Image.countDocuments({
        generationType: "text-to-image",
      }),

      // All-time Explore Styles count
      Image.countDocuments({
        generationType: "explore-styles",
      }),

      // Total successful usage reservations today
      DailyUsage.aggregate([
        {
          $match: {
            dateKey,
          },
        },
        {
          $group: {
            _id: null,
            totalUsed: {
              $sum: "$usedCount",
            },
          },
        },
      ]),
    ]);

    const totalGeneratedToday =
      todayUsage[0]?.totalUsed || 0;

    return res.status(200).json({
      success: true,
      data: {
        date: dateKey,

        users: {
          total: totalUsers,
          verified: verifiedUsers,
          unverified: totalUsers - verifiedUsers,
          registeredToday: todayUsers,
        },

        images: {
          total: totalImages,
          generatedToday: todayImages,
          textToImage: textToImageCount,
          exploreStyles: exploreStylesCount,
        },

        usage: {
          totalGeneratedToday,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export {
  getAdminDashboardStats,
};
