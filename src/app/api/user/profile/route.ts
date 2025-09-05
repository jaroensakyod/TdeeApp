import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { validateUserProfile, calculateCompleteTDEE } from '@/lib/tdee';
import { z } from 'zod';

// Validation schema for profile update
const profileSchema = z.object({
  gender: z.enum(['male', 'female']),
  age: z.number().min(13).max(120),
  weight: z.number().min(30).max(500),
  height: z.number().min(100).max(250),
  activityLevel: z.enum(['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active']),
  goal: z.enum(['weight_loss', 'muscle_gain', 'weight_gain', 'maintenance']),
});

// GET - Get user profile
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: 'กรุณาเข้าสู่ระบบ' },
        { status: 401 }
      );
    }
    
    const profile = await prisma.user.findUnique({
      where: { id: user.userId },
      select: {
        id: true,
        username: true,
        gender: true,
        age: true,
        weight: true,
        height: true,
        activityLevel: true,
        goal: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    
    if (!profile) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ใช้' },
        { status: 404 }
      );
    }
    
    // Calculate TDEE if profile is complete
    let tdeeResult = null;
    if (profile.gender && profile.age && profile.weight && profile.height && profile.activityLevel && profile.goal) {
      try {
        tdeeResult = calculateCompleteTDEE({
          gender: profile.gender as 'male' | 'female',
          age: profile.age,
          weight: profile.weight,
          height: profile.height,
          activityLevel: profile.activityLevel as any,
          goal: profile.goal as any,
        });
      } catch (error) {
        console.error('TDEE calculation error:', error);
      }
    }
    
    return NextResponse.json({
      profile,
      tdee: tdeeResult,
      hasCompleteProfile: !!(profile.gender && profile.age && profile.weight && profile.height && profile.activityLevel && profile.goal),
    });
    
  } catch (error) {
    console.error('Get profile error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในระบบ' },
      { status: 500 }
    );
  }
}

// PUT - Update user profile
export async function PUT(request: NextRequest) {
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
    const validation = profileSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'ข้อมูลไม่ถูกต้อง', details: validation.error.errors },
        { status: 400 }
      );
    }
    
    const profileData = validation.data;
    
    // Additional validation using TDEE library
    const profileValidation = validateUserProfile(profileData);
    if (!profileValidation.valid) {
      return NextResponse.json(
        { error: 'ข้อมูลไม่ถูกต้อง', details: profileValidation.errors },
        { status: 400 }
      );
    }
    
    // Update user profile
    const updatedProfile = await prisma.user.update({
      where: { id: user.userId },
      data: profileData,
      select: {
        id: true,
        username: true,
        gender: true,
        age: true,
        weight: true,
        height: true,
        activityLevel: true,
        goal: true,
        updatedAt: true,
      },
    });
    
    // Calculate TDEE with updated profile
    const tdeeResult = calculateCompleteTDEE(profileData);
    
    return NextResponse.json({
      message: 'อัปเดตข้อมูลสำเร็จ',
      profile: updatedProfile,
      tdee: tdeeResult,
    });
    
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในระบบ' },
      { status: 500 }
    );
  }
}