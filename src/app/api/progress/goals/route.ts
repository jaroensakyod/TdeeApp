import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schemas
const progressGoalSchema = z.object({
  goalType: z.enum(['weight_loss', 'weight_gain', 'muscle_gain', 'body_fat_reduction', 'measurement']),
  targetValue: z.number().min(0),
  currentValue: z.number().min(0).optional(),
  unit: z.string().min(1).max(10), // "kg", "cm", "%", etc.
  targetDate: z.string().datetime().optional(),
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  isActive: z.boolean().default(true),
});

const updateGoalSchema = progressGoalSchema.partial().extend({
  id: z.number(),
  isCompleted: z.boolean().optional(),
});

const getGoalsSchema = z.object({
  userId: z.string().transform(Number),
  isActive: z.string().transform(val => val === 'true').optional(),
  goalType: z.string().optional(),
});

// GET - Retrieve progress goals for a user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params = Object.fromEntries(searchParams.entries());
    
    const { userId, isActive, goalType } = getGoalsSchema.parse(params);

    const whereClause: any = { userId };
    
    if (isActive !== undefined) {
      whereClause.isActive = isActive;
    }
    
    if (goalType) {
      whereClause.goalType = goalType;
    }

    const goals = await prisma.progressGoal.findMany({
      where: whereClause,
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        goalType: true,
        targetValue: true,
        currentValue: true,
        unit: true,
        targetDate: true,
        isActive: true,
        isCompleted: true,
        title: true,
        description: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Calculate progress for each goal
    const goalsWithProgress = goals.map(goal => {
      const progress = calculateGoalProgress(goal);
      return {
        ...goal,
        progress,
      };
    });

    // Get summary statistics
    const summary = {
      totalGoals: goals.length,
      activeGoals: goals.filter(g => g.isActive).length,
      completedGoals: goals.filter(g => g.isCompleted).length,
      averageProgress: goalsWithProgress.reduce((sum, g) => sum + g.progress.percentage, 0) / goals.length || 0,
    };

    return NextResponse.json({
      success: true,
      data: {
        goals: goalsWithProgress,
        summary,
      },
    });
  } catch (error) {
    console.error('Error fetching progress goals:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid parameters', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch progress goals' },
      { status: 500 }
    );
  }
}

// POST - Create new progress goal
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

    const validatedData = progressGoalSchema.parse(body);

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

    // Set initial current value based on goal type and user data
    let currentValue = validatedData.currentValue;
    if (!currentValue) {
      currentValue = getInitialCurrentValue(validatedData.goalType, user);
    }

    // Create progress goal
    const goal = await prisma.progressGoal.create({
      data: {
        userId,
        goalType: validatedData.goalType,
        targetValue: validatedData.targetValue,
        currentValue,
        unit: validatedData.unit,
        targetDate: validatedData.targetDate ? new Date(validatedData.targetDate) : null,
        title: validatedData.title,
        description: validatedData.description,
        isActive: validatedData.isActive,
      },
    });

    const progress = calculateGoalProgress(goal);

    return NextResponse.json({
      success: true,
      data: {
        ...goal,
        progress,
      },
      message: 'Progress goal created successfully',
    });
  } catch (error) {
    console.error('Error creating progress goal:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to create progress goal' },
      { status: 500 }
    );
  }
}

// PUT - Update progress goal
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body;
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    const validatedData = updateGoalSchema.parse(body);

    // Verify the goal belongs to the user
    const existingGoal = await prisma.progressGoal.findFirst({
      where: {
        id: validatedData.id,
        userId,
      },
    });

    if (!existingGoal) {
      return NextResponse.json(
        { success: false, error: 'Progress goal not found' },
        { status: 404 }
      );
    }

    // Check if goal should be marked as completed
    let isCompleted = validatedData.isCompleted;
    if (!isCompleted && validatedData.currentValue && validatedData.targetValue) {
      isCompleted = checkGoalCompletion(
        validatedData.goalType || existingGoal.goalType,
        validatedData.currentValue,
        validatedData.targetValue
      );
    }

    // Update the goal
    const updatedGoal = await prisma.progressGoal.update({
      where: { id: validatedData.id },
      data: {
        ...validatedData,
        targetDate: validatedData.targetDate ? new Date(validatedData.targetDate) : undefined,
        isCompleted,
        updatedAt: new Date(),
      },
    });

    const progress = calculateGoalProgress(updatedGoal);

    return NextResponse.json({
      success: true,
      data: {
        ...updatedGoal,
        progress,
      },
      message: 'Progress goal updated successfully',
    });
  } catch (error) {
    console.error('Error updating progress goal:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to update progress goal' },
      { status: 500 }
    );
  }
}

// DELETE - Remove progress goal
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const goalId = searchParams.get('id');
    const userId = searchParams.get('userId');

    if (!goalId || !userId) {
      return NextResponse.json(
        { success: false, error: 'Goal ID and User ID are required' },
        { status: 400 }
      );
    }

    // Verify the goal belongs to the user
    const goal = await prisma.progressGoal.findFirst({
      where: {
        id: parseInt(goalId),
        userId: parseInt(userId),
      },
    });

    if (!goal) {
      return NextResponse.json(
        { success: false, error: 'Progress goal not found' },
        { status: 404 }
      );
    }

    // Delete the goal
    await prisma.progressGoal.delete({
      where: { id: parseInt(goalId) },
    });

    return NextResponse.json({
      success: true,
      message: 'Progress goal deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting progress goal:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete progress goal' },
      { status: 500 }
    );
  }
}

// Helper functions
function getInitialCurrentValue(goalType: string, user: any): number {
  switch (goalType) {
    case 'weight_loss':
    case 'weight_gain':
      return user.weight || 0;
    case 'muscle_gain':
      return 0; // Will be updated from body measurements
    case 'body_fat_reduction':
      return 0; // Will be updated from body measurements
    case 'measurement':
      return 0; // Will be updated from body measurements
    default:
      return 0;
  }
}

function calculateGoalProgress(goal: any) {
  if (!goal.currentValue || !goal.targetValue) {
    return {
      percentage: 0,
      remaining: goal.targetValue || 0,
      status: 'not_started',
    };
  }

  let percentage = 0;
  let remaining = 0;
  
  switch (goal.goalType) {
    case 'weight_loss':
    case 'body_fat_reduction':
      // For reduction goals, progress is measured by how much has been lost
      const lost = goal.currentValue - goal.targetValue;
      const totalToLose = goal.currentValue - goal.targetValue;
      percentage = totalToLose > 0 ? Math.min((lost / totalToLose) * 100, 100) : 0;
      remaining = Math.max(goal.currentValue - goal.targetValue, 0);
      break;
      
    case 'weight_gain':
    case 'muscle_gain':
      // For gain goals, progress is measured by how much has been gained
      const gained = goal.currentValue - (goal.currentValue - goal.targetValue);
      percentage = goal.targetValue > 0 ? Math.min((gained / goal.targetValue) * 100, 100) : 0;
      remaining = Math.max(goal.targetValue - goal.currentValue, 0);
      break;
      
    case 'measurement':
      // For measurement goals, assume it's a reduction goal
      const measurementLost = goal.currentValue - goal.targetValue;
      const totalMeasurementToLose = goal.currentValue - goal.targetValue;
      percentage = totalMeasurementToLose > 0 ? Math.min((measurementLost / totalMeasurementToLose) * 100, 100) : 0;
      remaining = Math.max(goal.currentValue - goal.targetValue, 0);
      break;
      
    default:
      percentage = 0;
      remaining = goal.targetValue;
  }
  
  let status = 'in_progress';
  if (percentage >= 100) status = 'completed';
  else if (percentage === 0) status = 'not_started';
  
  return {
    percentage: Math.round(percentage * 100) / 100,
    remaining: Math.round(remaining * 100) / 100,
    status,
  };
}

function checkGoalCompletion(goalType: string, currentValue: number, targetValue: number): boolean {
  switch (goalType) {
    case 'weight_loss':
    case 'body_fat_reduction':
      return currentValue <= targetValue;
    case 'weight_gain':
    case 'muscle_gain':
      return currentValue >= targetValue;
    case 'measurement':
      return currentValue <= targetValue; // Assume measurement goals are reduction goals
    default:
      return false;
  }
}