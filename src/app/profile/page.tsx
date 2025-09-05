'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface UserProfile {
  gender: 'male' | 'female';
  age: number;
  weight: number;
  height: number;
  activityLevel: number;
  goal: 'lose' | 'maintain' | 'gain';
}

export default function Profile() {
  const [profile, setProfile] = useState<UserProfile>({
    gender: 'male',
    age: 25,
    weight: 70,
    height: 170,
    activityLevel: 1.375,
    goal: 'maintain'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/user/profile');
      if (response.status === 401) {
        router.push('/login');
        return;
      }
      if (response.ok) {
        const data = await response.json();
        if (data.profile) {
          setProfile(data.profile);
        } else {
          setIsNewUser(true);
        }
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profile),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('บันทึกข้อมูลเรียบร้อยแล้ว');
        if (isNewUser) {
          setTimeout(() => {
            router.push('/');
          }, 1500);
        }
      } else {
        setError(data.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
      }
    } catch (err) {
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile({
      ...profile,
      [name]: name === 'age' || name === 'weight' || name === 'height' || name === 'activityLevel'
        ? parseFloat(value)
        : value
    });
  };

  const activityLevels = [
    { value: 1.2, label: 'นั่งทำงาน ไม่ออกกำลังกาย' },
    { value: 1.375, label: 'ออกกำลังกายเบาๆ 1-3 วัน/สัปดาห์' },
    { value: 1.55, label: 'ออกกำลังกายปานกลาง 3-5 วัน/สัปดาห์' },
    { value: 1.725, label: 'ออกกำลังกายหนัก 6-7 วัน/สัปดาห์' },
    { value: 1.9, label: 'ออกกำลังกายหนักมาก หรือมีงานใช้แรง' }
  ];

  const goals = [
    { value: 'lose', label: 'ลดน้ำหนัก' },
    { value: 'maintain', label: 'รักษาน้ำหนัก' },
    { value: 'gain', label: 'เพิ่มน้ำหนัก' }
  ];

  return (
    <div className="min-h-screen bg-base-100">
      {/* Header */}
      <div className="navbar bg-primary text-primary-content">
        <div className="flex-1">
          <h1 className="text-xl font-bold">ตั้งค่าโปรไฟล์</h1>
        </div>
        <div className="flex-none">
          {!isNewUser && (
            <button 
              className="btn btn-ghost"
              onClick={() => router.push('/')}
            >
              กลับหน้าหลัก
            </button>
          )}
        </div>
      </div>

      <div className="container mx-auto p-4 max-w-2xl">
        {isNewUser && (
          <div className="alert alert-info mb-6">
            <span>ยินดีต้อนรับ! กรุณากรอกข้อมูลส่วนตัวเพื่อคำนวณความต้องการแคลอรี่ของคุณ</span>
          </div>
        )}

        {error && (
          <div className="alert alert-error mb-4">
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success mb-4">
            <span>{success}</span>
          </div>
        )}

        <div className="card bg-base-200 shadow-xl">
          <div className="card-body">
            <h2 className="card-title mb-6">ข้อมูลส่วนตัว</h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Gender */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-medium">เพศ</span>
                </label>
                <div className="flex gap-4">
                  <label className="label cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={profile.gender === 'male'}
                      onChange={handleChange}
                      className="radio radio-primary"
                      disabled={loading}
                    />
                    <span className="label-text ml-2">ชาย</span>
                  </label>
                  <label className="label cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={profile.gender === 'female'}
                      onChange={handleChange}
                      className="radio radio-primary"
                      disabled={loading}
                    />
                    <span className="label-text ml-2">หญิง</span>
                  </label>
                </div>
              </div>

              {/* Age */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-medium">อายุ</span>
                </label>
                <input
                  type="number"
                  name="age"
                  value={profile.age}
                  onChange={handleChange}
                  className="input input-bordered w-full"
                  placeholder="อายุ (ปี)"
                  min="15"
                  max="100"
                  required
                  disabled={loading}
                />
              </div>

              {/* Weight */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-medium">น้ำหนัก</span>
                </label>
                <input
                  type="number"
                  name="weight"
                  value={profile.weight}
                  onChange={handleChange}
                  className="input input-bordered w-full"
                  placeholder="น้ำหนัก (กิโลกรัม)"
                  min="30"
                  max="300"
                  step="0.1"
                  required
                  disabled={loading}
                />
              </div>

              {/* Height */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-medium">ส่วนสูง</span>
                </label>
                <input
                  type="number"
                  name="height"
                  value={profile.height}
                  onChange={handleChange}
                  className="input input-bordered w-full"
                  placeholder="ส่วนสูง (เซนติเมตร)"
                  min="100"
                  max="250"
                  required
                  disabled={loading}
                />
              </div>

              {/* Activity Level */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-medium">ระดับกิจกรรม</span>
                </label>
                <select
                  name="activityLevel"
                  value={profile.activityLevel}
                  onChange={handleChange}
                  className="select select-bordered w-full"
                  required
                  disabled={loading}
                >
                  {activityLevels.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Goal */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-medium">เป้าหมาย</span>
                </label>
                <select
                  name="goal"
                  value={profile.goal}
                  onChange={handleChange}
                  className="select select-bordered w-full"
                  required
                  disabled={loading}
                >
                  {goals.map((goal) => (
                    <option key={goal.value} value={goal.value}>
                      {goal.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-control mt-8">
                <button
                  type="submit"
                  className={`btn btn-primary w-full ${loading ? 'loading' : ''}`}
                  disabled={loading}
                >
                  {loading ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}