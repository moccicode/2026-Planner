
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from './supabaseClient';
import { Todo, Priority, AISuggestion, CategoryType } from './types';
import TodoItem from './components/TodoItem';
import StatsBoard from './components/StatsBoard';
import Calendar2026 from './components/Calendar2026';
import { analyzeTask, suggestTasksForGoal } from './geminiService';

const CATEGORIES: {label: string, icon: string, value: CategoryType}[] = [
  { label: 'Work', icon: 'fa-briefcase', value: 'Work' },
  { label: 'Personal', icon: 'fa-user', value: 'Personal' },
  { label: 'Study', icon: 'fa-book', value: 'Study' },
  { label: 'Shopping', icon: 'fa-cart-shopping', value: 'Shopping' },
  { label: 'Travel', icon: 'fa-plane', value: 'Travel' },
  { label: 'Idea', icon: 'fa-lightbulb', value: 'Idea' },
  { label: 'Home', icon: 'fa-house', value: 'Home' },
];

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<CategoryType>('Personal');
  const [loading, setLoading] = useState(true);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = useState<{todo: Todo, analysis: AISuggestion} | null>(null);
  const [goalInput, setGoalInput] = useState('');
  const [activeTab, setActiveTab] = useState<'list' | 'calendar'>('list');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const fetchTodos = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTodos(data || []);
    } catch (err) {
      console.error('Error fetching todos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const { data, error } = await supabase
        .from('todos')
        .insert([{ 
          title: newTitle, 
          category: newCategory, 
          priority: Priority.MEDIUM, 
          is_completed: false,
          due_date: selectedDate 
        }])
        .select();

      if (error) throw error;
      if (data) setTodos([data[0], ...todos]);
      setNewTitle('');
    } catch (err) {
      console.error('Error adding todo:', err);
    }
  };

  const toggleTodo = async (id: string, is_completed: boolean) => {
    try {
      const { error } = await supabase
        .from('todos')
        .update({ is_completed })
        .eq('id', id);

      if (error) throw error;
      setTodos(todos.map(t => t.id === id ? { ...t, is_completed } : t));
    } catch (err) {
      console.error('Error updating todo:', err);
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setTodos(todos.filter(t => t.id !== id));
    } catch (err) {
      console.error('Error deleting todo:', err);
    }
  };

  const handleAiAnalyze = async (todo: Todo) => {
    setIsAiLoading(true);
    try {
      const result = await analyzeTask(todo.title);
      setSelectedAnalysis({ todo, analysis: result });
    } catch (err) {
      console.error('AI Analysis failed:', err);
      alert('Could not get AI breakdown. Please try again.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const generateGoalTasks = async () => {
    if (!goalInput.trim()) return;
    setIsAiLoading(true);
    try {
      const suggestions = await suggestTasksForGoal(goalInput);
      const formattedSuggestions = suggestions.map((s: any) => ({
        ...s,
        due_date: selectedDate
      }));
      const { data, error } = await supabase
        .from('todos')
        .insert(formattedSuggestions)
        .select();
      
      if (error) throw error;
      if (data) setTodos([...data, ...todos]);
      setGoalInput('');
    } catch (err) {
      console.error('Goal generation failed:', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Filter todos by selected date if in calendar mode
  const filteredTodos = activeTab === 'calendar' 
    ? todos.filter(t => t.due_date === selectedDate)
    : todos;

  return (
    <div className="min-h-screen bg-[#fff9fa] pb-20">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-rose-100 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-rose-400 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-rose-200">
              <i className="fas fa-heart text-white"></i>
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-800 tracking-tight">
                Lovely <span className="text-rose-500">Planner</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">2026 Edition</p>
            </div>
          </div>

          <div className="flex bg-rose-50 p-1 rounded-2xl border border-rose-100">
            <button 
              onClick={() => setActiveTab('list')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'list' ? 'bg-white text-rose-500 shadow-sm' : 'text-slate-400 hover:text-rose-400'}`}
            >
              <i className="fas fa-list-check mr-2"></i>List
            </button>
            <button 
              onClick={() => setActiveTab('calendar')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'calendar' ? 'bg-white text-rose-500 shadow-sm' : 'text-slate-400 hover:text-rose-400'}`}
            >
              <i className="fas fa-calendar-heart mr-2"></i>Calendar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Calendar & Stats */}
        <div className="lg:col-span-4 space-y-6">
          <Calendar2026 
            onDateSelect={setSelectedDate} 
            selectedDate={selectedDate} 
          />
          
          <StatsBoard todos={todos} />

          <div className="bg-gradient-to-br from-rose-400 to-pink-500 p-6 rounded-3xl shadow-xl shadow-rose-200 text-white relative overflow-hidden">
            <div className="absolute -right-4 -top-4 opacity-10 rotate-12">
              <i className="fas fa-wand-magic-sparkles text-8xl"></i>
            </div>
            <h3 className="text-lg font-black mb-1 flex items-center gap-2">
              Lovely Assistant
            </h3>
            <p className="text-rose-100 text-xs mb-4 font-medium italic">"Tell me your dream, I'll make the plan."</p>
            <div className="space-y-3">
              <input 
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                placeholder="e.g. Host a perfect garden party"
                className="w-full bg-white/20 border border-white/30 rounded-xl px-4 py-3 text-white placeholder:text-rose-100 focus:outline-none focus:ring-2 focus:ring-white/50 text-sm"
              />
              <button 
                onClick={generateGoalTasks}
                disabled={isAiLoading}
                className="w-full bg-white text-rose-500 font-black py-3 rounded-xl hover:bg-rose-50 transition-all disabled:opacity-50 shadow-lg shadow-rose-700/20 active:scale-95"
              >
                {isAiLoading ? <i className="fas fa-magic fa-spin"></i> : 'Plan for Me! ✨'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Todo List */}
        <div className="lg:col-span-8 space-y-6">
          {/* Quick Add Form */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-rose-50">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-slate-800 font-black text-sm uppercase tracking-widest flex items-center gap-2">
                <i className="fas fa-feather-pointed text-rose-400"></i>
                New Task {activeTab === 'calendar' && <span className="text-rose-300 ml-1">for {selectedDate}</span>}
              </h2>
            </div>
            <form onSubmit={addTodo} className="space-y-4">
              <div className="flex gap-3">
                <input 
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Capture a new moment or task..."
                  className="flex-1 px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-rose-300 transition-all text-slate-700"
                />
                <button 
                  type="submit"
                  className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black hover:bg-slate-800 transition-all shadow-lg active:scale-95"
                >
                  Add
                </button>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setNewCategory(cat.value)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all
                      ${newCategory === cat.value 
                        ? 'bg-rose-100 border-rose-200 text-rose-600 scale-105' 
                        : 'bg-white border-slate-100 text-slate-400 hover:border-rose-100 hover:text-rose-400'}`}
                  >
                    <i className={`fas ${cat.icon}`}></i>
                    {cat.label}
                  </button>
                ))}
              </div>
            </form>
          </div>

          {/* List Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                {activeTab === 'calendar' ? `Focus: ${selectedDate}` : 'Your Journey'}
              </h2>
              <div className="text-[10px] font-bold text-rose-300">
                {filteredTodos.length} Tasks
              </div>
            </div>

            {loading ? (
              <div className="text-center py-20">
                <i className="fas fa-heart fa-beat text-rose-200 text-4xl mb-4"></i>
                <p className="text-slate-400 text-sm font-medium">Preparing your dreams...</p>
              </div>
            ) : filteredTodos.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-rose-200">
                <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-mug-hot text-rose-200 text-xl"></i>
                </div>
                <p className="text-slate-400 font-bold text-sm">Quiet moments are nice too.</p>
                <p className="text-slate-300 text-[10px] mt-1 uppercase tracking-widest">No tasks for this view</p>
              </div>
            ) : (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {filteredTodos.map(todo => (
                  <TodoItem 
                    key={todo.id} 
                    todo={todo} 
                    onToggle={toggleTodo} 
                    onDelete={deleteTodo}
                    onAnalyze={handleAiAnalyze}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* AI Analysis Modal */}
      {selectedAnalysis && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
          <div className="bg-white rounded-[2rem] max-w-lg w-full shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="bg-gradient-to-r from-rose-400 to-pink-500 p-8 text-white relative">
              <div className="absolute top-0 right-0 p-8 opacity-20">
                <i className="fas fa-sparkles text-6xl"></i>
              </div>
              <span className="text-rose-100 text-[10px] font-black uppercase tracking-[0.25em]">LOVELY BREAKDOWN</span>
              <h2 className="text-2xl font-black mt-2 truncate">{selectedAnalysis.todo.title}</h2>
              <button 
                onClick={() => setSelectedAnalysis(null)} 
                className="absolute top-6 right-6 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/40 transition-all"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <div className="p-8 space-y-8">
              <div>
                <h4 className="text-slate-800 font-black text-xs uppercase tracking-widest mb-4 flex items-center gap-2">
                  <i className="fas fa-stars text-rose-400"></i> Action Steps
                </h4>
                <ul className="space-y-3">
                  {selectedAnalysis.analysis.subtasks.map((step, i) => (
                    <li key={i} className="flex items-center gap-4 text-slate-600 text-sm bg-rose-50/30 p-4 rounded-2xl border border-rose-50/50 hover:bg-rose-50 transition-colors">
                      <span className="w-6 h-6 bg-white border border-rose-100 rounded-full flex items-center justify-center text-[10px] font-black text-rose-500 shrink-0">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="bg-amber-50/30 p-4 rounded-2xl border border-amber-100">
                  <h4 className="text-amber-800 font-black text-[10px] uppercase tracking-widest mb-1">
                    <i className="far fa-clock mr-1"></i> Time
                  </h4>
                  <p className="text-amber-700 text-sm font-bold">{selectedAnalysis.analysis.estimated_time}</p>
                </div>
                <div className="bg-emerald-50/30 p-4 rounded-2xl border border-emerald-100">
                  <h4 className="text-emerald-800 font-black text-[10px] uppercase tracking-widest mb-1">
                    <i className="far fa-lightbulb mr-1"></i> Tip
                  </h4>
                  <p className="text-emerald-700 text-xs leading-relaxed">{selectedAnalysis.analysis.tips[0]}</p>
                </div>
              </div>

              <button 
                onClick={() => setSelectedAnalysis(null)}
                className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-95"
              >
                Let's start this journey!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global AI Loading Overlay */}
      {isAiLoading && (
        <div className="fixed bottom-10 right-10 z-50 bg-white px-6 py-4 rounded-[1.5rem] shadow-2xl border border-rose-100 flex items-center gap-4 animate-bounce">
          <div className="w-12 h-12 bg-rose-400 rounded-2xl flex items-center justify-center shadow-lg shadow-rose-200">
            <i className="fas fa-wand-magic-sparkles text-white animate-spin"></i>
          </div>
          <div>
            <p className="text-sm font-black text-slate-800">Thinking...</p>
            <p className="text-[10px] text-rose-400 font-bold uppercase tracking-wider">Creating magic ✨</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
