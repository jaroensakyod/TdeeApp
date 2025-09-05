import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';

const prisma = new PrismaClient();

// Export request schema
const exportRequestSchema = z.object({
  format: z.enum(['csv', 'json']),
  type: z.enum(['food_logs', 'exercise_logs', 'weight_logs', 'measurements', 'goals', 'all']),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

// Helper function to get user from session
async function getUserFromSession(request: NextRequest) {
  try {
    // For now, we'll use a simple cookie-based auth check
    // This should be replaced with proper session management
    const cookies = request.headers.get('cookie');
    if (!cookies || !cookies.includes('session=')) {
      return null;
    }
    
    // Extract user ID from cookie (simplified)
    // In production, this should use proper JWT or session validation
    const sessionMatch = cookies.match(/session=([^;]+)/);
    if (!sessionMatch) return null;
    
    // For now, return a mock user - replace with actual session validation
    return { id: 1 };
  } catch (error) {
    return null;
  }
}

// Helper function to convert data to CSV
function convertToCSV(data: any[], headers: string[]): string {
  const csvHeaders = headers.join(',');
  const csvRows = data.map(row => 
    headers.map(header => {
      const value = row[header];
      // Escape commas and quotes in CSV
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value || '';
    }).join(',')
  );
  
  return [csvHeaders, ...csvRows].join('\n');
}

// Helper function to format date range
function getDateRange(startDate?: string, endDate?: string) {
  const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
  const end = endDate ? new Date(endDate) : new Date();
  
  return { start, end };
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromSession(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { format, type, startDate, endDate } = exportRequestSchema.parse(body);
    
    const { start, end } = getDateRange(startDate, endDate);
    
    let exportData: any = {};
    
    // Export food logs
    if (type === 'food_logs' || type === 'all') {
      const foodLogs = await prisma.foodLog.findMany({
        where: {
          userId: user.id,
          createdAt: {
            gte: start,
            lte: end,
          },
        },
        include: {
          food: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
      
      exportData.foodLogs = foodLogs.map(log => ({
        date: log.createdAt.toISOString().split('T')[0],
        time: log.createdAt.toTimeString().split(' ')[0],
        foodName: log.food.name,
        servings: log.servings,
        caloriesPerServing: log.food.calories,
        totalCalories: log.totalCalories,
        carbs: log.food.carbs * log.servings,
        protein: log.food.protein * log.servings,
        fat: log.food.fat * log.servings,
      }));
    }
    
    // Export exercise logs
    if (type === 'exercise_logs' || type === 'all') {
      const exerciseLogs = await prisma.exerciseLog.findMany({
        where: {
          userId: user.id,
          createdAt: {
            gte: start,
            lte: end,
          },
        },
        include: {
          exercise: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
      
      exportData.exerciseLogs = exerciseLogs.map(log => ({
        date: log.createdAt.toISOString().split('T')[0],
        time: log.createdAt.toTimeString().split(' ')[0],
        exerciseName: log.exercise.name,
        duration: log.duration,
        metsValue: log.exercise.metsValue,
        caloriesBurned: log.caloriesBurned,
      }));
    }
    
    // Export weight logs
    if (type === 'weight_logs' || type === 'all') {
      const weightLogs = await prisma.weightLog.findMany({
        where: {
          userId: user.id,
          date: {
            gte: start,
            lte: end,
          },
        },
        orderBy: {
          date: 'desc',
        },
      });
      
      exportData.weightLogs = weightLogs.map(log => ({
        date: log.date.toISOString().split('T')[0],
        weight: log.weight,
        notes: log.notes || '',
      }));
    }
    
    // Export body measurements
    if (type === 'measurements' || type === 'all') {
      const measurements = await prisma.bodyMeasurement.findMany({
        where: {
          userId: user.id,
          date: {
            gte: start,
            lte: end,
          },
        },
        orderBy: {
          date: 'desc',
        },
      });
      
      exportData.measurements = measurements.map(measurement => ({
        date: measurement.date.toISOString().split('T')[0],
        chest: measurement.chest || '',
        waist: measurement.waist || '',
        hips: measurement.hips || '',
        thigh: measurement.thigh || '',
        arm: measurement.arm || '',
        neck: measurement.neck || '',
        notes: measurement.notes || '',
      }));
    }
    
    // Export goals
    if (type === 'goals' || type === 'all') {
      const goals = await prisma.progressGoal.findMany({
        where: {
          userId: user.id,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
      
      exportData.goals = goals.map(goal => ({
        title: goal.title,
        description: goal.description || '',
        type: goal.type,
        targetValue: goal.targetValue,
        currentValue: goal.currentValue,
        unit: goal.unit,
        targetDate: goal.targetDate?.toISOString().split('T')[0] || '',
        status: goal.status,
        createdAt: goal.createdAt.toISOString().split('T')[0],
      }));
    }
    
    // Format response based on requested format
    if (format === 'csv') {
      let csvContent = '';
      
      Object.entries(exportData).forEach(([key, data]) => {
        if (Array.isArray(data) && data.length > 0) {
          csvContent += `\n\n=== ${key.toUpperCase()} ===\n`;
          const headers = Object.keys(data[0]);
          csvContent += convertToCSV(data, headers);
        }
      });
      
      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="healthyou-export-${start.toISOString().split('T')[0]}-to-${end.toISOString().split('T')[0]}.csv"`,
        },
      });
    }
    
    // Return JSON format
    return NextResponse.json({
      exportDate: new Date().toISOString(),
      dateRange: {
        start: start.toISOString(),
        end: end.toISOString(),
      },
      data: exportData,
    });
    
  } catch (error) {
    console.error('Export error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to export data' },
      { status: 500 }
    );
  }
}