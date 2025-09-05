// TDEE Calculation Engine using Mifflin-St Jeor Equation

export interface UserProfile {
  gender: 'male' | 'female';
  age: number;
  weight: number; // kg
  height: number; // cm
  activityLevel: ActivityLevel;
  goal: Goal;
}

export type ActivityLevel = 
  | 'sedentary'        // 1.2 - Little or no exercise
  | 'lightly_active'   // 1.375 - Light exercise 1-3 days/week
  | 'moderately_active' // 1.55 - Moderate exercise 3-5 days/week
  | 'very_active'      // 1.725 - Hard exercise 6-7 days/week
  | 'extremely_active'; // 1.9 - Very hard exercise, physical job

export type Goal = 
  | 'weight_loss'   // TDEE - 500 calories
  | 'muscle_gain'   // TDEE + 300-500 calories
  | 'weight_gain'   // TDEE + 500 calories
  | 'maintenance';  // TDEE (no adjustment)

export interface TDEEResult {
  bmr: number;
  tdee: number;
  targetCalories: number;
  calorieAdjustment: number;
  recommendation: string;
}

// Activity level multipliers
const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
  extremely_active: 1.9,
};

// Goal adjustments (calories)
const GOAL_ADJUSTMENTS: Record<Goal, number> = {
  weight_loss: -500,
  muscle_gain: 400,
  weight_gain: 500,
  maintenance: 0,
};

// Activity level descriptions in Thai
export const ACTIVITY_DESCRIPTIONS: Record<ActivityLevel, string> = {
  sedentary: 'นั่งทำงาน ไม่ค่อยออกกำลังกาย',
  lightly_active: 'ออกกำลังกายเบาๆ 1-3 วัน/สัปดาห์',
  moderately_active: 'ออกกำลังกายปานกลาง 3-5 วัน/สัปดาห์',
  very_active: 'ออกกำลังกายหนัก 6-7 วัน/สัปดาห์',
  extremely_active: 'ออกกำลังกายหนักมาก หรือทำงานใช้แรง',
};

// Goal descriptions in Thai
export const GOAL_DESCRIPTIONS: Record<Goal, string> = {
  weight_loss: 'ลดน้ำหนัก',
  muscle_gain: 'เพิ่มกล้ามเนื้อ',
  weight_gain: 'เพิ่มน้ำหนัก',
  maintenance: 'รักษาน้ำหนัก',
};

/**
 * Calculate BMR using Mifflin-St Jeor Equation
 * Men: BMR = 10 × weight(kg) + 6.25 × height(cm) - 5 × age(years) + 5
 * Women: BMR = 10 × weight(kg) + 6.25 × height(cm) - 5 × age(years) - 161
 */
export function calculateBMR(profile: Pick<UserProfile, 'gender' | 'age' | 'weight' | 'height'>): number {
  const { gender, age, weight, height } = profile;
  
  // Validate inputs
  if (age <= 0 || weight <= 0 || height <= 0) {
    throw new Error('ข้อมูลไม่ถูกต้อง: อายุ น้ำหนัก และส่วนสูงต้องมากกว่า 0');
  }
  
  if (age > 120 || weight > 500 || height > 300) {
    throw new Error('ข้อมูลไม่สมเหตุสมผล: กรุณาตรวจสอบข้อมูลอีกครั้ง');
  }
  
  const baseBMR = 10 * weight + 6.25 * height - 5 * age;
  
  if (gender === 'male') {
    return Math.round(baseBMR + 5);
  } else {
    return Math.round(baseBMR - 161);
  }
}

/**
 * Calculate TDEE (Total Daily Energy Expenditure)
 * TDEE = BMR × Activity Level Factor
 */
export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  return Math.round(bmr * multiplier);
}

/**
 * Calculate target calories based on goal
 */
export function calculateTargetCalories(tdee: number, goal: Goal): number {
  const adjustment = GOAL_ADJUSTMENTS[goal];
  const target = tdee + adjustment;
  
  // Ensure minimum calories for safety
  const minimumCalories = 1200;
  return Math.max(target, minimumCalories);
}

/**
 * Generate recommendation text based on goal
 */
export function generateRecommendation(goal: Goal, calorieAdjustment: number): string {
  switch (goal) {
    case 'weight_loss':
      return `เพื่อลดน้ำหนัก 0.5 กก./สัปดาห์ ควรลดแคลอรี่ ${Math.abs(calorieAdjustment)} แคลอรี่/วัน`;
    case 'muscle_gain':
      return `เพื่อเพิ่มกล้ามเนื้อ ควรเพิ่มแคลอรี่ ${calorieAdjustment} แคลอรี่/วัน พร้อมออกกำลังกายแบบ Resistance Training`;
    case 'weight_gain':
      return `เพื่อเพิ่มน้ำหนัก 0.5 กก./สัปดาห์ ควรเพิ่มแคลอรี่ ${calorieAdjustment} แคลอรี่/วัน`;
    case 'maintenance':
      return 'เพื่อรักษาน้ำหนักปัจจุบัน ควรรับประทานแคลอรี่ตามที่คำนวณได้';
    default:
      return 'กรุณาเลือกเป้าหมายที่ชัดเจน';
  }
}

/**
 * Complete TDEE calculation with all results
 */
export function calculateCompleteTDEE(profile: UserProfile): TDEEResult {
  try {
    const bmr = calculateBMR(profile);
    const tdee = calculateTDEE(bmr, profile.activityLevel);
    const targetCalories = calculateTargetCalories(tdee, profile.goal);
    const calorieAdjustment = targetCalories - tdee;
    const recommendation = generateRecommendation(profile.goal, calorieAdjustment);
    
    return {
      bmr,
      tdee,
      targetCalories,
      calorieAdjustment,
      recommendation,
    };
  } catch (error) {
    throw new Error(`การคำนวณ TDEE ล้มเหลว: ${error instanceof Error ? error.message : 'ข้อผิดพลาดไม่ทราบสาเหตุ'}`);
  }
}

/**
 * Validate user profile data
 */
export function validateUserProfile(profile: Partial<UserProfile>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!profile.gender || !['male', 'female'].includes(profile.gender)) {
    errors.push('กรุณาเลือกเพศ');
  }
  
  if (!profile.age || profile.age < 13 || profile.age > 120) {
    errors.push('อายุต้องอยู่ระหว่าง 13-120 ปี');
  }
  
  if (!profile.weight || profile.weight < 30 || profile.weight > 500) {
    errors.push('น้ำหนักต้องอยู่ระหว่าง 30-500 กิโลกรัม');
  }
  
  if (!profile.height || profile.height < 100 || profile.height > 250) {
    errors.push('ส่วนสูงต้องอยู่ระหว่าง 100-250 เซนติเมตร');
  }
  
  if (!profile.activityLevel || !Object.keys(ACTIVITY_MULTIPLIERS).includes(profile.activityLevel)) {
    errors.push('กรุณาเลือกระดับการออกกำลังกาย');
  }
  
  if (!profile.goal || !Object.keys(GOAL_ADJUSTMENTS).includes(profile.goal)) {
    errors.push('กรุณาเลือกเป้าหมาย');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}