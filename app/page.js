export default function Page() {
  const [habits, setHabits] = useState([]);
  const [newHabit, setNewHabit] = useState({ name: '', category: 'personal', frequency: 'daily' });
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showStats, setShowStats] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);

  useEffect(() => {
    const storedHabits = localStorage.getItem('habits');
    if (storedHabits) {
      setHabits(JSON.parse(storedHabits));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits));
  }, [habits]);

  const addHabit = () => {
    if (newHabit.name.trim()) {
      const habit = {
        id: Date.now(),
        name: newHabit.name,
        category: newHabit.category,
        frequency: newHabit.frequency,
        completedDates: [],
        createdAt: new Date().toISOString(),
        color: `hsl(${Math.random() * 360}, 70%, 60%)`
      };
      setHabits([...habits, habit]);
      setNewHabit({ name: '', category: 'personal', frequency: 'daily' });
    }
  };

  const toggleHabit = (habitId) => {
    setHabits(habits.map(habit => {
      if (habit.id === habitId) {
        const completedDates = [...habit.completedDates];
        const dateIndex = completedDates.indexOf(selectedDate);
        if (dateIndex > -1) {
          completedDates.splice(dateIndex, 1);
        } else {
          completedDates.push(selectedDate);
        }
        return { ...habit, completedDates };
      }
      return habit;
    }));
  };

  const deleteHabit = (habitId) => {
    setHabits(habits.filter(h => h.id !== habitId));
  };

  const getStreak = (habit) => {
    const sortedDates = habit.completedDates.sort((a, b) => new Date(b) - new Date(a));
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < sortedDates.length; i++) {
      const date = new Date(sortedDates[i]);
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);
      if (date.toDateString() === expectedDate.toDateString()) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  const getCompletionRate = (habit) => {
    const daysSinceCreation = Math.ceil((new Date() - new Date(habit.createdAt)) / (1000 * 60 * 60 * 24));
    return daysSinceCreation > 0 ? Math.round((habit.completedDates.length / daysSinceCreation) * 100) : 0;
  };

  const getWeeklyProgress = () => {
    const weekDays = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const completed = habits.filter(h => h.completedDates.includes(dateStr)).length;
      weekDays.push({ date: dateStr, day: date.toLocaleDateString('en', { weekday: 'short' }), completed, total: habits.length });
    }
    return weekDays;
  };

  const categories = ['personal', 'health', 'work', 'learning', 'fitness'];
  const categoryColors = {
    personal: '#8B5CF6',
    health: '#10B981',
    work: '#3B82F6',
    learning: '#F59E0B',
    fitness: '#EF4444'
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
        {/* Header */}
        <header style={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '20px', padding: '30px', marginBottom: '30px', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
                Generated App
              </h1>
              <p style={{ color: '#6B7280', marginTop: '5px', fontSize: '1.1rem' }}>Build Better Habits, One Day at a Time</p>
            </div>
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10B981' }}>{habits.length}</div>
                <div style={{ fontSize: '0.9rem', color: '#6B7280' }}>Active Habits</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3B82F6' }}>
                  {habits.filter(h => h.completedDates.includes(selectedDate)).length}
                </div>
                <div style={{ fontSize: '0.9rem', color: '#6B7280' }}>Completed Today</div>
              </div>
              <button
                onClick={() => setShowStats(!showStats)}
                style={{ padding: '12px 24px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', transition: 'transform 0.2s' }}
                onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
                onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
              >
                {showStats ? 'Hide' : 'Show'} Stats
              </button>
            </div>
          </div>
        </header>

        {/* Date Selector */}
        <div style={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '20px', padding: '20px', marginBottom: '30px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
          <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600', color: '#374151' }}>Select Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            style={{ padding: '12px', border: '2px solid #E5E7EB', borderRadius: '10px', fontSize: '1rem', width: '100%', maxWidth: '300px' }}
          />
        </div>

        {/* Add Habit Form */}
        <div style={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '20px', padding: '30px', marginBottom: '30px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '20px', color: '#1F2937' }}>Add New Habit</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            <input
              type="text"
              placeholder="Habit name..."
              value={newHabit.name}
              onChange={(e) => setNewHabit({ ...newHabit, name: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && addHabit()}
              style={{ padding: '12px', border: '2px solid #E5E7EB', borderRadius: '10px', fontSize: '1rem' }}
            />
            <select
              value={newHabit.category}
              onChange={(e) => setNewHabit({ ...newHabit, category: e.target.value })}
              style={{ padding: '12px', border: '2px solid #E5E7EB', borderRadius: '10px', fontSize: '1rem' }}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
              ))}
            </select>
            <select
              value={newHabit.frequency}
              onChange={(e) => setNewHabit({ ...newHabit, frequency: e.target.value })}
              style={{ padding: '12px', border: '2px solid #E5E7EB', borderRadius: '10px', fontSize: '1rem' }}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
            <button
              onClick={addHabit}
              style={{ padding: '12px 24px', background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', transition: 'transform 0.2s' }}
              onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
              onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
            >
              Add Habit
            </button>
          </div>
        </div>

        {/* Statistics Dashboard */}
        {showStats && (
          <div style={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '20px', padding: '30px', marginBottom: '30px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '20px', color: '#1F2937' }}>Weekly Progress</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '15px' }}>
              {getWeeklyProgress().map((day, index) => (
                <div key={day.date} style={{ textAlign: 'center', padding: '15px', background: '#F9FAFB', borderRadius: '12px' }}>
                  <div style={{ fontSize: '0.9rem', color: '#6B7280', marginBottom: '8px' }}>{day.day}</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: day.completed === day.total ? '#10B981' : '#6B7280' }}>
                    {day.completed}/{day.total}
                  </div>
                  <div style={{ height: '4px', background: '#E5E7EB', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', background: 'linear-gradient(90deg, #10B981, #059669)', width: `${(day.completed / day.total) * 100}%`, transition: 'width 0.3s' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Habits List */}
        <div style={{ display: 'grid', gap: '20px' }}>
          {habits.map(habit => (
            <div key={habit.id} style={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '20px', padding: '25px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', transition: 'transform 0.2s' }} onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: 1 }}>
                  <button
                    onClick={() => toggleHabit(habit.id)}
                    style={{ width: '50px', height: '50px', borderRadius: '50%', border: '3px solid', borderColor: habit.completedDates.includes(selectedDate) ? '#10B981' : '#E5E7EB', background: habit.completedDates.includes(selectedDate) ? 'linear-gradient(135deg, #10B981, #059669)' : 'white', cursor: 'pointer', transition: 'all 0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    {habit.completedDates.includes(selectedDate) && <span style={{ color: 'white', fontSize: '1.5rem' }}>✓</span>}
                  </button>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: '600', color: '#1F2937', margin: 0 }}>{habit.name}</h3>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '8px', flexWrap: 'wrap' }}>
                      <span style={{ padding: '4px 12px', background: categoryColors[habit.category], color: 'white', borderRadius: '20px', fontSize: '0.85rem' }}>
                        {habit.category}
                      </span>
                      <span style={{ padding: '4px 12px', background: '#F3F4F6', color: '#6B7280', borderRadius: '20px', fontSize: '0.85rem' }}>
                        {habit.frequency}
                      </span>
                      <span style={{ padding: '4px 12px', background: '#FEF3C7', color: '#92400E', borderRadius: '20px', fontSize: '0.85rem' }}>
                        🔥 {getStreak(habit)} day streak
                      </span>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3B82F6' }}>{getCompletionRate(habit)}%</div>
                    <div style={{ fontSize: '0.8rem', color: '#6B7280' }}>Completion</div>
                  </div>
                  <button
                    onClick={() => deleteHabit(habit.id)}
                    style={{ padding: '10px', background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: '10px', cursor: 'pointer', transition: 'background 0.2s' }}
                    onMouseOver={(e) => e.target.style.background = '#FCA5A5'}
                    onMouseOut={(e) => e.target.style.background = '#FEE2E2'}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {habits.length === 0 && (
          <div style={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '20px', padding: '60px', textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
            <div style={{ fontSize: '4rem', marginBottom: '20px' }}>🎯</div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#1F2937', marginBottom: '10px' }}>No habits yet!</h2>
            <p style={{ color: '#6B7280', fontSize: '1.1rem' }}>Start building better habits by adding your first one above.</p>
          </div>
        )}
      </div>
    </div>
  );
}