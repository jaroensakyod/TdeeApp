import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

// Backup request schema
const backupRequestSchema = z.object({
  includeUserData: z.boolean().default(true),
  includeMasterData: z.boolean().default(true),
});

// Helper function to get user from session
async function getUserFromSession(request: NextRequest) {
  try {
    const cookies = request.headers.get('cookie');
    if (!cookies || !cookies.includes('session=')) {
      return null;
    }
    
    const sessionMatch = cookies.match(/session=([^;]+)/);
    if (!sessionMatch) return null;
    
    // For now, return a mock user - replace with actual session validation
    return { id: 1 };
  } catch (error) {
    return null;
  }
}

// Helper function to create database backup
async function createDatabaseBackup(userId: number, includeUserData: boolean, includeMasterData: boolean) {
  const backup: any = {
    version: '1.0',
    createdAt: new Date().toISOString(),
    userId: userId,
  };

  if (includeUserData) {
    // Export user profile
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        gender: true,
        age: true,
        weight: true,
        height: true,
        activityLevel: true,
        targetCalories: true,
        createdAt: true,
      },
    });
    backup.user = user;

    // Export food logs
    const foodLogs = await prisma.foodLog.findMany({
      where: { userId },
      include: {
        food: {
          select: {
            name: true,
            calories: true,
            carbs: true,
            protein: true,
            fat: true,
            servingUnit: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    backup.foodLogs = foodLogs;

    // Export exercise logs
    const exerciseLogs = await prisma.exerciseLog.findMany({
      where: { userId },
      include: {
        exercise: {
          select: {
            name: true,
            metsValue: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    backup.exerciseLogs = exerciseLogs;

    // Export weight logs
    const weightLogs = await prisma.weightLog.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });
    backup.weightLogs = weightLogs;

    // Export body measurements
    const bodyMeasurements = await prisma.bodyMeasurement.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });
    backup.bodyMeasurements = bodyMeasurements;

    // Export progress goals
    const progressGoals = await prisma.progressGoal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    backup.progressGoals = progressGoals;

    // Export daily logs
    const dailyLogs = await prisma.dailyLog.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });
    backup.dailyLogs = dailyLogs;

    // Export food favorites
    const foodFavorites = await prisma.foodFavorite.findMany({
      where: { userId },
      include: {
        food: {
          select: {
            name: true,
            calories: true,
            carbs: true,
            protein: true,
            fat: true,
            servingUnit: true,
          },
        },
      },
    });
    backup.foodFavorites = foodFavorites;
  }

  if (includeMasterData) {
    // Export foods database (limited to prevent huge files)
    const foods = await prisma.food.findMany({
      take: 1000, // Limit to prevent huge backups
      orderBy: { name: 'asc' },
    });
    backup.foods = foods;

    // Export exercises database
    const exercises = await prisma.exercise.findMany({
      orderBy: { name: 'asc' },
    });
    backup.exercises = exercises;
  }

  return backup;
}

// Helper function to restore from backup
async function restoreFromBackup(userId: number, backupData: any) {
  const results = {
    restored: {
      foodLogs: 0,
      exerciseLogs: 0,
      weightLogs: 0,
      bodyMeasurements: 0,
      progressGoals: 0,
      dailyLogs: 0,
      foodFavorites: 0,
    },
    errors: [] as string[],
  };

  try {
    // Restore food logs
    if (backupData.foodLogs && Array.isArray(backupData.foodLogs)) {
      for (const log of backupData.foodLogs) {
        try {
          // Find or create food
          let food = await prisma.food.findFirst({
            where: { name: log.food.name },
          });
          
          if (!food) {
            food = await prisma.food.create({
              data: {
                name: log.food.name,
                calories: log.food.calories,
                carbs: log.food.carbs,
                protein: log.food.protein,
                fat: log.food.fat,
                servingUnit: log.food.servingUnit,
              },
            });
          }

          await prisma.foodLog.create({
            data: {
              userId,
              foodId: food.id,
              servings: log.servings,
              totalCalories: log.totalCalories,
              createdAt: new Date(log.createdAt),
            },
          });
          results.restored.foodLogs++;
        } catch (error) {
          results.errors.push(`Failed to restore food log: ${error}`);
        }
      }
    }

    // Restore exercise logs
    if (backupData.exerciseLogs && Array.isArray(backupData.exerciseLogs)) {
      for (const log of backupData.exerciseLogs) {
        try {
          // Find or create exercise
          let exercise = await prisma.exercise.findFirst({
            where: { name: log.exercise.name },
          });
          
          if (!exercise) {
            exercise = await prisma.exercise.create({
              data: {
                name: log.exercise.name,
                metsValue: log.exercise.metsValue,
              },
            });
          }

          await prisma.exerciseLog.create({
            data: {
              userId,
              exerciseId: exercise.id,
              duration: log.duration,
              caloriesBurned: log.caloriesBurned,
              createdAt: new Date(log.createdAt),
            },
          });
          results.restored.exerciseLogs++;
        } catch (error) {
          results.errors.push(`Failed to restore exercise log: ${error}`);
        }
      }
    }

    // Restore weight logs
    if (backupData.weightLogs && Array.isArray(backupData.weightLogs)) {
      for (const log of backupData.weightLogs) {
        try {
          await prisma.weightLog.upsert({
            where: {
              userId_date: {
                userId,
                date: new Date(log.date),
              },
            },
            update: {
              weight: log.weight,
              notes: log.notes,
            },
            create: {
              userId,
              date: new Date(log.date),
              weight: log.weight,
              notes: log.notes,
            },
          });
          results.restored.weightLogs++;
        } catch (error) {
          results.errors.push(`Failed to restore weight log: ${error}`);
        }
      }
    }

    // Restore body measurements
    if (backupData.bodyMeasurements && Array.isArray(backupData.bodyMeasurements)) {
      for (const measurement of backupData.bodyMeasurements) {
        try {
          await prisma.bodyMeasurement.upsert({
            where: {
              userId_date: {
                userId,
                date: new Date(measurement.date),
              },
            },
            update: {
              chest: measurement.chest,
              waist: measurement.waist,
              hips: measurement.hips,
              thigh: measurement.thigh,
              arm: measurement.arm,
              neck: measurement.neck,
              notes: measurement.notes,
            },
            create: {
              userId,
              date: new Date(measurement.date),
              chest: measurement.chest,
              waist: measurement.waist,
              hips: measurement.hips,
              thigh: measurement.thigh,
              arm: measurement.arm,
              neck: measurement.neck,
              notes: measurement.notes,
            },
          });
          results.restored.bodyMeasurements++;
        } catch (error) {
          results.errors.push(`Failed to restore body measurement: ${error}`);
        }
      }
    }

    // Restore progress goals
    if (backupData.progressGoals && Array.isArray(backupData.progressGoals)) {
      for (const goal of backupData.progressGoals) {
        try {
          await prisma.progressGoal.create({
            data: {
              userId,
              title: goal.title,
              description: goal.description,
              type: goal.type,
              targetValue: goal.targetValue,
              currentValue: goal.currentValue,
              unit: goal.unit,
              targetDate: goal.targetDate ? new Date(goal.targetDate) : null,
              status: goal.status,
              createdAt: new Date(goal.createdAt),
            },
          });
          results.restored.progressGoals++;
        } catch (error) {
          results.errors.push(`Failed to restore progress goal: ${error}`);
        }
      }
    }

  } catch (error) {
    results.errors.push(`General restore error: ${error}`);
  }

  return results;
}

// GET: Create and download backup
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromSession(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(request.url);
    const includeUserData = url.searchParams.get('includeUserData') !== 'false';
    const includeMasterData = url.searchParams.get('includeMasterData') !== 'false';

    const backup = await createDatabaseBackup(user.id, includeUserData, includeMasterData);
    
    const filename = `healthyou-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    return new NextResponse(JSON.stringify(backup, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
    
  } catch (error) {
    console.error('Backup creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create backup' },
      { status: 500 }
    );
  }
}

// POST: Restore from backup
export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromSession(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const backupData = await request.json();
    
    // Validate backup data structure
    if (!backupData.version || !backupData.createdAt) {
      return NextResponse.json(
        { error: 'Invalid backup file format' },
        { status: 400 }
      );
    }

    const results = await restoreFromBackup(user.id, backupData);
    
    return NextResponse.json({
      message: 'Backup restored successfully',
      results,
    });
    
  } catch (error) {
    console.error('Backup restore error:', error);
    return NextResponse.json(
      { error: 'Failed to restore backup' },
      { status: 500 }
    );
  }
}