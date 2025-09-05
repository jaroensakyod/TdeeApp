'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Ruler, TrendingUp, TrendingDown } from 'lucide-react';
import { Line } from 'react-chartjs-2';

interface MeasurementEntry {
  id: number;
  logDate: string;
  chest?: number;
  waist?: number;
  hips?: number;
  thigh?: number;
  arm?: number;
  neck?: number;
  bodyFat?: number;
  muscleMass?: number;
  notes?: string;
}

interface MeasurementsTrackerProps {
  userId: number;
}

const MeasurementsTracker: React.FC<MeasurementsTrackerProps> = ({ userId }) => {
  const [entries, setEntries] = useState<MeasurementEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedMeasurement, setSelectedMeasurement] = useState('waist');
  const [newEntry, setNewEntry] = useState({
    logDate: new Date().toISOString().split('T')[0],
    chest: '',
    waist: '',
    hips: '',
    thigh: '',
    arm: '',
    neck: '',
    bodyFat: '',
    muscleMass: '',
    notes: '',
  });

  const measurementLabels = {
    chest: 'รอบอก',
    waist: 'รอบเอว',
    hips: 'รอบสะโพก',
    thigh: 'รอบต้นขา',
    arm: 'รอบแขน',
    neck: 'รอบคอ',
    bodyFat: 'เปอร์เซ็นต์ไขมัน',
    muscleMass: 'มวลกล้ามเนื้อ',
  };

  const measurementUnits = {
    chest: 'ซม.',
    waist: 'ซม.',
    hips: 'ซม.',
    thigh: 'ซม.',
    arm: 'ซม.',
    neck: 'ซม.',
    bodyFat: '%',
    muscleMass: 'กก.',
  };

  useEffect(() => {
    fetchMeasurements();
  }, [userId]);

  const fetchMeasurements = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/progress/measurements?userId=${userId}`);
      const result = await response.json();
      
      if (result.success) {
        setEntries(result.data);
      } else {
        setError(result.error || 'Failed to fetch measurements');
      }
    } catch (err) {
      setError('Failed to fetch measurements');
    } finally {
      setLoading(false);
    }
  };

  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if at least one measurement is provided
    const hasAnyMeasurement = Object.keys(measurementLabels).some(
      key => newEntry[key as keyof typeof newEntry] && parseFloat(newEntry[key as keyof typeof newEntry] as string) > 0
    );
    
    if (!hasAnyMeasurement) {
      setError('กรุณาใส่ข้อมูลการวัดอย่างน้อย 1 รายการ');
      return;
    }

    try {
      const measurementData: any = {
        userId,
        logDate: newEntry.logDate,
      };

      // Add only non-empty measurements
      Object.keys(measurementLabels).forEach(key => {
        const value = newEntry[key as keyof typeof newEntry] as string;
        if (value && parseFloat(value) > 0) {
          measurementData[key] = parseFloat(value);
        }
      });

      if (newEntry.notes) {
        measurementData.notes = newEntry.notes;
      }

      const response = await fetch('/api/progress/measurements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(measurementData),
      });

      const result = await response.json();
      
      if (result.success) {
        await fetchMeasurements();
        setNewEntry({
          logDate: new Date().toISOString().split('T')[0],
          chest: '',
          waist: '',
          hips: '',
          thigh: '',
          arm: '',
          neck: '',
          bodyFat: '',
          muscleMass: '',
          notes: '',
        });
        setShowAddForm(false);
        setError(null);
      } else {
        setError(result.error || 'Failed to add measurement');
      }
    } catch (err) {
      setError('Failed to add measurement');
    }
  };

  const handleDeleteEntry = async (entryId: number) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบข้อมูลการวัดนี้?')) {
      return;
    }

    try {
      const response = await fetch('/api/progress/measurements', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ entryId }),
      });

      const result = await response.json();
      
      if (result.success) {
        await fetchMeasurements();
        setError(null);
      } else {
        setError(result.error || 'Failed to delete measurement');
      }
    } catch (err) {
      setError('Failed to delete measurement');
    }
  };

  // Get chart data for selected measurement
  const getChartData = () => {
    if (entries.length === 0) return null;
    
    const sortedEntries = [...entries]
      .filter(entry => entry[selectedMeasurement as keyof MeasurementEntry] !== null)
      .sort((a, b) => new Date(a.logDate).getTime() - new Date(b.logDate).getTime());
    
    if (sortedEntries.length === 0) return null;
    
    return {
      labels: sortedEntries.map(entry => new Date(entry.logDate).toLocaleDateString('th-TH')),
      datasets: [
        {
          label: `${measurementLabels[selectedMeasurement as keyof typeof measurementLabels]} (${measurementUnits[selectedMeasurement as keyof typeof measurementUnits]})`,
          data: sortedEntries.map(entry => entry[selectedMeasurement as keyof MeasurementEntry] as number),
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          fill: true,
          tension: 0.4,
        },
      ],
    };
  };

  // Calculate statistics for each measurement
  const getMeasurementStats = () => {
    if (entries.length === 0) return {};
    
    const stats: any = {};
    
    Object.keys(measurementLabels).forEach(key => {
      const validEntries = entries
        .filter(entry => entry[key as keyof MeasurementEntry] !== null)
        .sort((a, b) => new Date(a.logDate).getTime() - new Date(b.logDate).getTime());
      
      if (validEntries.length >= 2) {
        const first = validEntries[0][key as keyof MeasurementEntry] as number;
        const last = validEntries[validEntries.length - 1][key as keyof MeasurementEntry] as number;
        const change = last - first;
        const changePercentage = (change / first) * 100;
        
        let trend = 'stable';
        if (Math.abs(change) > 0.5) {
          trend = change > 0 ? 'increasing' : 'decreasing';
        }
        
        stats[key] = {
          current: last,
          change,
          changePercentage,
          trend,
          count: validEntries.length,
        };
      }
    });
    
    return stats;
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: `แนวโน้ม${measurementLabels[selectedMeasurement as keyof typeof measurementLabels]}`,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
      },
    },
  };

  const chartData = getChartData();
  const stats = getMeasurementStats();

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
          <Ruler className="w-6 h-6" />
          ติดตามขนาดร่างกาย
        </h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowAddForm(true)}
        >
          <Plus className="w-4 h-4" />
          เพิ่มข้อมูลการวัด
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
      {Object.keys(stats).length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(stats).slice(0, 4).map(([key, stat]: [string, any]) => (
            <div key={key} className="stat bg-base-100 rounded-lg shadow">
              <div className="stat-title">{measurementLabels[key as keyof typeof measurementLabels]}</div>
              <div className="stat-value text-lg">
                {stat.current} {measurementUnits[key as keyof typeof measurementUnits]}
              </div>
              <div className="stat-desc flex items-center gap-1">
                {stat.trend === 'increasing' && <TrendingUp className="w-4 h-4 text-green-500" />}
                {stat.trend === 'decreasing' && <TrendingDown className="w-4 h-4 text-red-500" />}
                {stat.trend === 'stable' && <div className="w-4 h-4 bg-gray-400 rounded-full" />}
                <span className={stat.change >= 0 ? 'text-green-500' : 'text-red-500'}>
                  {stat.change > 0 ? '+' : ''}{stat.change.toFixed(1)} {measurementUnits[key as keyof typeof measurementUnits]}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Chart Section */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="flex justify-between items-center mb-4">
            <h3 className="card-title">แนวโน้มการเปลี่ยนแปลง</h3>
            <select 
              className="select select-bordered select-sm"
              value={selectedMeasurement}
              onChange={(e) => setSelectedMeasurement(e.target.value)}
            >
              {Object.entries(measurementLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
          
          {chartData ? (
            <Line data={chartData} options={chartOptions} />
          ) : (
            <div className="flex justify-center items-center h-64 text-gray-500">
              ไม่มีข้อมูล{measurementLabels[selectedMeasurement as keyof typeof measurementLabels]}
            </div>
          )}
        </div>
      </div>

      {/* Add Entry Modal */}
      {showAddForm && (
        <div className="modal modal-open">
          <div className="modal-box max-w-2xl">
            <h3 className="font-bold text-lg mb-4">เพิ่มข้อมูลการวัด</h3>
            
            <form onSubmit={handleAddEntry} className="space-y-4">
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
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(measurementLabels).map(([key, label]) => (
                  <div key={key} className="form-control">
                    <label className="label">
                      <span className="label-text">
                        {label} ({measurementUnits[key as keyof typeof measurementUnits]})
                      </span>
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      className="input input-bordered"
                      value={newEntry[key as keyof typeof newEntry] as string}
                      onChange={(e) => setNewEntry({ ...newEntry, [key]: e.target.value })}
                      placeholder={`เช่น ${key === 'bodyFat' ? '15.5' : key === 'muscleMass' ? '45.2' : '75.5'}`}
                    />
                  </div>
                ))}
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
                      logDate: new Date().toISOString().split('T')[0],
                      chest: '',
                      waist: '',
                      hips: '',
                      thigh: '',
                      arm: '',
                      neck: '',
                      bodyFat: '',
                      muscleMass: '',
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

      {/* Measurements History */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h3 className="card-title">ประวัติการวัด</h3>
          
          {entries.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Ruler className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>ยังไม่มีข้อมูลการวัด</p>
              <p className="text-sm">เริ่มต้นโดยการเพิ่มข้อมูลการวัดแรกของคุณ</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-zebra">
                <thead>
                  <tr>
                    <th>วันที่</th>
                    <th>รอบอก</th>
                    <th>รอบเอว</th>
                    <th>รอบสะโพก</th>
                    <th>รอบต้นขา</th>
                    <th>รอบแขน</th>
                    <th>รอบคอ</th>
                    <th>% ไขมัน</th>
                    <th>มวลกล้ามเนื้อ</th>
                    <th>การดำเนินการ</th>
                  </tr>
                </thead>
                <tbody>
                  {[...entries]
                    .sort((a, b) => new Date(b.logDate).getTime() - new Date(a.logDate).getTime())
                    .map((entry) => (
                    <tr key={entry.id}>
                      <td>{new Date(entry.logDate).toLocaleDateString('th-TH')}</td>
                      <td>{entry.chest ? `${entry.chest} ซม.` : '-'}</td>
                      <td>{entry.waist ? `${entry.waist} ซม.` : '-'}</td>
                      <td>{entry.hips ? `${entry.hips} ซม.` : '-'}</td>
                      <td>{entry.thigh ? `${entry.thigh} ซม.` : '-'}</td>
                      <td>{entry.arm ? `${entry.arm} ซม.` : '-'}</td>
                      <td>{entry.neck ? `${entry.neck} ซม.` : '-'}</td>
                      <td>{entry.bodyFat ? `${entry.bodyFat}%` : '-'}</td>
                      <td>{entry.muscleMass ? `${entry.muscleMass} กก.` : '-'}</td>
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

export default MeasurementsTracker;