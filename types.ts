
export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export type CategoryType = 'Work' | 'Personal' | 'Study' | 'Shopping' | 'Travel' | 'Idea' | 'Home';

export interface Todo {
  id: string;
  title: string;
  description?: string;
  is_completed: boolean;
  priority: Priority;
  created_at: string;
  category: CategoryType;
  due_date?: string; // Format: YYYY-MM-DD
}

export interface AISuggestion {
  subtasks: string[];
  estimated_time: string;
  tips: string[];
}
