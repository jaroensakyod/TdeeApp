import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { z } from 'zod';

// Validation schema for search
const searchSchema = z.object({
  q: z.string().optional(),
  limit: z.number().min(1).max(50).optional().default(20),
  offset: z.number().min(0).optional().default(0),
});

// GET - Search exercises
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: 'กรุณาเข้าสู่ระบบ' },
        { status: 401 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');
    
    // Validate parameters
    const validation = searchSchema.safeParse({ q: query, limit, offset });
    if (!validation.success) {
      return NextResponse.json(
        { error: 'พารามิเตอร์ไม่ถูกต้อง', details: validation.error.errors },
        { status: 400 }
      );
    }
    
    const { q, limit: validLimit, offset: validOffset } = validation.data;
    
    // Build search conditions
    const whereCondition = q
      ? {
          name: {
            contains: q,
            mode: 'insensitive' as const,
          },
        }
      : {};
    
    // Get exercises with pagination
    const [exercises, total] = await Promise.all([
      prisma.exercise.findMany({
        where: whereCondition,
        take: validLimit,
        skip: validOffset,
        orderBy: {
          name: 'asc',
        },
      }),
      prisma.exercise.count({
        where: whereCondition,
      }),
    ]);
    
    return NextResponse.json({
      exercises,
      pagination: {
        total,
        limit: validLimit,
        offset: validOffset,
        hasMore: validOffset + validLimit < total,
      },
    });
    
  } catch (error) {
    console.error('Exercises search error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในระบบ' },
      { status: 500 }
    );
  }
}