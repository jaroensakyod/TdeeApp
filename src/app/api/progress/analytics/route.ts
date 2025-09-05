import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schema
const analyticsSchema = z.object({
  userId: z.string().transform(Number),
  period: z.enum(['week', 'month', 'quarter', 'year']).default('month'),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

// GET - Retrieve comprehensive analytics for a user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params = Object.fromEntries(searchParams.entries());
    
    const { userId, period, startDate, endDate } = analyticsSchema.parse(params);

    // Calculate date range based on period
    const dateRange = calculateDateRange(period, startDate, endDate);

    // Fetch all progress data in parallel
    const [weightData, measurementData, goalData, dailyLogData, user] = await Promise.all([
      getWeightAnalytics(userId, dateRange),
      getMeasurementAnalytics(userId, dateRange),
      getGoalAnalytics(userId),
      getDailyLogAnalytics(userId, dateRange),
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          weight: true,
          height: true,
          age: true,
          gender: true,
          goal: true,
          tdee: true,
          targetCalories: true,
        },
      }),
    ]);

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Calculate BMI if height and weight are available
    const bmi = user.height && user.weight 
      ? calculateBMI(user.weight, user.height)
      : null;

    // Generate insights and recommendations
    const insights = generateInsights({
      user,
      weightData,
      measurementData,
      goalData,
      dailyLogData,
      bmi,
    });

    return NextResponse.json({
      success: true,
      data: {
        user: {
          ...user,
          bmi,
        },
        period,
        dateRange,
        weight: weightData,
        measurements: measurementData,
        goals: goalData,
        nutrition: dailyLogData,
        insights,
      },
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid parameters', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}

// Helper functions
function calculateDateRange(period: string, startDate?: string, endDate?: string) {
  const end = endDate ? new Date(endDate) : new Date();
  let start: Date;

  if (startDate) {
    start = new Date(startDate);
  } else {
    switch (period) {
      case 'week':
        start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'quarter':
        start = new Date(end.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case 'year':
        start = new Date(end.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
  }

  return { start, end };
}

async function getWeightAnalytics(userId: number, dateRange: { start: Date; end: Date }) {
  const weightLogs = await prisma.weightLog.findMany({
    where: {
      userId,
      logDate: {
        gte: dateRange.start,
        lte: dateRange.end,
      },
    },
    orderBy: { logDate: 'asc' },
    select: {
      weight: true,
      logDate: true,
    },
  });

  if (weightLogs.length === 0) {
    return {
      logs: [],
      trend: 'no_data',
      change: 0,
      averageWeeklyChange: 0,
      chartData: [],
    };
  }

  const firstWeight = weightLogs[0].weight;
  const lastWeight = weightLogs[weightLogs.length - 1].weight;
  const change = lastWeight - firstWeight;
  
  const daysDifference = (dateRange.end.getTime() - dateRange.start.getTime()) / (1000 * 60 * 60 * 24);
  const weeksDifference = daysDifference / 7;
  const averageWeeklyChange = weeksDifference > 0 ? change / weeksDifference : 0;

  let trend = 'stable';
  if (change > 0.5) trend = 'increasing';
  else if (change < -0.5) trend = 'decreasing';

  const chartData = weightLogs.map(log => ({
    date: log.logDate.toISOString().split('T')[0],
    weight: log.weight,
  }));

  return {
    logs: weightLogs,
    trend,
    change: Math.round(change * 100) / 100,
    averageWeeklyChange: Math.round(averageWeeklyChange * 100) / 100,
    chartData,
  };
}

async function getMeasurementAnalytics(userId: number, dateRange: { start: Date; end: Date }) {
  const measurements = await prisma.bodyMeasurement.findMany({
    where: {
      userId,
      logDate: {
        gte: dateRange.start,
        lte: dateRange.end,
      },
    },
    orderBy: { logDate: 'asc' },
  });

  if (measurements.length === 0) {
    return {
      logs: [],
      trends: {},
      chartData: [],
    };
  }

  const measurementFields = ['chest', 'waist', 'hips', 'thigh', 'arm', 'neck', 'bodyFat', 'muscleMass'];
  const trends: any = {};
  const chartData: any = {};

  measurementFields.forEach(field => {
    const validMeasurements = measurements.filter(m => m[field as keyof typeof m] !== null);
    
    if (validMeasurements.length >= 2) {
      const first = validMeasurements[0][field as keyof typeof validMeasurements[0]] as number;
      const last = validMeasurements[validMeasurements.length - 1][field as keyof typeof validMeasurements[0]] as number;
      const change = last - first;
      const changePercentage = (change / first) * 100;
      
      trends[field] = {
        change: Math.round(change * 100) / 100,
        changePercentage: Math.round(changePercentage * 100) / 100,
        trend: change > 0.5 ? 'increasing' : change < -0.5 ? 'decreasing' : 'stable',
      };

      chartData[field] = validMeasurements.map(m => ({
        date: m.logDate.toISOString().split('T')[0],
        value: m[field as keyof typeof m],
      }));
    }
  });

  return {
    logs: measurements,
    trends,
    chartData,
  };
}

async function getGoalAnalytics(userId: number) {
  const goals = await prisma.progressGoal.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

  const activeGoals = goals.filter(g => g.isActive);
  const completedGoals = goals.filter(g => g.isCompleted);
  
  const goalsByType = goals.reduce((acc, goal) => {
    acc[goal.goalType] = (acc[goal.goalType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const averageProgress = activeGoals.length > 0 
    ? activeGoals.reduce((sum, goal) => {
        const progress = calculateGoalProgress(goal);
        return sum + progress.percentage;
      }, 0) / activeGoals.length
    : 0;

  return {
    total: goals.length,
    active: activeGoals.length,
    completed: completedGoals.length,
    completionRate: goals.length > 0 ? (completedGoals.length / goals.length) * 100 : 0,
    averageProgress: Math.round(averageProgress * 100) / 100,
    goalsByType,
    recentGoals: goals.slice(0, 5),
  };
}

async function getDailyLogAnalytics(userId: number, dateRange: { start: Date; end: Date }) {
  const dailyLogs = await prisma.dailyLog.findMany({
    where: {
      userId,
      logDate: {
        gte: dateRange.start,
        lte: dateRange.end,
      },
    },
    orderBy: { logDate: 'asc' },
  });

  if (dailyLogs.length === 0) {
    return {
      logs: [],
      averages: {},
      chartData: [],
    };
  }

  const averages = {
    calories: Math.round(dailyLogs.reduce((sum, log) => sum + log.totalCalories, 0) / dailyLogs.length),
    protein: Math.round(dailyLogs.reduce((sum, log) => sum + log.totalProtein, 0) / dailyLogs.length * 100) / 100,
    carbs: Math.round(dailyLogs.reduce((sum, log) => sum + log.totalCarbs, 0) / dailyLogs.length * 100) / 100,
    fat: Math.round(dailyLogs.reduce((sum, log) => sum + log.totalFat, 0) / dailyLogs.length * 100) / 100,
    caloriesBurned: Math.round(dailyLogs.reduce((sum, log) => sum + log.caloriesBurned, 0) / dailyLogs.length),
  };

  const chartData = dailyLogs.map(log => ({
    date: log.logDate.toISOString().split('T')[0],
    calories: log.totalCalories,
    protein: log.totalProtein,
    carbs: log.totalCarbs,
    fat: log.totalFat,
    caloriesBurned: log.caloriesBurned,
    netCalories: log.netCalories,
  }));

  return {
    logs: dailyLogs,
    averages,
    chartData,
  };
}

function calculateBMI(weight: number, height: number): { value: number; category: string } {
  const bmi = weight / Math.pow(height / 100, 2);
  let category = 'Normal';
  
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi >= 25 && bmi < 30) category = 'Overweight';
  else if (bmi >= 30) category = 'Obese';
  
  return {
    value: Math.round(bmi * 100) / 100,
    category,
  };
}

function calculateGoalProgress(goal: any) {
  if (!goal.currentValue || !goal.targetValue) {
    return { percentage: 0 };
  }

  let percentage = 0;
  
  switch (goal.goalType) {
    case 'weight_loss':
    case 'body_fat_reduction':
      const lost = goal.currentValue - goal.targetValue;
      const totalToLose = goal.currentValue - goal.targetValue;
      percentage = totalToLose > 0 ? Math.min((lost / totalToLose) * 100, 100) : 0;
      break;
      
    case 'weight_gain':
    case 'muscle_gain':
      const gained = goal.currentValue - (goal.currentValue - goal.targetValue);
      percentage = goal.targetValue > 0 ? Math.min((gained / goal.targetValue) * 100, 100) : 0;
      break;
      
    default:
      percentage = 0;
  }
  
  return { percentage: Math.round(percentage * 100) / 100 };
}

function generateInsights(data: any) {
  const insights = [];
  
  // Weight insights
  if (data.weightData.trend === 'decreasing' && data.user.goal === 'weight_loss') {
    insights.push({
      type: 'positive',
      category: 'weight',
      message: `Great progress! You've lost ${Math.abs(data.weightData.change)} kg in this period.`,
    });
  } else if (data.weightData.trend === 'increasing' && data.user.goal === 'weight_gain') {
    insights.push({
      type: 'positive',
      category: 'weight',
      message: `Excellent! You've gained ${data.weightData.change} kg towards your goal.`,
    });
  }
  
  // BMI insights
  if (data.bmi) {
    if (data.bmi.category === 'Normal') {
      insights.push({
        type: 'positive',
        category: 'health',
        message: `Your BMI of ${data.bmi.value} is in the healthy range.`,
      });
    } else {
      insights.push({
        type: 'info',
        category: 'health',
        message: `Your BMI is ${data.bmi.value} (${data.bmi.category}). Consider consulting with a healthcare provider.`,
      });
    }
  }
  
  // Goal insights
  if (data.goalData.averageProgress > 75) {
    insights.push({
      type: 'positive',
      category: 'goals',
      message: `You're making excellent progress on your goals with ${data.goalData.averageProgress}% average completion.`,
    });
  } else if (data.goalData.averageProgress < 25) {
    insights.push({
      type: 'warning',
      category: 'goals',
      message: 'Consider reviewing your goals and breaking them into smaller, achievable milestones.',
    });
  }
  
  // Nutrition insights
  if (data.nutrition.averages.calories && data.user.targetCalories) {
    const calorieDeviation = Math.abs(data.nutrition.averages.calories - data.user.targetCalories);
    if (calorieDeviation > 200) {
      insights.push({
        type: 'warning',
        category: 'nutrition',
        message: `Your average daily calories (${data.nutrition.averages.calories}) differ significantly from your target (${data.user.targetCalories}).`,
      });
    }
  }
  
  return insights;
}