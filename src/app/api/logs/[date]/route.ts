import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';

interface RouteParams {
  params: {
    date: string;
  };
}

// GET - Get daily logs for specific date
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: 'กรุณาเข้าสู่ระบบ' },
        { status: 401 }
      );
    }
    
    const { date } = params;
    
    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { error: 'รูปแบบวันที่ไม่ถูกต้อง ต้องเป็น YYYY-MM-DD' },
        { status: 400 }
      );
    }
    
    const targetDate = new Date(date + 'T00:00:00.000Z');
    
    // Get daily log with food and exercise logs
    const [foodLogs, exerciseLogs] = await Promise.all([
      prisma.foodLog.findMany({
        where: {
          userId: user.userId,
          date: targetDate,
        },
        include: {
          food: {
            select: {
              name: true,
              servingUnit: true,
              calories: true,
              carbs: true,
              protein: true,
              fat: true,
            },
          },
        },
        orderBy: {
          createdAt: 'asc',
        },
      }),
      prisma.exerciseLog.findMany({
        where: {
          userId: user.userId,
          date: targetDate,
        },
        include: {
          exercise: {
            select: {
              name: true,
              metsValue: true,
            },
          },
        },
        orderBy: {
          createdAt: 'asc',
        },
      }),
    ]);
    
    // Calculate totals
    const totalCaloriesConsumed = foodLogs.reduce((sum, log) => sum + log.calories, 0);
    const totalCarbs = foodLogs.reduce((sum, log) => sum + log.carbs, 0);
    const totalProtein = foodLogs.reduce((sum, log) => sum + log.protein, 0);
    const totalFat = foodLogs.reduce((sum, log) => sum + log.fat, 0);
    const totalCaloriesBurned = exerciseLogs.reduce((sum, log) => sum + log.caloriesBurned, 0);
    const totalExerciseDuration = exerciseLogs.reduce((sum, log) => sum + log.duration, 0);
    
    // Get user's target calories from profile
    const userProfile = await prisma.user.findUnique({
      where: { id: user.userId },
      select: {
        gender: true,
        age: true,
        weight: true,
        height: true,
        activityLevel: true,
        goal: true,
      },
    });
    
    let targetCalories = null;
    let netCalories = null;
    
    if (userProfile?.gender && userProfile?.age && userProfile?.weight && userProfile?.height && userProfile?.activityLevel && userProfile?.goal) {
      try {
        // Import TDEE calculation (we'll need to import this)
        const { calculateCompleteTDEE } = await import('@/lib/tdee');
        const tdeeResult = calculateCompleteTDEE({
          gender: userProfile.gender as 'male' | 'female',
          age: userProfile.age,
          weight: userProfile.weight,
          height: userProfile.height,
          activityLevel: userProfile.activityLevel as any,
          goal: userProfile.goal as any,
        });
        targetCalories = tdeeResult.targetCalories;
        netCalories = totalCaloriesConsumed - totalCaloriesBurned;
      } catch (error) {
        console.error('TDEE calculation error:', error);
      }
    }
    
    return NextResponse.json({
      date,
      summary: {
        totalCaloriesConsumed,
        totalCaloriesBurned,
        netCalories,
        targetCalories,
        remainingCalories: targetCalories ? targetCalories - (totalCaloriesConsumed - totalCaloriesBurned) : null,
        macros: {
          carbs: Math.round(totalCarbs * 10) / 10,
          protein: Math.round(totalProtein * 10) / 10,
          fat: Math.round(totalFat * 10) / 10,
        },
        exercise: {
          totalDuration: totalExerciseDuration,
          totalCaloriesBurned,
        },
      },
      logs: {
        foods: foodLogs,
        exercises: exerciseLogs,
      },
    });
    
  } catch (error) {
    console.error('Get daily logs error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในระบบ' },
      { status: 500 }
    );
  }
}