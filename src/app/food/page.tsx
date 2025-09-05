'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Food {
  id: number;
  name: string;
  imageUrl?: string;
  servingUnit: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

interface FoodLog {
  id: number;
  foodId: number;
  servings: number;
  food: Food;
}

export default function FoodPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [servings, setServings] = useState(1);
  const [addingFood, setAddingFood] = useState(false);
  const router = useRouter();

  const searchFoods = async () => {
    if (!searchQuery.trim()) {
      setFoods([]);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/foods?search=${encodeURIComponent(searchQuery)}`);
      
      if (response.status === 401) {
        router.push('/login');
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setFoods(data.foods || []);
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

  const addFoodLog = async () => {
    if (!selectedFood) return;

    setAddingFood(true);
    setError('');

    try {
      const response = await fetch('/api/logs/food', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          foodId: selectedFood.id,
          servings: servings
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
      setAddingFood(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchFoods();
  };

  const selectFood = (food: Food) => {
    setSelectedFood(food);
    setServings(1);
  };

  const calculateNutrition = (food: Food, servings: number) => {
    return {
      calories: Math.round(food.calories * servings),
      carbs: Math.round(food.carbs * servings * 10) / 10,
      protein: Math.round(food.protein * servings * 10) / 10,
      fat: Math.round(food.fat * servings * 10) / 10
    };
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
          <h1 className="text-xl font-bold ml-4">เพิ่มอาหาร</h1>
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
            <h2 className="card-title">ค้นหาอาหาร</h2>
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input input-bordered flex-1"
                placeholder="ชื่ออาหาร เช่น ข้าวผัด, ส้มตำ, ผัดไทย"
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
            
            {foods.length === 0 && searchQuery && !loading && (
              <div className="text-center py-8 text-base-content/60">
                ไม่พบอาหารที่ค้นหา
              </div>
            )}

            {foods.map((food) => (
              <div 
                key={food.id} 
                className={`card bg-base-200 shadow cursor-pointer transition-all hover:shadow-lg ${
                  selectedFood?.id === food.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => selectFood(food)}
              >
                <div className="card-body p-4">
                  <div className="flex items-center gap-4">
                    {food.imageUrl && (
                      <div className="avatar">
                        <div className="w-16 h-16 rounded">
                          <img src={food.imageUrl} alt={food.name} />
                        </div>
                      </div>
                    )}
                    <div className="flex-1">
                      <h4 className="font-semibold">{food.name}</h4>
                      <p className="text-sm text-base-content/60">
                        {food.calories} แคลอรี่ต่อ {food.servingUnit}
                      </p>
                      <div className="flex gap-4 text-xs text-base-content/60 mt-1">
                        <span>คาร์บ {food.carbs}g</span>
                        <span>โปรตีน {food.protein}g</span>
                        <span>ไขมัน {food.fat}g</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Selected Food Details */}
          {selectedFood && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">รายละเอียดอาหาร</h3>
              
              <div className="card bg-base-200 shadow-xl">
                <div className="card-body">
                  <h4 className="card-title">{selectedFood.name}</h4>
                  
                  {selectedFood.imageUrl && (
                    <div className="avatar mx-auto">
                      <div className="w-32 h-32 rounded-lg">
                        <img src={selectedFood.imageUrl} alt={selectedFood.name} />
                      </div>
                    </div>
                  )}

                  {/* Serving Size Input */}
                  <div className="form-control">
                    <label className="label">
                      <span className="label-text font-medium">จำนวนที่กิน</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="btn btn-circle btn-sm"
                        onClick={() => setServings(Math.max(0.1, servings - 0.5))}
                        disabled={addingFood}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        value={servings}
                        onChange={(e) => setServings(Math.max(0.1, parseFloat(e.target.value) || 0.1))}
                        className="input input-bordered w-20 text-center"
                        min="0.1"
                        step="0.1"
                        disabled={addingFood}
                      />
                      <span className="text-sm">{selectedFood.servingUnit}</span>
                      <button
                        type="button"
                        className="btn btn-circle btn-sm"
                        onClick={() => setServings(servings + 0.5)}
                        disabled={addingFood}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Nutrition Summary */}
                  <div className="divider">ข้อมูลโภชนาการ</div>
                  
                  {(() => {
                    const nutrition = calculateNutrition(selectedFood, servings);
                    return (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="stat bg-base-300 rounded-lg">
                          <div className="stat-title text-xs">แคลอรี่</div>
                          <div className="stat-value text-lg">{nutrition.calories}</div>
                          <div className="stat-desc">kcal</div>
                        </div>
                        <div className="stat bg-base-300 rounded-lg">
                          <div className="stat-title text-xs">คาร์โบไฮเดรต</div>
                          <div className="stat-value text-lg">{nutrition.carbs}</div>
                          <div className="stat-desc">g</div>
                        </div>
                        <div className="stat bg-base-300 rounded-lg">
                          <div className="stat-title text-xs">โปรตีน</div>
                          <div className="stat-value text-lg">{nutrition.protein}</div>
                          <div className="stat-desc">g</div>
                        </div>
                        <div className="stat bg-base-300 rounded-lg">
                          <div className="stat-title text-xs">ไขมัน</div>
                          <div className="stat-value text-lg">{nutrition.fat}</div>
                          <div className="stat-desc">g</div>
                        </div>
                      </div>
                    );
                  })()}

                  <button
                    onClick={addFoodLog}
                    className={`btn btn-primary w-full mt-4 ${addingFood ? 'loading' : ''}`}
                    disabled={addingFood}
                  >
                    {addingFood ? 'กำลังบันทึก...' : 'เพิ่มในบันทึกอาหาร'}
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