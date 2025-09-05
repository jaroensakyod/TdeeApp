'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Exercise {
  id: number;
  name: string;
  metsValue: number;
}

interface ExerciseLog {
  id: number;
  exerciseId: number;
  duration: number;
  exercise: Exercise;
}

export default function ExercisePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [duration, setDuration] = useState(30);
  const [addingExercise, setAddingExercise] = useState(false);
  const [userWeight, setUserWeight] = useState(70); // Default weight
  const router = useRouter();

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        const data = await response.json();
        if (data.profile?.weight) {
          setUserWeight(data.profile.weight);
        }
      }
    } catch (err) {
      console.error('Error fetching user profile:', err);
    }
  };

  const searchExercises = async () => {
    if (!searchQuery.trim()) {
      setExercises([]);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/exercises?search=${encodeURIComponent(searchQuery)}`);
      
      if (response.status === 401) {
        router.push('/login');
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setExercises(data.exercises || []);
      } else {
        const data = await response.json();
        setError(data.error || 'เกิดข้อผิดพลาดในการค้นหา');
      }
    } catch (err) {
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setLoading(false);
    }
  };

  const addExerciseLog = async () => {
    if (!selectedExercise) return;

    setAddingExercise(true);
    setError('');

    try {
      const response = await fetch('/api/logs/exercise', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          exerciseId: selectedExercise.id,
          duration: duration
        }),
      });

      if (response.ok) {
        // Success - redirect to dashboard
        router.push('/');
      } else {
        const data = await response.json();
        setError(data.error || 'เกิดข้อผิดพลาดในการบันทึก');
      }
    } catch (err) {
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setAddingExercise(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchExercises();
  };

  const selectExercise = (exercise: Exercise) => {
    setSelectedExercise(exercise);
    setDuration(30);
  };

  const calculateCaloriesBurned = (exercise: Exercise, duration: number, weight: number) => {
    // Calories = METs × weight(kg) × duration(hours)
    const hours = duration / 60;
    return Math.round(exercise.metsValue * weight * hours);
  };

  const getIntensityLevel = (mets: number) => {
    if (mets < 3) return { level: 'เบา', color: 'badge-success' };
    if (mets < 6) return { level: 'ปานกลาง', color: 'badge-warning' };
    return { level: 'หนัก', color: 'badge-error' };
  };

  return (
    <div className="min-h-screen bg-base-100">
      {/* Header */}
      <div className="navbar bg-primary text-primary-content">
        <div className="flex-1">
          <button 
            className="btn btn-ghost"
            onClick={() => router.push('/')}
          >
            ← กลับ
          </button>
          <h1 className="text-xl font-bold ml-4">เพิ่มการออกกำลังกาย</h1>
        </div>
      </div>

      <div className="container mx-auto p-4 max-w-4xl">
        {error && (
          <div className="alert alert-error mb-4">
            <span>{error}</span>
          </div>
        )}

        {/* Search Form */}
        <div className="card bg-base-200 shadow-xl mb-6">
          <div className="card-body">
            <h2 className="card-title">ค้นหาการออกกำลังกาย</h2>
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input input-bordered flex-1"
                placeholder="ชื่อกิจกรรม เช่น วิ่ง, เดิน, ปั่นจักรยาน, ว่ายน้ำ"
                disabled={loading}
              />
              <button
                type="submit"
                className={`btn btn-primary ${loading ? 'loading' : ''}`}
                disabled={loading || !searchQuery.trim()}
              >
                {loading ? '' : 'ค้นหา'}
              </button>
            </form>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Search Results */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">ผลการค้นหา</h3>
            
            {exercises.length === 0 && searchQuery && !loading && (
              <div className="text-center py-8 text-base-content/60">
                ไม่พบกิจกรรมที่ค้นหา
              </div>
            )}

            {exercises.map((exercise) => {
              const intensity = getIntensityLevel(exercise.metsValue);
              const estimatedCalories = calculateCaloriesBurned(exercise, 30, userWeight);
              
              return (
                <div 
                  key={exercise.id} 
                  className={`card bg-base-200 shadow cursor-pointer transition-all hover:shadow-lg ${
                    selectedExercise?.id === exercise.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => selectExercise(exercise)}
                >
                  <div className="card-body p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold">{exercise.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`badge ${intensity.color} badge-sm`}>
                            {intensity.level}
                          </span>
                          <span className="text-sm text-base-content/60">
                            METs: {exercise.metsValue}
                          </span>
                        </div>
                        <p className="text-sm text-base-content/60 mt-1">
                          ~{estimatedCalories} แคลอรี่/30 นาที
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Exercise Details */}
          {selectedExercise && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">รายละเอียดการออกกำลังกาย</h3>
              
              <div className="card bg-base-200 shadow-xl">
                <div className="card-body">
                  <h4 className="card-title">{selectedExercise.name}</h4>
                  
                  <div className="flex items-center gap-2 mb-4">
                    {(() => {
                      const intensity = getIntensityLevel(selectedExercise.metsValue);
                      return (
                        <>
                          <span className={`badge ${intensity.color}`}>
                            ความหนัก: {intensity.level}
                          </span>
                          <span className="badge badge-outline">
                            METs: {selectedExercise.metsValue}
                          </span>
                        </>
                      );
                    })()}
                  </div>

                  {/* Duration Input */}
                  <div className="form-control">
                    <label className="label">
                      <span className="label-text font-medium">ระยะเวลา (นาที)</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="btn btn-circle btn-sm"
                        onClick={() => setDuration(Math.max(5, duration - 5))}
                        disabled={addingExercise}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        value={duration}
                        onChange={(e) => setDuration(Math.max(1, parseInt(e.target.value) || 1))}
                        className="input input-bordered w-20 text-center"
                        min="1"
                        disabled={addingExercise}
                      />
                      <span className="text-sm">นาที</span>
                      <button
                        type="button"
                        className="btn btn-circle btn-sm"
                        onClick={() => setDuration(duration + 5)}
                        disabled={addingExercise}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Quick Duration Buttons */}
                  <div className="flex gap-2 mt-2">
                    {[15, 30, 45, 60].map((time) => (
                      <button
                        key={time}
                        type="button"
                        className={`btn btn-sm ${
                          duration === time ? 'btn-primary' : 'btn-outline'
                        }`}
                        onClick={() => setDuration(time)}
                        disabled={addingExercise}
                      >
                        {time}น
                      </button>
                    ))}
                  </div>

                  {/* Calorie Calculation */}
                  <div className="divider">แคลอรี่ที่เผาผลาญ</div>
                  
                  <div className="stat bg-base-300 rounded-lg text-center">
                    <div className="stat-title">แคลอรี่ที่เผาผลาญ</div>
                    <div className="stat-value text-2xl text-primary">
                      {calculateCaloriesBurned(selectedExercise, duration, userWeight)}
                    </div>
                    <div className="stat-desc">แคลอรี่</div>
                  </div>

                  <div className="text-xs text-base-content/60 text-center mt-2">
                    คำนวณจากน้ำหนัก {userWeight} กก. เป็นเวลา {duration} นาที
                  </div>

                  <button
                    onClick={addExerciseLog}
                    className={`btn btn-primary w-full mt-4 ${addingExercise ? 'loading' : ''}`}
                    disabled={addingExercise}
                  >
                    {addingExercise ? 'กำลังบันทึก...' : 'เพิ่มในบันทึกการออกกำลังกาย'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}