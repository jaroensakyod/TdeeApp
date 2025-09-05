'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Scale, TrendingUp, TrendingDown } from 'lucide-react';
import { Line } from 'react-chartjs-2';

interface WeightEntry {
  id: number;
  weight: number;
  logDate: string;
  notes?: string;
}

interface WeightTrackerProps {
  userId: number;
}

const WeightTracker: React.FC<WeightTrackerProps> = ({ userId }) => {
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEntry, setNewEntry] = useState({
    weight: '',
    logDate: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    fetchWeightEntries();
  }, [userId]);

  const fetchWeightEntries = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/progress/weight?userId=${userId}`);
      const result = await response.json();
      
      if (result.success) {
        setEntries(result.data);
      } else {
        setError(result.error || 'Failed to fetch weight entries');
      }
    } catch (err) {
      setError('Failed to fetch weight entries');
    } finally {
      setLoading(false);
    }
  };

  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newEntry.weight || parseFloat(newEntry.weight) <= 0) {
      setError('กรุณาใส่น้ำหนักที่ถูกต้อง');
      return;
    }

    try {
      const response = await fetch('/api/progress/weight', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          weight: parseFloat(newEntry.weight),
          logDate: newEntry.logDate,
          notes: newEntry.notes || undefined,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        await fetchWeightEntries();
        setNewEntry({
          weight: '',
          logDate: new Date().toISOString().split('T')[0],
          notes: '',
        });
        setShowAddForm(false);
        setError(null);
      } else {
        setError(result.error || 'Failed to add weight entry');
      }
    } catch (err) {
      setError('Failed to add weight entry');
    }
  };

  const handleDeleteEntry = async (entryId: number) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบข้อมูลน้ำหนักนี้?')) {
      return;
    }

    try {
      const response = await fetch('/api/progress/weight', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ entryId }),
      });

      const result = await response.json();
      
      if (result.success) {
        await fetchWeightEntries();
        setError(null);
      } else {
        setError(result.error || 'Failed to delete weight entry');
      }
    } catch (err) {
      setError('Failed to delete weight entry');
    }
  };

  // Calculate statistics
  const getWeightStats = () => {
    if (entries.length === 0) return null;
    
    const sortedEntries = [...entries].sort((a, b) => new Date(a.logDate).getTime() - new Date(b.logDate).getTime());
    const currentWeight = sortedEntries[sortedEntries.length - 1].weight;
    const startWeight = sortedEntries[0].weight;
    const weightChange = currentWeight - startWeight;
    
    // Calculate trend for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentEntries = sortedEntries.filter(entry => new Date(entry.logDate) >= thirtyDaysAgo);
    
    let trend = 'stable';
    if (recentEntries.length >= 2) {
      const recentChange = recentEntries[recentEntries.length - 1].weight - recentEntries[0].weight;
      if (recentChange > 0.5) trend = 'increasing';
      else if (recentChange < -0.5) trend = 'decreasing';
    }
    
    return {
      currentWeight,
      startWeight,
      weightChange,
      trend,
      totalEntries: entries.length,
    };
  };

  // Prepare chart data
  const getChartData = () => {
    if (entries.length === 0) return null;
    
    const sortedEntries = [...entries].sort((a, b) => new Date(a.logDate).getTime() - new Date(b.logDate).getTime());
    
    return {
      labels: sortedEntries.map(entry => new Date(entry.logDate).toLocaleDateString('th-TH')),
      datasets: [
        {
          label: 'น้ำหนัก (กก.)',
          data: sortedEntries.map(entry => entry.weight),
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'แนวโน้มน้ำหนัก',
      },
    },
    scales: {
      y: {
        beginAtZero: false,
      },
    },
  };

  const stats = getWeightStats();
  const chartData = getChartData();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Scale className="w-6 h-6" />
          ติดตามน้ำหนัก
        </h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowAddForm(true)}
        >
          <Plus className="w-4 h-4" />
          เพิ่มข้อมูลน้ำหนัก
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
          <button 
            className="btn btn-sm btn-ghost"
            onClick={() => setError(null)}
          >
            ✕
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="stat bg-base-100 rounded-lg shadow">
            <div className="stat-title">น้ำหนักปัจจุบัน</div>
            <div className="stat-value text-primary">{stats.currentWeight} กก.</div>
          </div>
          
          <div className="stat bg-base-100 rounded-lg shadow">
            <div className="stat-title">การเปลี่ยนแปลง</div>
            <div className={`stat-value ${stats.weightChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {stats.weightChange > 0 ? '+' : ''}{stats.weightChange.toFixed(1)} กก.
            </div>
          </div>
          
          <div className="stat bg-base-100 rounded-lg shadow">
            <div className="stat-title">แนวโน้ม</div>
            <div className="stat-value flex items-center gap-2">
              {stats.trend === 'increasing' && <TrendingUp className="w-6 h-6 text-green-500" />}
              {stats.trend === 'decreasing' && <TrendingDown className="w-6 h-6 text-red-500" />}
              {stats.trend === 'stable' && <div className="w-6 h-6 bg-gray-400 rounded-full" />}
              <span className="text-lg">
                {stats.trend === 'increasing' && 'เพิ่มขึ้น'}
                {stats.trend === 'decreasing' && 'ลดลง'}
                {stats.trend === 'stable' && 'คงที่'}
              </span>
            </div>
          </div>
          
          <div className="stat bg-base-100 rounded-lg shadow">
            <div className="stat-title">จำนวนบันทึก</div>
            <div className="stat-value text-accent">{stats.totalEntries}</div>
          </div>
        </div>
      )}

      {/* Chart */}
      {chartData && (
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>
      )}

      {/* Add Entry Modal */}
      {showAddForm && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-4">เพิ่มข้อมูลน้ำหนัก</h3>
            
            <form onSubmit={handleAddEntry} className="space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">น้ำหนัก (กก.) *</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="500"
                  className="input input-bordered"
                  value={newEntry.weight}
                  onChange={(e) => setNewEntry({ ...newEntry, weight: e.target.value })}
                  placeholder="เช่น 65.5"
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">วันที่ *</span>
                </label>
                <input
                  type="date"
                  className="input input-bordered"
                  value={newEntry.logDate}
                  onChange={(e) => setNewEntry({ ...newEntry, logDate: e.target.value })}
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">หมายเหตุ</span>
                </label>
                <textarea
                  className="textarea textarea-bordered"
                  value={newEntry.notes}
                  onChange={(e) => setNewEntry({ ...newEntry, notes: e.target.value })}
                  placeholder="หมายเหตุเพิ่มเติม (ไม่บังคับ)"
                  rows={3}
                />
              </div>
              
              <div className="modal-action">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setShowAddForm(false);
                    setNewEntry({
                      weight: '',
                      logDate: new Date().toISOString().split('T')[0],
                      notes: '',
                    });
                  }}
                >
                  ยกเลิก
                </button>
                <button type="submit" className="btn btn-primary">
                  บันทึก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Weight Entries List */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h3 className="card-title">ประวัติการบันทึกน้ำหนัก</h3>
          
          {entries.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Scale className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>ยังไม่มีข้อมูลน้ำหนัก</p>
              <p className="text-sm">เริ่มต้นโดยการเพิ่มข้อมูลน้ำหนักแรกของคุณ</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-zebra">
                <thead>
                  <tr>
                    <th>วันที่</th>
                    <th>น้ำหนัก (กก.)</th>
                    <th>หมายเหตุ</th>
                    <th>การดำเนินการ</th>
                  </tr>
                </thead>
                <tbody>
                  {[...entries]
                    .sort((a, b) => new Date(b.logDate).getTime() - new Date(a.logDate).getTime())
                    .map((entry) => (
                    <tr key={entry.id}>
                      <td>{new Date(entry.logDate).toLocaleDateString('th-TH')}</td>
                      <td className="font-semibold">{entry.weight}</td>
                      <td>{entry.notes || '-'}</td>
                      <td>
                        <button
                          className="btn btn-ghost btn-sm text-red-500 hover:bg-red-50"
                          onClick={() => handleDeleteEntry(entry.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WeightTracker;