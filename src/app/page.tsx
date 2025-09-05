'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Database } from 'lucide-react';

interface DailyLog {
  date: string;
  totalCaloriesConsumed: number;
  totalCaloriesBurned: number;
  netCalories: number;
  targetCalories: number;
  remainingCalories: number;
  foodLogs: Array<{
    id: number;
    food: {
      name: string;
      calories: number;
    };
    servings: number;
    totalCalories: number;
  }>;
  exerciseLogs: Array<{
    id: number;
    exercise: {
      name: string;
    };
    duration: number;
    caloriesBurned: number;
  }>;
}

export default function Dashboard() {
  const [dailyLog, setDailyLog] = useState<DailyLog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetchDailyLog();
  }, []);

  const fetchDailyLog = async () => {
    try {
      const response = await fetch(`/api/logs/${today}`);
      if (response.status === 401) {
        router.push('/login');
        return;
      }
      if (!response.ok) {
        throw new Error('Failed to fetch daily log');
      }
      const data = await response.json();
      setDailyLog(data);
    } catch (err) {
      setError('เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-base-100 flex items-center justify-center">
        <div className="loading loading-spinner loading-lg text-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-base-100 flex items-center justify-center">
        <div className="alert alert-error max-w-md">
          <span>{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-100">
      {/* Header */}
      <header className="navbar bg-primary text-primary-content" role="banner">
        <div className="flex-1">
          <h1 className="text-xl font-bold">HealthYou Dashboard</h1>
        </div>
        <nav className="flex-none" role="navigation" aria-label="หลัก">
          <div className="dropdown dropdown-end">
              <button 
                tabIndex={0} 
                className="btn btn-ghost btn-circle avatar" 
                aria-label="เมนูผู้ใช้"
                aria-haspopup="true"
                aria-expanded="false"
              >
                <div className="w-10 rounded-full bg-primary-content text-primary flex items-center justify-center">
                  <span className="text-sm font-bold">U</span>
                </div>
              </button>
              <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52 text-base-content" role="menu">
                <li role="none"><a href="/profile" role="menuitem">โปรไฟล์</a></li>
                <li role="none"><a href="/progress" role="menuitem">ติดตามความคืบหน้า</a></li>
                <li role="none"><a href="/data" role="menuitem">จัดการข้อมูล</a></li>
                <li role="none"><button onClick={handleLogout} role="menuitem">ออกจากระบบ</button></li>
              </ul>
            </div>
        </nav>
      </header>

      <main className="container mx-auto p-4 max-w-6xl" role="main">
        {/* Calorie Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6" aria-label="สรุปแคลอรี่วันนี้">
          <div className="card bg-success text-success-content">
            <div className="card-body">
              <h2 className="card-title text-sm">เป้าหมายแคลอรี่</h2>
              <p className="text-2xl font-bold">{dailyLog?.targetCalories || 0}</p>
              <p className="text-xs opacity-75">แคลอรี่/วัน</p>
            </div>
          </div>

          <div className="card bg-info text-info-content">
            <div className="card-body">
              <h2 className="card-title text-sm">รับประทาน</h2>
              <p className="text-2xl font-bold">{dailyLog?.totalCaloriesConsumed || 0}</p>
              <p className="text-xs opacity-75">แคลอรี่</p>
            </div>
          </div>

          <div className="card bg-warning text-warning-content">
            <div className="card-body">
              <h2 className="card-title text-sm">เผาผลาญ</h2>
              <p className="text-2xl font-bold">{dailyLog?.totalCaloriesBurned || 0}</p>
              <p className="text-xs opacity-75">แคลอรี่</p>
            </div>
          </div>

          <div className={`card ${(dailyLog?.remainingCalories || 0) >= 0 ? 'bg-primary' : 'bg-error'} text-white`}>
            <div className="card-body">
              <h2 className="card-title text-sm">คงเหลือ</h2>
              <p className="text-2xl font-bold">{dailyLog?.remainingCalories || 0}</p>
              <p className="text-xs opacity-75">แคลอรี่</p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <section className="card bg-base-200 mb-6" aria-label="ความคืบหน้าวันนี้">
          <div className="card-body">
            <h2 className="card-title">ความคืบหน้าวันนี้</h2>
            <div className="w-full">
              <div className="flex justify-between text-sm mb-1">
                <span>แคลอรี่ที่รับประทาน</span>
                <span>{dailyLog?.totalCaloriesConsumed || 0} / {dailyLog?.targetCalories || 0}</span>
              </div>
              <progress 
                className="progress progress-primary w-full" 
                value={dailyLog?.totalCaloriesConsumed || 0} 
                max={dailyLog?.targetCalories || 1}
              ></progress>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6" aria-label="การดำเนินการด่วน">
          <div className="card bg-base-200 hover:bg-base-300 transition-colors focus-within:ring-2 focus-within:ring-primary">
            <div className="card-body">
              <h2 className="card-title">เพิ่มอาหาร</h2>
              <p className="text-sm opacity-75">บันทึกอาหารที่รับประทานวันนี้</p>
              <div className="card-actions justify-end">
                <button className="btn btn-primary" onClick={() => router.push('/food-log')} aria-label="ไปยังหน้าเพิ่มอาหาร">เพิ่มอาหาร</button>
              </div>
            </div>
          </div>

          <div className="card bg-base-200 hover:bg-base-300 transition-colors focus-within:ring-2 focus-within:ring-primary">
            <div className="card-body">
              <h2 className="card-title">เพิ่มการออกกำลังกาย</h2>
              <p className="text-sm opacity-75">บันทึกกิจกรรมการออกกำลังกาย</p>
              <div className="card-actions justify-end">
                <button className="btn btn-secondary" onClick={() => router.push('/exercise-log')} aria-label="ไปยังหน้าเพิ่มการออกกำลังกาย">เพิ่มออกกำลังกาย</button>
              </div>
            </div>
          </div>

          <div className="card bg-base-200 hover:bg-base-300 transition-colors focus-within:ring-2 focus-within:ring-primary">
            <div className="card-body">
              <h2 className="card-title">ติดตามความคืบหน้า</h2>
              <p className="text-sm opacity-75">ดูสถิติและแนวโน้มสุขภาพ</p>
              <div className="card-actions justify-end">
                <button className="btn btn-accent" onClick={() => router.push('/progress')} aria-label="ไปยังหน้าติดตามความคืบหน้า">ดูความคืบหน้า</button>
              </div>
            </div>
          </div>

          <div className="card bg-base-200 hover:bg-base-300 transition-colors focus-within:ring-2 focus-within:ring-primary">
            <div className="card-body">
              <h2 className="card-title">จัดการข้อมูล</h2>
              <p className="text-sm opacity-75">ส่งออกและสำรองข้อมูล</p>
              <div className="card-actions justify-end">
                <button className="btn btn-info" onClick={() => router.push('/data')} aria-label="ไปยังหน้าจัดการข้อมูล">
                  <Database className="w-4 h-4" aria-hidden="true" />
                  จัดการข้อมูล
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Today's Logs */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6" aria-label="บันทึกวันนี้">
          {/* Food Logs */}
          <div className="card bg-base-200">
            <div className="card-body">
              <h2 className="card-title">อาหารวันนี้</h2>
              {dailyLog?.foodLogs && dailyLog.foodLogs.length > 0 ? (
                <div className="space-y-2">
                  {dailyLog.foodLogs.map((log) => (
                    <div key={log.id} className="flex justify-between items-center p-2 bg-base-100 rounded">
                      <div>
                        <p className="font-medium">{log.food.name}</p>
                        <p className="text-sm opacity-75">{log.servings} หน่วย</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{log.totalCalories} แคลอรี่</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-4">ยังไม่มีการบันทึกอาหาร</p>
              )}
            </div>
          </div>

          {/* Exercise Logs */}
          <div className="card bg-base-200">
            <div className="card-body">
              <h2 className="card-title">การออกกำลังกายวันนี้</h2>
              {dailyLog?.exerciseLogs && dailyLog.exerciseLogs.length > 0 ? (
                <div className="space-y-2">
                  {dailyLog.exerciseLogs.map((log) => (
                    <div key={log.id} className="flex justify-between items-center p-2 bg-base-100 rounded">
                      <div>
                        <p className="font-medium">{log.exercise.name}</p>
                        <p className="text-sm opacity-75">{log.duration} นาที</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">-{log.caloriesBurned} แคลอรี่</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-4">ยังไม่มีการบันทึกการออกกำลังกาย</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
