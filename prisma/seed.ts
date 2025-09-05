import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data
  await prisma.exerciseLog.deleteMany();
  await prisma.foodLog.deleteMany();
  await prisma.dailyLog.deleteMany();
  await prisma.exercise.deleteMany();
  await prisma.food.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleared existing data');

  // Seed Thai Foods
  const foods = [
    // อาหารจานหลัก
    {
      name: 'ข้าวผัดกุ้ง',
      servingUnit: 'จาน',
      servingSize: 1,
      calories: 520,
      carbs: 65.0,
      protein: 18.0,
      fat: 20.0,
      category: 'อาหารจานหลัก',
      imageUrl: '/images/foods/khao-pad-goong.jpg'
    },
    {
      name: 'ผัดไทยกุ้ง',
      servingUnit: 'จาน',
      servingSize: 1,
      calories: 450,
      carbs: 55.0,
      protein: 20.0,
      fat: 18.0,
      category: 'อาหารจานหลัก',
      imageUrl: '/images/foods/pad-thai-goong.jpg'
    },
    {
      name: 'ส้มตำไทย',
      servingUnit: 'จาน',
      servingSize: 1,
      calories: 120,
      carbs: 25.0,
      protein: 3.0,
      fat: 2.0,
      category: 'อาหารจานหลัก',
      imageUrl: '/images/foods/som-tam-thai.jpg'
    },
    {
      name: 'แกงเขียวหวานไก่',
      servingUnit: 'ชาม',
      servingSize: 1,
      calories: 280,
      carbs: 12.0,
      protein: 25.0,
      fat: 15.0,
      category: 'อาหารจานหลัก',
      imageUrl: '/images/foods/gaeng-keow-wan-gai.jpg'
    },
    {
      name: 'ต้มยำกุ้ง',
      servingUnit: 'ชาม',
      servingSize: 1,
      calories: 180,
      carbs: 8.0,
      protein: 15.0,
      fat: 10.0,
      category: 'อาหารจานหลัก',
      imageUrl: '/images/foods/tom-yam-goong.jpg'
    },
    {
      name: 'ข้าวเปล่า',
      servingUnit: 'ชาม',
      servingSize: 1,
      calories: 205,
      carbs: 45.0,
      protein: 4.0,
      fat: 0.5,
      category: 'อาหารจานหลัก',
      imageUrl: '/images/foods/khao-plao.jpg'
    },
    {
      name: 'ไก่ผัดเม็ดมะม่วงหิมพานต์',
      servingUnit: 'จาน',
      servingSize: 1,
      calories: 380,
      carbs: 15.0,
      protein: 28.0,
      fat: 25.0,
      category: 'อาหารจานหลัก',
      imageUrl: '/images/foods/gai-pad-med-mamuang.jpg'
    },
    {
      name: 'ลาบหมู',
      servingUnit: 'จาน',
      servingSize: 1,
      calories: 250,
      carbs: 8.0,
      protein: 22.0,
      fat: 15.0,
      category: 'อาหารจานหลัก',
      imageUrl: '/images/foods/larb-moo.jpg'
    },
    {
      name: 'ข้าวซอยไก่',
      servingUnit: 'ชาม',
      servingSize: 1,
      calories: 480,
      carbs: 52.0,
      protein: 25.0,
      fat: 20.0,
      category: 'อาหารจานหลัก',
      imageUrl: '/images/foods/khao-soi-gai.jpg'
    },
    {
      name: 'มัสมั่นไก่',
      servingUnit: 'ชาม',
      servingSize: 1,
      calories: 320,
      carbs: 18.0,
      protein: 22.0,
      fat: 18.0,
      category: 'อาหารจานหลัก',
      imageUrl: '/images/foods/massaman-gai.jpg'
    },

    // ผลไม้
    {
      name: 'มะม่วงสุก',
      servingUnit: 'ลูก',
      servingSize: 1,
      calories: 150,
      carbs: 35.0,
      protein: 1.0,
      fat: 0.5,
      category: 'ผลไม้',
      imageUrl: '/images/foods/mango.jpg'
    },
    {
      name: 'กล้วยหอม',
      servingUnit: 'ลูก',
      servingSize: 1,
      calories: 90,
      carbs: 23.0,
      protein: 1.0,
      fat: 0.3,
      category: 'ผลไม้',
      imageUrl: '/images/foods/banana.jpg'
    },
    {
      name: 'ส้มโอ',
      servingUnit: 'ชิ้น',
      servingSize: 1,
      calories: 60,
      carbs: 15.0,
      protein: 1.0,
      fat: 0.2,
      category: 'ผลไม้',
      imageUrl: '/images/foods/pomelo.jpg'
    },
    {
      name: 'ทุเรียน',
      servingUnit: 'กลีบ',
      servingSize: 1,
      calories: 147,
      carbs: 27.0,
      protein: 1.5,
      fat: 5.0,
      category: 'ผลไม้',
      imageUrl: '/images/foods/durian.jpg'
    },

    // ของหวาน
    {
      name: 'มะม่วงข้าวเหนียว',
      servingUnit: 'จาน',
      servingSize: 1,
      calories: 350,
      carbs: 65.0,
      protein: 6.0,
      fat: 8.0,
      category: 'ของหวาน',
      imageUrl: '/images/foods/mango-sticky-rice.jpg'
    },
    {
      name: 'ทับทิมกรอบ',
      servingUnit: 'ชาม',
      servingSize: 1,
      calories: 180,
      carbs: 42.0,
      protein: 2.0,
      fat: 1.0,
      category: 'ของหวาน',
      imageUrl: '/images/foods/tub-tim-grob.jpg'
    },
    {
      name: 'โรตีกล้วย',
      servingUnit: 'แผ่น',
      servingSize: 1,
      calories: 280,
      carbs: 45.0,
      protein: 6.0,
      fat: 8.0,
      category: 'ของหวาน',
      imageUrl: '/images/foods/roti-banana.jpg'
    },

    // เครื่องดื่ม
    {
      name: 'ชาไทยเย็น',
      servingUnit: 'แก้ว',
      servingSize: 1,
      calories: 180,
      carbs: 35.0,
      protein: 3.0,
      fat: 4.0,
      category: 'เครื่องดื่ม',
      imageUrl: '/images/foods/thai-iced-tea.jpg'
    },
    {
      name: 'กาแฟเย็น',
      servingUnit: 'แก้ว',
      servingSize: 1,
      calories: 120,
      carbs: 20.0,
      protein: 2.0,
      fat: 3.0,
      category: 'เครื่องดื่ม',
      imageUrl: '/images/foods/iced-coffee.jpg'
    },
    {
      name: 'น้ำมะพร้าวสด',
      servingUnit: 'แก้ว',
      servingSize: 1,
      calories: 60,
      carbs: 15.0,
      protein: 1.0,
      fat: 0.5,
      category: 'เครื่องดื่ม',
      imageUrl: '/images/foods/coconut-water.jpg'
    }
  ];

  console.log('🍽️ Seeding foods...');
  for (const food of foods) {
    await prisma.food.create({ data: food });
  }
  console.log(`✅ Created ${foods.length} food items`);

  // Seed Exercises
  const exercises = [
    // Cardio
    { name: 'วิ่งเหยาะๆ (8 กม./ชม.)', metsValue: 8.0, category: 'Cardio' },
    { name: 'วิ่งเร็ว (12 กม./ชม.)', metsValue: 12.0, category: 'Cardio' },
    { name: 'เดินเร็ว (6 กม./ชม.)', metsValue: 4.0, category: 'Cardio' },
    { name: 'เดินช้าๆ (4 กม./ชม.)', metsValue: 3.0, category: 'Cardio' },
    { name: 'ปั่นจักรยาน (16 กม./ชม.)', metsValue: 6.0, category: 'Cardio' },
    { name: 'ปั่นจักรยานเร็ว (25 กม./ชม.)', metsValue: 10.0, category: 'Cardio' },
    { name: 'ว่ายน้ำฟรีสไตล์', metsValue: 8.0, category: 'Cardio' },
    { name: 'ว่ายน้ำผีเสื้อ', metsValue: 11.0, category: 'Cardio' },
    { name: 'ว่ายน้ำกบ', metsValue: 10.0, category: 'Cardio' },
    { name: 'ว่ายน้ำหลังคว่ำ', metsValue: 8.0, category: 'Cardio' },

    // Strength Training
    { name: 'ยกน้ำหนักเบา', metsValue: 3.0, category: 'Strength Training' },
    { name: 'ยกน้ำหนักหนัก', metsValue: 6.0, category: 'Strength Training' },
    { name: 'วิดพื้น (Push-ups)', metsValue: 4.0, category: 'Strength Training' },
    { name: 'ซิทอัพ (Sit-ups)', metsValue: 3.5, category: 'Strength Training' },
    { name: 'สควอท (Squats)', metsValue: 5.0, category: 'Strength Training' },
    { name: 'ดึงข้อ (Pull-ups)', metsValue: 6.0, category: 'Strength Training' },
    { name: 'แพลงค์ (Plank)', metsValue: 3.0, category: 'Strength Training' },
    { name: 'เบอร์ปี้ (Burpees)', metsValue: 8.0, category: 'Strength Training' },

    // Sports
    { name: 'ฟุตบอล', metsValue: 7.0, category: 'Sports' },
    { name: 'บาสเกตบอล', metsValue: 6.0, category: 'Sports' },
    { name: 'แบดมินตัน', metsValue: 5.5, category: 'Sports' },
    { name: 'เทนนิส', metsValue: 7.0, category: 'Sports' },
    { name: 'ปิงปอง', metsValue: 4.0, category: 'Sports' },
    { name: 'วอลเลย์บอล', metsValue: 4.0, category: 'Sports' },
    { name: 'มวยไทย', metsValue: 10.0, category: 'Sports' },
    { name: 'คาราเต้', metsValue: 8.0, category: 'Sports' },
    { name: 'ยูโด', metsValue: 10.0, category: 'Sports' },
    { name: 'แทควันโด', metsValue: 8.0, category: 'Sports' },

    // Dance & Aerobics
    { name: 'แอโรบิค', metsValue: 6.0, category: 'Dance & Aerobics' },
    { name: 'ซุมบ้า', metsValue: 7.0, category: 'Dance & Aerobics' },
    { name: 'เต้นรำ', metsValue: 4.5, category: 'Dance & Aerobics' },
    { name: 'โยคะ', metsValue: 2.5, category: 'Dance & Aerobics' },
    { name: 'พิลาทิส', metsValue: 3.0, category: 'Dance & Aerobics' },
    { name: 'สเต็ปแอโรบิค', metsValue: 7.0, category: 'Dance & Aerobics' },

    // Daily Activities
    { name: 'ทำความสะอาดบ้าน', metsValue: 3.0, category: 'Daily Activities' },
    { name: 'ขึ้นลงบันได', metsValue: 8.0, category: 'Daily Activities' },
    { name: 'ทำสวน', metsValue: 4.0, category: 'Daily Activities' },
    { name: 'ล้างรถ', metsValue: 3.0, category: 'Daily Activities' },
    { name: 'เดินช้อปปิ้ง', metsValue: 2.3, category: 'Daily Activities' },
    { name: 'เล่นกับเด็ก', metsValue: 4.0, category: 'Daily Activities' },
    { name: 'ทำอาหาร', metsValue: 2.0, category: 'Daily Activities' },
    { name: 'ซักผ้า', metsValue: 2.0, category: 'Daily Activities' },
    { name: 'ดูดฝุ่น', metsValue: 3.5, category: 'Daily Activities' },
    { name: 'ถูพื้น', metsValue: 3.5, category: 'Daily Activities' }
  ];

  console.log('🏃‍♂️ Seeding exercises...');
  for (const exercise of exercises) {
    await prisma.exercise.create({ data: exercise });
  }
  console.log(`✅ Created ${exercises.length} exercise items`);

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });