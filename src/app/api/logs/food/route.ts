import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { z } from 'zod';

// Validation schema for adding food log
const addFoodLogSchema = z.object({
  foodId: z.number().positive(),
  servings: z.number().positive().max(20),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'รูปแบบวันที่ต้องเป็น YYYY-MM-DD'),
});

// Validation schema for deleting food log
const deleteFoodLogSchema = z.object({
  logId: z.number().positive(),
});

// POST - Add food log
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
    const validation = addFoodLogSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'ข้อมูลไม่ถูกต้อง', details: validation.error.errors },
        { status: 400 }
      );
    }
    
    const { foodId, servings, date } = validation.data;
    
    // Check if food exists
    const food = await prisma.food.findUnique({
      where: { id: foodId },
    });
    
    if (!food) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลอาหาร' },
        { status: 404 }
      );
    }
    
    // Calculate total calories and macros
    const totalCalories = Math.round(food.calories * servings);
    const totalCarbs = Math.round(food.carbs * servings * 10) / 10;
    const totalProtein = Math.round(food.protein * servings * 10) / 10;
    const totalFat = Math.round(food.fat * servings * 10) / 10;
    
    // Create food log
    const foodLog = await prisma.foodLog.create({
      data: {
        userId: user.userId,
        foodId,
        servings,
        date: new Date(date + 'T00:00:00.000Z'),
        calories: totalCalories,
        carbs: totalCarbs,
        protein: totalProtein,
        fat: totalFat,
      },
      include: {
        food: {
          select: {
            name: true,
            servingUnit: true,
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
        message: 'บันทึกอาหารสำเร็จ',
        foodLog,
      },
      { status: 201 }
    );
    
  } catch (error) {
    console.error('Add food log error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในระบบ' },
      { status: 500 }
    );
  }
}

// DELETE - Delete food log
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
    const validation = deleteFoodLogSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'ข้อมูลไม่ถูกต้อง', details: validation.error.errors },
        { status: 400 }
      );
    }
    
    const { logId } = validation.data;
    
    // Check if log exists and belongs to user
    const existingLog = await prisma.foodLog.findFirst({
      where: {
        id: logId,
        userId: user.userId,
      },
    });
    
    if (!existingLog) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลการบันทึกอาหาร' },
        { status: 404 }
      );
    }
    
    // Delete food log
    await prisma.foodLog.delete({
      where: { id: logId },
    });
    
    return NextResponse.json(
      { message: 'ลบการบันทึกอาหารสำเร็จ' },
      { status: 200 }
    );
    
  } catch (error) {
    console.error('Delete food log error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในระบบ' },
      { status: 500 }
    );
  }
}