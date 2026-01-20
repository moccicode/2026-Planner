
import React from 'react';
import { Todo, Priority } from '../types';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onAnalyze: (todo: Todo) => void;
}

const TodoItem: React.FC<TodoItemProps> = ({ todo, onToggle, onDelete, onAnalyze }) => {
  const priorityColors = {
    [Priority.LOW]: 'bg-sky-50 text-sky-500 border-sky-100',
    [Priority.MEDIUM]: 'bg-rose-50 text-rose-500 border-rose-100',
    [Priority.HIGH]: 'bg-pink-50 text-pink-500 border-pink-100',
  };

  const categoryIcons: Record<string, string> = {
    'Work': 'fa-briefcase',
    'Personal': 'fa-user',
    'Study': 'fa-book',
    'Shopping': 'fa-cart-shopping',
    'Travel': 'fa-plane',
    'Idea': 'fa-lightbulb',
    'Home': 'fa-house',
  };

  return (
    <div className={`flex items-center justify-between p-5 mb-4 bg-white border rounded-[1.5rem] shadow-sm hover:shadow-md transition-all group relative overflow-hidden ${todo.is_completed ? 'border-slate-100' : 'border-rose-50'}`}>
      {todo.is_completed && (
        <div className="absolute top-0 right-0 p-1">
          <i className="fas fa-heart text-rose-100 text-3xl rotate-12"></i>
        </div>
      )}
      
      <div className="flex items-center gap-5 flex-1 z-10">
        <button 
          onClick={() => onToggle(todo.id, !todo.is_completed)}
          className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all ${
            todo.is_completed 
              ? 'bg-rose-400 border-rose-400 shadow-md shadow-rose-100 rotate-12' 
              : 'border-slate-200 hover:border-rose-300 hover:bg-rose-50'
          }`}
        >
          {todo.is_completed && <i className="fas fa-check text-white text-sm"></i>}
        </button>
        
        <div className="flex flex-col">
          <span className={`font-bold text-lg tracking-tight ${todo.is_completed ? 'line-through text-slate-300' : 'text-slate-700'}`}>
            {todo.title}
          </span>
          <div className="flex items-center gap-3 mt-1">
            <span className={`text-[9px] px-2 py-0.5 rounded-lg border font-black uppercase tracking-[0.1em] ${priorityColors[todo.priority]}`}>
              {todo.priority}
            </span>
            <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1.5 uppercase tracking-wider">
              <i className={`fas ${categoryIcons[todo.category] || 'fa-tag'} text-rose-200`}></i>
              {todo.category}
            </span>
            {todo.due_date && (
              <span className="text-[10px] text-slate-300 font-bold flex items-center gap-1.5">
                <i className="far fa-calendar-heart"></i>
                {todo.due_date}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0 z-10">
        <button 
          onClick={() => onAnalyze(todo)}
          className="w-10 h-10 flex items-center justify-center text-rose-400 hover:bg-rose-50 rounded-xl transition-all"
          title="Lovely Insights"
        >
          <i className="fas fa-sparkles"></i>
        </button>
        <button 
          onClick={() => onDelete(todo.id)}
          className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
          title="Remove"
        >
          <i className="far fa-trash-can"></i>
        </button>
      </div>
    </div>
  );
};

export default TodoItem;
