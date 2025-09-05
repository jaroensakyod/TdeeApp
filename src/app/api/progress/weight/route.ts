import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schemas
const weightLogSchema = z.object({
  weight: z.number().min(20).max(300), // reasonable weight range in kg
  logDate: z.string().datetime(),
  notes: z.string().optional(),
});

const getWeightLogsSchema = z.object({
  userId: z.string().transform(Number),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  limit: z.string().transform(Number).optional(),
});

// GET - Retrieve weight logs for a user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params = Object.fromEntries(searchParams.entries());
    
    const { userId, startDate, endDate, limit } = getWeightLogsSchema.parse(params);

    const whereClause: any = { userId };
    
    if (startDate || endDate) {
      whereClause.logDate = {};
      if (startDate) whereClause.logDate.gte = new Date(startDate);
      if (endDate) whereClause.logDate.lte = new Date(endDate);
    }

    const weightLogs = await prisma.weightLog.findMany({
      where: whereClause,
      orderBy: { logDate: 'desc' },
      take: limit || 50,
      select: {
        id: true,
        weight: true,
        logDate: true,
        notes: true,
        createdAt: true,
      },
    });

    // Calculate weight change trends
    const trends = calculateWeightTrends(weightLogs);

    return NextResponse.json({
      success: true,
      data: {
        logs: weightLogs,
        trends,
        totalEntries: weightLogs.length,
      },
    });
  } catch (error) {
    console.error('Error fetching weight logs:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid parameters', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch weight logs' },
      { status: 500 }
    );
  }
}

// POST - Add new weight log entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body;
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    const validatedData = weightLogSchema.parse(body);

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Create weight log entry
    const weightLog = await prisma.weightLog.create({
      data: {
        userId,
        weight: validatedData.weight,
        logDate: new Date(validatedData.logDate),
        notes: validatedData.notes,
      },
    });

    // Update user's current weight if this is the most recent entry
    const latestWeight = await prisma.weightLog.findFirst({
      where: { userId },
      orderBy: { logDate: 'desc' },
    });

    if (latestWeight?.id === weightLog.id) {
      await prisma.user.update({
        where: { id: userId },
        data: { weight: validatedData.weight },
      });
    }

    return NextResponse.json({
      success: true,
      data: weightLog,
      message: 'Weight logged successfully',
    });
  } catch (error) {
    console.error('Error creating weight log:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to create weight log' },
      { status: 500 }
    );
  }
}

// DELETE - Remove weight log entry
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const logId = searchParams.get('id');
    const userId = searchParams.get('userId');

    if (!logId || !userId) {
      return NextResponse.json(
        { success: false, error: 'Log ID and User ID are required' },
        { status: 400 }
      );
    }

    // Verify the log belongs to the user
    const weightLog = await prisma.weightLog.findFirst({
      where: {
        id: parseInt(logId),
        userId: parseInt(userId),
      },
    });

    if (!weightLog) {
      return NextResponse.json(
        { success: false, error: 'Weight log not found' },
        { status: 404 }
      );
    }

    // Delete the weight log
    await prisma.weightLog.delete({
      where: { id: parseInt(logId) },
    });

    return NextResponse.json({
      success: true,
      message: 'Weight log deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting weight log:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete weight log' },
      { status: 500 }
    );
  }
}

// Helper function to calculate weight trends
function calculateWeightTrends(weightLogs: any[]) {
  if (weightLogs.length < 2) {
    return {
      trend: 'insufficient_data',
      changeAmount: 0,
      changePercentage: 0,
      averageWeeklyChange: 0,
    };
  }

  const sortedLogs = weightLogs.sort((a, b) => new Date(a.logDate).getTime() - new Date(b.logDate).getTime());
  const firstWeight = sortedLogs[0].weight;
  const lastWeight = sortedLogs[sortedLogs.length - 1].weight;
  
  const changeAmount = lastWeight - firstWeight;
  const changePercentage = (changeAmount / firstWeight) * 100;
  
  // Calculate average weekly change
  const firstDate = new Date(sortedLogs[0].logDate);
  const lastDate = new Date(sortedLogs[sortedLogs.length - 1].logDate);
  const daysDifference = (lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24);
  const weeksDifference = daysDifference / 7;
  const averageWeeklyChange = weeksDifference > 0 ? changeAmount / weeksDifference : 0;
  
  let trend = 'stable';
  if (changeAmount > 0.5) trend = 'increasing';
  else if (changeAmount < -0.5) trend = 'decreasing';
  
  return {
    trend,
    changeAmount: Math.round(changeAmount * 100) / 100,
    changePercentage: Math.round(changePercentage * 100) / 100,
    averageWeeklyChange: Math.round(averageWeeklyChange * 100) / 100,
  };
}