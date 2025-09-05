'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TrendingUp, Target, Ruler, BarChart3, Plus } from 'lucide-react';
import ProgressDashboard from '@/components/progress/ProgressDashboard';
import WeightTracker from '@/components/progress/WeightTracker';
import MeasurementsTracker from '@/components/progress/MeasurementsTracker';
import GoalsTracker from '@/components/progress/GoalsTracker';

interface User {
  id: number;
  username: string;
  gender: string;
  age: number;
  weight: number;
  height: number;
  activityLevel: number;
}

const ProgressPage: React.FC = () => {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/user/profile');
      const result = await response.json();
      
      if (result.success && result.user) {
        setUser(result.user);
      } else {
        router.push('/auth/login');
        return;
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      router.push('/auth/login');
      return;
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <span className="loading loading-spinner loading-lg"></span>
          <p className="mt-4 text-gray-600">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const tabs = [
    {
      id: 'dashboard',
      label: 'ภาพรวม',
      icon: BarChart3,
      component: <ProgressDashboard userId={user.id} />
    },
    {
      id: 'weight',
      label: 'น้ำหนัก',
      icon: TrendingUp,
      component: <WeightTracker userId={user.id} />
    },
    {
      id: 'measurements',
      label: 'ขนาดร่างกาย',
      icon: Ruler,
      component: <MeasurementsTracker userId={user.id} />
    },
    {
      id: 'goals',
      label: 'เป้าหมาย',
      icon: Target,
      component: <GoalsTracker userId={user.id} />
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">ติดตามความคืบหน้า</h1>
              <p className="mt-1 text-sm text-gray-500">
                ติดตามและวิเคราะห์ความคืบหน้าในการดูแลสุขภาพของคุณ
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">สวัสดี</p>
              <p className="font-semibold text-gray-900">{user.username}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`${
                    activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {tabs.find(tab => tab.id === activeTab)?.component}
      </div>

      {/* Quick Actions Floating Button */}
      <div className="fixed bottom-6 right-6">
        <div className="dropdown dropdown-top dropdown-end">
          <label tabIndex={0} className="btn btn-primary btn-circle btn-lg shadow-lg">
            <Plus className="w-6 h-6" />
          </label>
          <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow-lg bg-base-100 rounded-box w-64 mb-2">
            <li className="menu-title">
              <span>เพิ่มข้อมูลใหม่</span>
            </li>
            <li>
              <button onClick={() => setActiveTab('weight')}>
                <TrendingUp className="w-4 h-4" />
                บันทึกน้ำหนัก
              </button>
            </li>
            <li>
              <button onClick={() => setActiveTab('measurements')}>
                <Ruler className="w-4 h-4" />
                บันทึกขนาดร่างกาย
              </button>
            </li>
            <li>
              <button onClick={() => setActiveTab('goals')}>
                <Target className="w-4 h-4" />
                ตั้งเป้าหมายใหม่
              </button>
            </li>
            <li className="border-t pt-2">
              <button onClick={() => router.push('/dashboard')}>
                <BarChart3 className="w-4 h-4" />
                กลับไปหน้าหลัก
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ProgressPage;