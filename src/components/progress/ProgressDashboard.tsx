'use client';

import React, { useState, useEffect } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Calendar, TrendingUp, TrendingDown, Target, Activity, Scale } from 'lucide-react';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ProgressDashboardProps {
  userId: number;
}

interface AnalyticsData {
  user: {
    id: number;
    weight: number;
    height: number;
    goal: string;
    tdee: number;
    targetCalories: number;
    bmi: {
      value: number;
      category: string;
    };
  };
  period: string;
  weight: {
    trend: string;
    change: number;
    averageWeeklyChange: number;
    chartData: Array<{ date: string; weight: number }>;
  };
  measurements: {
    trends: Record<string, {
      change: number;
      changePercentage: number;
      trend: string;
    }>;
    chartData: Record<string, Array<{ date: string; value: number }>>;
  };
  goals: {
    total: number;
    active: number;
    completed: number;
    completionRate: number;
    averageProgress: number;
  };
  nutrition: {
    averages: {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      caloriesBurned: number;
    };
    chartData: Array<{
      date: string;
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      caloriesBurned: number;
      netCalories: number;
    }>;
  };
  insights: Array<{
    type: string;
    category: string;
    message: string;
  }>;
}

const ProgressDashboard: React.FC<ProgressDashboardProps> = ({ userId }) => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState('month');

  useEffect(() => {
    fetchAnalytics();
  }, [userId, period]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/progress/analytics?userId=${userId}&period=${period}`);
      const result = await response.json();
      
      if (result.success) {
        setData(result.data);
      } else {
        setError(result.error || 'Failed to fetch analytics');
      }
    } catch (err) {
      setError('Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="alert alert-error">
        <span>{error || 'No data available'}</span>
      </div>
    );
  }

  // Chart configurations
  const weightChartData = {
    labels: data.weight.chartData.map(item => new Date(item.date).toLocaleDateString('th-TH')),
    datasets: [
      {
        label: 'น้ำหนัก (กก.)',
        data: data.weight.chartData.map(item => item.weight),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const nutritionChartData = {
    labels: data.nutrition.chartData.slice(-7).map(item => new Date(item.date).toLocaleDateString('th-TH')),
    datasets: [
      {
        label: 'แคลอรี่รับ',
        data: data.nutrition.chartData.slice(-7).map(item => item.calories),
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
      },
      {
        label: 'แคลอรี่เผาผลาญ',
        data: data.nutrition.chartData.slice(-7).map(item => item.caloriesBurned),
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
      },
    },
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'decreasing':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      default:
        return <div className="w-4 h-4 bg-gray-400 rounded-full" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'positive':
        return 'alert-success';
      case 'warning':
        return 'alert-warning';
      case 'info':
        return 'alert-info';
      default:
        return 'alert-info';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">แดชบอร์ดความคืบหน้า</h1>
        <div className="flex gap-2">
          <select 
            className="select select-bordered"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="week">สัปดาห์ที่แล้ว</option>
            <option value="month">เดือนที่แล้ว</option>
            <option value="quarter">3 เดือนที่แล้ว</option>
            <option value="year">ปีที่แล้ว</option>
          </select>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Current Weight */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="card-title text-sm">น้ำหนักปัจจุบัน</h3>
                <p className="text-2xl font-bold">{data.user.weight} กก.</p>
                <div className="flex items-center gap-1 text-sm">
                  {getTrendIcon(data.weight.trend)}
                  <span className={data.weight.change >= 0 ? 'text-green-500' : 'text-red-500'}>
                    {data.weight.change > 0 ? '+' : ''}{data.weight.change} กก.
                  </span>
                </div>
              </div>
              <Scale className="w-8 h-8 text-primary" />
            </div>
          </div>
        </div>

        {/* BMI */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="card-title text-sm">ดัชนีมวลกาย (BMI)</h3>
                <p className="text-2xl font-bold">{data.user.bmi.value}</p>
                <p className="text-sm text-gray-600">{data.user.bmi.category}</p>
              </div>
              <Activity className="w-8 h-8 text-secondary" />
            </div>
          </div>
        </div>

        {/* Goals Progress */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="card-title text-sm">ความคืบหน้าเป้าหมาย</h3>
                <p className="text-2xl font-bold">{data.goals.averageProgress}%</p>
                <p className="text-sm text-gray-600">{data.goals.active} เป้าหมายที่ใช้งาน</p>
              </div>
              <Target className="w-8 h-8 text-accent" />
            </div>
          </div>
        </div>

        {/* Average Calories */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="card-title text-sm">แคลอรี่เฉลี่ย/วัน</h3>
                <p className="text-2xl font-bold">{data.nutrition.averages.calories}</p>
                <p className="text-sm text-gray-600">เป้าหมาย: {data.user.targetCalories}</p>
              </div>
              <Calendar className="w-8 h-8 text-info" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weight Trend Chart */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h3 className="card-title">แนวโน้มน้ำหนัก</h3>
            {data.weight.chartData.length > 0 ? (
              <Line data={weightChartData} options={chartOptions} />
            ) : (
              <div className="flex justify-center items-center h-64 text-gray-500">
                ไม่มีข้อมูลน้ำหนัก
              </div>
            )}
          </div>
        </div>

        {/* Nutrition Chart */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h3 className="card-title">แคลอรี่ 7 วันที่ผ่านมา</h3>
            {data.nutrition.chartData.length > 0 ? (
              <Bar data={nutritionChartData} options={chartOptions} />
            ) : (
              <div className="flex justify-center items-center h-64 text-gray-500">
                ไม่มีข้อมูลโภชนาการ
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Body Measurements */}
      {Object.keys(data.measurements.trends).length > 0 && (
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h3 className="card-title">การเปลี่ยนแปลงขนาดร่างกาย</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(data.measurements.trends).map(([key, trend]) => (
                <div key={key} className="stat">
                  <div className="stat-title">{getMeasurementLabel(key)}</div>
                  <div className="stat-value text-lg">
                    {trend.change > 0 ? '+' : ''}{trend.change} ซม.
                  </div>
                  <div className="stat-desc flex items-center gap-1">
                    {getTrendIcon(trend.trend)}
                    <span>{trend.changePercentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Insights */}
      {data.insights.length > 0 && (
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h3 className="card-title">ข้อมูลเชิงลึกและคำแนะนำ</h3>
            <div className="space-y-3">
              {data.insights.map((insight, index) => (
                <div key={index} className={`alert ${getInsightColor(insight.type)}`}>
                  <span>{insight.message}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper function to get measurement labels in Thai
function getMeasurementLabel(key: string): string {
  const labels: Record<string, string> = {
    chest: 'รอบอก',
    waist: 'รอบเอว',
    hips: 'รอบสะโพก',
    thigh: 'รอบต้นขา',
    arm: 'รอบแขน',
    neck: 'รอบคอ',
    bodyFat: 'ไขมัน (%)',
    muscleMass: 'มวลกล้ามเนื้อ',
  };
  return labels[key] || key;
}

export default ProgressDashboard;