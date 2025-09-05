import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { z } from 'zod';

// Validation schema for adding exercise log
const addExerciseLogSchema = z.object({
  exerciseId: z.number().positive(),
  duration: z.number().positive().max(600), // max 10 hours
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'รูปแบบวันที่ต้องเป็น YYYY-MM-DD'),
});

// Validation schema for deleting exercise log
const deleteExerciseLogSchema = z.object({
  logId: z.number().positive(),
});

// POST - Add exercise log
export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: 'กรุณาเข้าสู่ระบบ' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    
    // Validate input
    const validation = addExerciseLogSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'ข้อมูลไม่ถูกต้อง', details: validation.error.errors },
        { status: 400 }
      );
    }
    
    const { exerciseId, duration, date } = validation.data;
    
    // Check if exercise exists
    const exercise = await prisma.exercise.findUnique({
      where: { id: exerciseId },
    });
    
    if (!exercise) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลการออกกำลังกาย' },
        { status: 404 }
      );
    }
    
    // Get user weight for calorie calculation
    const userProfile = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { weight: true },
    });
    
    if (!userProfile?.weight) {
      return NextResponse.json(
        { error: 'กรุณาอัปเดตน้ำหนักในโปรไฟล์ก่อนบันทึกการออกกำลังกาย' },
        { status: 400 }
      );
    }
    
    // Calculate calories burned using METs formula
    // Calories = METs × Weight(kg) × Duration(hours)
    const durationHours = duration / 60;
    const caloriesBurned = Math.round(exercise.metsValue * userProfile.weight * durationHours);
    
    // Create exercise log
    const exerciseLog = await prisma.exerciseLog.create({
      data: {
        userId: user.userId,
        exerciseId,
        duration,
        date: new Date(date + 'T00:00:00.000Z'),
        caloriesBurned,
      },
      include: {
        exercise: {
          select: {
            name: true,
            metsValue: true,
          },
        },
      },
    });
    
    // Update or create daily log
    await prisma.dailyLog.upsert({
      where: {
        userId_date: {
          userId: user.userId,
          date: new Date(date + 'T00:00:00.000Z'),
        },
      },
      update: {
        updatedAt: new Date(),
      },
      create: {
        userId: user.userId,
        date: new Date(date + 'T00:00:00.000Z'),
      },
    });
    
    return NextResponse.json(
      {
        message: 'บันทึกการออกกำลังกายสำเร็จ',
        exerciseLog,
      },
      { status: 201 }
    );
    
  } catch (error) {
    console.error('Add exercise log error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในระบบ' },
      { status: 500 }
    );
  }
}

// DELETE - Delete exercise log
export async function DELETE(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: 'กรุณาเข้าสู่ระบบ' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    
    // Validate input
    const validation = deleteExerciseLogSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'ข้อมูลไม่ถูกต้อง', details: validation.error.errors },
        { status: 400 }
      );
    }
    
    const { logId } = validation.data;
    
    // Check if log exists and belongs to user
    const existingLog = await prisma.exerciseLog.findFirst({
      where: {
        id: logId,
        userId: user.userId,
      },
    });
    
    if (!existingLog) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลการบันทึกการออกกำลังกาย' },
        { status: 404 }
      );
    }
    
    // Delete exercise log
    await prisma.exerciseLog.delete({
      where: { id: logId },
    });
    
    return NextResponse.json(
      { message: 'ลบการบันทึกการออกกำลังกายสำเร็จ' },
      { status: 200 }
    );
    
  } catch (error) {
    console.error('Delete exercise log error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในระบบ' },
      { status: 500 }
    );
  }
}