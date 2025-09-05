import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schemas
const bodyMeasurementSchema = z.object({
  logDate: z.string().datetime(),
  chest: z.number().min(50).max(200).optional(), // cm
  waist: z.number().min(50).max(200).optional(), // cm
  hips: z.number().min(50).max(200).optional(), // cm
  thigh: z.number().min(30).max(100).optional(), // cm
  arm: z.number().min(15).max(60).optional(), // cm
  neck: z.number().min(25).max(60).optional(), // cm
  bodyFat: z.number().min(3).max(50).optional(), // percentage
  muscleMass: z.number().min(20).max(100).optional(), // kg
  notes: z.string().optional(),
});

const getMeasurementsSchema = z.object({
  userId: z.string().transform(Number),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  limit: z.string().transform(Number).optional(),
});

// GET - Retrieve body measurements for a user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params = Object.fromEntries(searchParams.entries());
    
    const { userId, startDate, endDate, limit } = getMeasurementsSchema.parse(params);

    const whereClause: any = { userId };
    
    if (startDate || endDate) {
      whereClause.logDate = {};
      if (startDate) whereClause.logDate.gte = new Date(startDate);
      if (endDate) whereClause.logDate.lte = new Date(endDate);
    }

    const measurements = await prisma.bodyMeasurement.findMany({
      where: whereClause,
      orderBy: { logDate: 'desc' },
      take: limit || 50,
      select: {
        id: true,
        logDate: true,
        chest: true,
        waist: true,
        hips: true,
        thigh: true,
        arm: true,
        neck: true,
        bodyFat: true,
        muscleMass: true,
        notes: true,
        createdAt: true,
      },
    });

    // Calculate measurement trends
    const trends = calculateMeasurementTrends(measurements);

    return NextResponse.json({
      success: true,
      data: {
        measurements,
        trends,
        totalEntries: measurements.length,
      },
    });
  } catch (error) {
    console.error('Error fetching body measurements:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid parameters', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch body measurements' },
      { status: 500 }
    );
  }
}

// POST - Add new body measurement entry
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

    const validatedData = bodyMeasurementSchema.parse(body);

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

    // Ensure at least one measurement is provided
    const hasAnyMeasurement = Object.keys(validatedData).some(
      key => key !== 'logDate' && key !== 'notes' && validatedData[key as keyof typeof validatedData] !== undefined
    );

    if (!hasAnyMeasurement) {
      return NextResponse.json(
        { success: false, error: 'At least one measurement is required' },
        { status: 400 }
      );
    }

    // Create body measurement entry
    const measurement = await prisma.bodyMeasurement.create({
      data: {
        userId,
        logDate: new Date(validatedData.logDate),
        chest: validatedData.chest,
        waist: validatedData.waist,
        hips: validatedData.hips,
        thigh: validatedData.thigh,
        arm: validatedData.arm,
        neck: validatedData.neck,
        bodyFat: validatedData.bodyFat,
        muscleMass: validatedData.muscleMass,
        notes: validatedData.notes,
      },
    });

    return NextResponse.json({
      success: true,
      data: measurement,
      message: 'Body measurements logged successfully',
    });
  } catch (error) {
    console.error('Error creating body measurement:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to create body measurement' },
      { status: 500 }
    );
  }
}

// DELETE - Remove body measurement entry
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const measurementId = searchParams.get('id');
    const userId = searchParams.get('userId');

    if (!measurementId || !userId) {
      return NextResponse.json(
        { success: false, error: 'Measurement ID and User ID are required' },
        { status: 400 }
      );
    }

    // Verify the measurement belongs to the user
    const measurement = await prisma.bodyMeasurement.findFirst({
      where: {
        id: parseInt(measurementId),
        userId: parseInt(userId),
      },
    });

    if (!measurement) {
      return NextResponse.json(
        { success: false, error: 'Body measurement not found' },
        { status: 404 }
      );
    }

    // Delete the measurement
    await prisma.bodyMeasurement.delete({
      where: { id: parseInt(measurementId) },
    });

    return NextResponse.json({
      success: true,
      message: 'Body measurement deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting body measurement:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete body measurement' },
      { status: 500 }
    );
  }
}

// Helper function to calculate measurement trends
function calculateMeasurementTrends(measurements: any[]) {
  if (measurements.length < 2) {
    return {
      trend: 'insufficient_data',
      changes: {},
    };
  }

  const sortedMeasurements = measurements.sort(
    (a, b) => new Date(a.logDate).getTime() - new Date(b.logDate).getTime()
  );
  
  const first = sortedMeasurements[0];
  const last = sortedMeasurements[sortedMeasurements.length - 1];
  
  const measurementFields = ['chest', 'waist', 'hips', 'thigh', 'arm', 'neck', 'bodyFat', 'muscleMass'];
  const changes: any = {};
  
  measurementFields.forEach(field => {
    if (first[field] !== null && last[field] !== null) {
      const change = last[field] - first[field];
      const changePercentage = (change / first[field]) * 100;
      
      changes[field] = {
        change: Math.round(change * 100) / 100,
        changePercentage: Math.round(changePercentage * 100) / 100,
        trend: change > 0.5 ? 'increasing' : change < -0.5 ? 'decreasing' : 'stable',
      };
    }
  });
  
  return {
    trend: 'calculated',
    changes,
  };
}