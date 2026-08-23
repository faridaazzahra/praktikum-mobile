import { create } from 'zustand';
import { supabase } from '../utils/supabase';

const useTodoStore = create((set, get) => ({
  todos: [],
  isLoading: false,

  // =========================
  // LOAD TODOS
  // =========================
  loadTodos: async (userId) => {
    if (!userId) return;

    set({ isLoading: true });

    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Load todos error:', error);
      set({ isLoading: false });
      return;
    }

    set({
      todos: data || [],
      isLoading: false,
    });
  },

  // =========================
  // ADD TODO
  // =========================
  addTodo: async (title, userId) => {
    if (!title?.trim() || !userId) {
      return { success: false };
    }

    const cleanTitle = title.trim();

    const { data, error } = await supabase
      .from('todos')
      .insert([
        {
          title: cleanTitle,
          user_id: userId,
          done: false,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Add todo error:', error);
      return {
        success: false,
        error,
      };
    }

    set((state) => ({
      todos: [data, ...state.todos],
    }));

    return {
      success: true,
      data,
    };
  },

  // =========================
  // EDIT TODO
  // =========================
  updateTodo: async (id, title) => {
    if (!title?.trim()) {
      return { success: false };
    }

    const cleanTitle = title.trim();

    const { data, error } = await supabase
      .from('todos')
      .update({
        title: cleanTitle,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Update todo error:', error);

      return {
        success: false,
        error,
      };
    }

    set((state) => ({
      todos: state.todos.map((todo) =>
        todo.id === id
          ? {
              ...todo,
              ...data,
            }
          : todo
      ),
    }));

    return {
      success: true,
      data,
    };
  },

  // =========================
  // TOGGLE TODO
  // =========================
  toggleTodo: async (id, done) => {
    const newDone = !done;

    const { error } = await supabase
      .from('todos')
      .update({
        done: newDone,
      })
      .eq('id', id);

    if (error) {
      console.error('Toggle error:', error);

      return {
        success: false,
        error,
      };
    }

    set((state) => ({
      todos: state.todos.map((todo) =>
        todo.id === id
          ? {
              ...todo,
              done: newDone,
            }
          : todo
      ),
    }));

    return {
      success: true,
    };
  },

  // =========================
  // DELETE TODO
  // =========================
  removeTodo: async (id) => {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Delete error:', error);

      return {
        success: false,
        error,
      };
    }

    set((state) => ({
      todos: state.todos.filter((todo) => todo.id !== id),
    }));

    return {
      success: true,
    };
  },

  // =========================
  // REMAINING
  // =========================
  getRemaining: () => {
    return get().todos.filter((todo) => !todo.done).length;
  },
}));

export default useTodoStore;