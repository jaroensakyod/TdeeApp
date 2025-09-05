'use client';

import React, { useState, useEffect } from 'react';
import { Target, Plus, Edit, Trash2, CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface Goal {
  id: number;
  title: string;
  description?: string;
  goalType: 'weight_loss' | 'weight_gain' | 'muscle_gain' | 'body_fat' | 'measurement' | 'habit' | 'other';
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  targetDate: string;
  status: 'active' | 'completed' | 'paused' | 'cancelled';
  progress: number;
  createdAt: string;
  completedAt?: string;
}

interface GoalsTrackerProps {
  userId: number;
}

const GoalsTracker: React.FC<GoalsTrackerProps> = ({ userId }) => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    goalType: 'weight_loss' as Goal['goalType'],
    targetValue: '',
    currentValue: '',
    unit: '',
    targetDate: '',
  });

  const goalTypeLabels = {
    weight_loss: 'ลดน้ำหนัก',
    weight_gain: 'เพิ่มน้ำหนัก',
    muscle_gain: 'เพิ่มกล้ามเนื้อ',
    body_fat: 'ลดไขมัน',
    measurement: 'ปรับขนาดร่างกาย',
    habit: 'สร้างนิสัย',
    other: 'อื่นๆ',
  };

  const statusLabels = {
    active: 'กำลังดำเนินการ',
    completed: 'สำเร็จแล้ว',
    paused: 'หยุดชั่วคราว',
    cancelled: 'ยกเลิกแล้ว',
  };

  const statusColors = {
    active: 'badge-primary',
    completed: 'badge-success',
    paused: 'badge-warning',
    cancelled: 'badge-error',
  };

  useEffect(() => {
    fetchGoals();
  }, [userId]);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/progress/goals?userId=${userId}`);
      const result = await response.json();
      
      if (result.success) {
        setGoals(result.data);
      } else {
        setError(result.error || 'Failed to fetch goals');
      }
    } catch (err) {
      setError('Failed to fetch goals');
    } finally {
      setLoading(false);
    }
  };

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newGoal.title.trim()) {
      setError('กรุณาใส่ชื่อเป้าหมาย');
      return;
    }
    
    if (!newGoal.targetDate) {
      setError('กรุณาเลือกวันที่เป้าหมาย');
      return;
    }

    try {
      const goalData: any = {
        userId,
        title: newGoal.title.trim(),
        goalType: newGoal.goalType,
        targetDate: newGoal.targetDate,
      };

      if (newGoal.description.trim()) {
        goalData.description = newGoal.description.trim();
      }

      if (newGoal.targetValue && parseFloat(newGoal.targetValue) > 0) {
        goalData.targetValue = parseFloat(newGoal.targetValue);
      }

      if (newGoal.currentValue && parseFloat(newGoal.currentValue) >= 0) {
        goalData.currentValue = parseFloat(newGoal.currentValue);
      }

      if (newGoal.unit.trim()) {
        goalData.unit = newGoal.unit.trim();
      }

      const response = await fetch('/api/progress/goals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(goalData),
      });

      const result = await response.json();
      
      if (result.success) {
        await fetchGoals();
        setNewGoal({
          title: '',
          description: '',
          goalType: 'weight_loss',
          targetValue: '',
          currentValue: '',
          unit: '',
          targetDate: '',
        });
        setShowAddForm(false);
        setError(null);
      } else {
        setError(result.error || 'Failed to add goal');
      }
    } catch (err) {
      setError('Failed to add goal');
    }
  };

  const handleUpdateGoal = async (goalId: number, updates: Partial<Goal>) => {
    try {
      const response = await fetch('/api/progress/goals', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ goalId, ...updates }),
      });

      const result = await response.json();
      
      if (result.success) {
        await fetchGoals();
        setEditingGoal(null);
        setError(null);
      } else {
        setError(result.error || 'Failed to update goal');
      }
    } catch (err) {
      setError('Failed to update goal');
    }
  };

  const handleDeleteGoal = async (goalId: number) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบเป้าหมายนี้?')) {
      return;
    }

    try {
      const response = await fetch('/api/progress/goals', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ goalId }),
      });

      const result = await response.json();
      
      if (result.success) {
        await fetchGoals();
        setError(null);
      } else {
        setError(result.error || 'Failed to delete goal');
      }
    } catch (err) {
      setError('Failed to delete goal');
    }
  };

  const handleCompleteGoal = async (goalId: number) => {
    await handleUpdateGoal(goalId, { status: 'completed' });
  };

  const getDaysRemaining = (targetDate: string) => {
    const today = new Date();
    const target = new Date(targetDate);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getProgressColor = (progress: number, daysRemaining: number) => {
    if (progress >= 100) return 'progress-success';
    if (daysRemaining < 0) return 'progress-error';
    if (daysRemaining <= 7) return 'progress-warning';
    return 'progress-primary';
  };

  const filteredGoals = goals.filter(goal => {
    if (filter === 'all') return true;
    if (filter === 'active') return goal.status === 'active';
    if (filter === 'completed') return goal.status === 'completed';
    return true;
  });

  const activeGoals = goals.filter(goal => goal.status === 'active');
  const completedGoals = goals.filter(goal => goal.status === 'completed');
  const overdue = activeGoals.filter(goal => getDaysRemaining(goal.targetDate) < 0);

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
          <Target className="w-6 h-6" />
          เป้าหมายของฉัน
        </h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowAddForm(true)}
        >
          <Plus className="w-4 h-4" />
          เพิ่มเป้าหมาย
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

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-figure text-primary">
            <Target className="w-8 h-8" />
          </div>
          <div className="stat-title">เป้าหมายทั้งหมด</div>
          <div className="stat-value text-primary">{goals.length}</div>
        </div>
        
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-figure text-blue-500">
            <Clock className="w-8 h-8" />
          </div>
          <div className="stat-title">กำลังดำเนินการ</div>
          <div className="stat-value text-blue-500">{activeGoals.length}</div>
        </div>
        
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-figure text-success">
            <CheckCircle className="w-8 h-8" />
          </div>
          <div className="stat-title">สำเร็จแล้ว</div>
          <div className="stat-value text-success">{completedGoals.length}</div>
        </div>
        
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-figure text-error">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="stat-title">เกินกำหนด</div>
          <div className="stat-value text-error">{overdue.length}</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="tabs tabs-boxed">
        <button 
          className={`tab ${filter === 'all' ? 'tab-active' : ''}`}
          onClick={() => setFilter('all')}
        >
          ทั้งหมด ({goals.length})
        </button>
        <button 
          className={`tab ${filter === 'active' ? 'tab-active' : ''}`}
          onClick={() => setFilter('active')}
        >
          กำลังดำเนินการ ({activeGoals.length})
        </button>
        <button 
          className={`tab ${filter === 'completed' ? 'tab-active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          สำเร็จแล้ว ({completedGoals.length})
        </button>
      </div>

      {/* Goals List */}
      {filteredGoals.length === 0 ? (
        <div className="text-center py-12">
          <Target className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-semibold mb-2">ยังไม่มีเป้าหมาย</h3>
          <p className="text-gray-500 mb-4">เริ่มต้นโดยการตั้งเป้าหมายแรกของคุณ</p>
          <button 
            className="btn btn-primary"
            onClick={() => setShowAddForm(true)}
          >
            <Plus className="w-4 h-4" />
            เพิ่มเป้าหมาย
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredGoals.map((goal) => {
            const daysRemaining = getDaysRemaining(goal.targetDate);
            const progressColor = getProgressColor(goal.progress, daysRemaining);
            
            return (
              <div key={goal.id} className="card bg-base-100 shadow-xl">
                <div className="card-body">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="card-title text-lg">{goal.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`badge ${statusColors[goal.status]}`}>
                          {statusLabels[goal.status]}
                        </span>
                        <span className="badge badge-outline">
                          {goalTypeLabels[goal.goalType]}
                        </span>
                      </div>
                    </div>
                    <div className="dropdown dropdown-end">
                      <label tabIndex={0} className="btn btn-ghost btn-sm">
                        ⋮
                      </label>
                      <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-52">
                        <li>
                          <button onClick={() => setEditingGoal(goal)}>
                            <Edit className="w-4 h-4" />
                            แก้ไข
                          </button>
                        </li>
                        {goal.status === 'active' && goal.progress < 100 && (
                          <li>
                            <button onClick={() => handleCompleteGoal(goal.id)}>
                              <CheckCircle className="w-4 h-4" />
                              ทำสำเร็จแล้ว
                            </button>
                          </li>
                        )}
                        <li>
                          <button 
                            className="text-red-500"
                            onClick={() => handleDeleteGoal(goal.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                            ลบ
                          </button>
                        </li>
                      </ul>
                    </div>
                  </div>
                  
                  {goal.description && (
                    <p className="text-sm text-gray-600 mb-4">{goal.description}</p>
                  )}
                  
                  {/* Progress */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">ความคืบหน้า</span>
                      <span className="text-sm">{goal.progress.toFixed(1)}%</span>
                    </div>
                    <progress 
                      className={`progress ${progressColor} w-full`} 
                      value={goal.progress} 
                      max="100"
                    ></progress>
                  </div>
                  
                  {/* Target and Current Values */}
                  {goal.targetValue && (
                    <div className="flex justify-between text-sm mb-4">
                      <span>เป้าหมาย: {goal.targetValue} {goal.unit}</span>
                      {goal.currentValue !== undefined && (
                        <span>ปัจจุบัน: {goal.currentValue} {goal.unit}</span>
                      )}
                    </div>
                  )}
                  
                  {/* Date Info */}
                  <div className="flex justify-between items-center text-sm">
                    <span>กำหนดเสร็จ: {new Date(goal.targetDate).toLocaleDateString('th-TH')}</span>
                    <span className={`font-medium ${
                      daysRemaining < 0 ? 'text-red-500' : 
                      daysRemaining <= 7 ? 'text-orange-500' : 
                      'text-green-500'
                    }`}>
                      {daysRemaining < 0 ? 
                        `เกิน ${Math.abs(daysRemaining)} วัน` : 
                        daysRemaining === 0 ? 'วันนี้' :
                        `อีก ${daysRemaining} วัน`
                      }
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Goal Modal */}
      {showAddForm && (
        <div className="modal modal-open">
          <div className="modal-box max-w-2xl">
            <h3 className="font-bold text-lg mb-4">เพิ่มเป้าหมายใหม่</h3>
            
            <form onSubmit={handleAddGoal} className="space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">ชื่อเป้าหมาย *</span>
                </label>
                <input
                  type="text"
                  className="input input-bordered"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                  placeholder="เช่น ลดน้ำหนัก 5 กิโลกรัม"
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">ประเภทเป้าหมาย</span>
                </label>
                <select
                  className="select select-bordered"
                  value={newGoal.goalType}
                  onChange={(e) => setNewGoal({ ...newGoal, goalType: e.target.value as Goal['goalType'] })}
                >
                  {Object.entries(goalTypeLabels).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">ค่าเป้าหมาย</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    className="input input-bordered"
                    value={newGoal.targetValue}
                    onChange={(e) => setNewGoal({ ...newGoal, targetValue: e.target.value })}
                    placeholder="เช่น 65"
                  />
                </div>
                
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">ค่าปัจจุบัน</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    className="input input-bordered"
                    value={newGoal.currentValue}
                    onChange={(e) => setNewGoal({ ...newGoal, currentValue: e.target.value })}
                    placeholder="เช่น 70"
                  />
                </div>
                
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">หน่วย</span>
                  </label>
                  <input
                    type="text"
                    className="input input-bordered"
                    value={newGoal.unit}
                    onChange={(e) => setNewGoal({ ...newGoal, unit: e.target.value })}
                    placeholder="เช่น กก., ซม., %"
                  />
                </div>
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">วันที่เป้าหมาย *</span>
                </label>
                <input
                  type="date"
                  className="input input-bordered"
                  value={newGoal.targetDate}
                  onChange={(e) => setNewGoal({ ...newGoal, targetDate: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">รายละเอียด</span>
                </label>
                <textarea
                  className="textarea textarea-bordered"
                  value={newGoal.description}
                  onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                  placeholder="รายละเอียดเพิ่มเติมเกี่ยวกับเป้าหมาย (ไม่บังคับ)"
                  rows={3}
                />
              </div>
              
              <div className="modal-action">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setShowAddForm(false);
                    setNewGoal({
                      title: '',
                      description: '',
                      goalType: 'weight_loss',
                      targetValue: '',
                      currentValue: '',
                      unit: '',
                      targetDate: '',
                    });
                  }}
                >
                  ยกเลิก
                </button>
                <button type="submit" className="btn btn-primary">
                  เพิ่มเป้าหมาย
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalsTracker;