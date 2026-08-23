import { create } from 'zustand';
import { supabase } from '../utils/supabase';

const useNotesStore = create((set, get) => ({
  notes: [],
  loading: false,
  error: null,
  searchQuery: '',
  userId: null,

  setUserId: (id) => {
    set({
      userId: id,
    });
  },

  setSearchQuery: (query) => {
    set({
      searchQuery: query,
    });
  },

  // =========================
  // FETCH
  // =========================

  fetchNotes: async (userId) => {
    if (!userId) return;

    set({
      loading: true,
      error: null,
      userId,
    });

    try {
      const {
        data,
        error,
      } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', {
          ascending: false,
        });

      if (error) throw error;

      set({
        notes: data || [],
        loading: false,
      });
    } catch (err) {
      console.error(
        'fetchNotes error:',
        err
      );

      set({
        error: err.message,
        loading: false,
      });
    }
  },

  // =========================
  // ADD
  // =========================

  addNote: async (
    title,
    content,
    userId
  ) => {
    if (!title.trim()) {
      return {
        success: false,
        error:
          'Judul tidak boleh kosong.',
      };
    }

    if (!userId) {
      return {
        success: false,
        error:
          'User tidak ditemukan.',
      };
    }

    try {
      const {
        data,
        error,
      } = await supabase
        .from('notes')
        .insert([
          {
            title: title.trim(),
            content: content.trim(),
            user_id: userId,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      set((state) => ({
        notes: [
          data,
          ...state.notes,
        ],
      }));

      return {
        success: true,
        data,
      };
    } catch (err) {
      console.error(
        'addNote error:',
        err
      );

      return {
        success: false,
        error: err.message,
      };
    }
  },

  // =========================
  // UPDATE
  // =========================

  updateNote: async (
    id,
    title,
    content,
    userId
  ) => {
    if (!title.trim()) {
      return {
        success: false,
        error:
          'Judul tidak boleh kosong.',
      };
    }

    try {
      const {
        data,
        error,
      } = await supabase
        .from('notes')
        .update({
          title: title.trim(),
          content: content.trim(),
        })
        .eq('id', id)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;

      set((state) => ({
        notes: state.notes.map(
          (note) =>
            note.id === id
              ? data
              : note
        ),
      }));

      return {
        success: true,
        data,
      };
    } catch (err) {
      console.error(
        'updateNote error:',
        err
      );

      return {
        success: false,
        error: err.message,
      };
    }
  },

  // =========================
  // DELETE
  // =========================

    deleteNote: async (id, userId) => {
    try {
        const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

        if (error) {
        throw error;
        }

        set((state) => ({
        notes: state.notes.filter(
            (note) => note.id !== id
        ),
        }));

        return {
        success: true,
        };
    } catch (error) {
        console.error(
        'DELETE NOTE ERROR:',
        error
        );

        return {
        success: false,
        error:
            error.message ||
            'Gagal menghapus catatan.',
        };
    }
    },

  // =========================
  // STATISTICS
  // =========================

  getStats: () => {
    const {
      notes,
    } = get();

    const total = notes.length;

    const today = new Date();

    today.setHours(
      0,
      0,
      0,
      0
    );

    const todayNotes =
      notes.filter((note) => {
        const date = new Date(
          note.created_at
        );

        date.setHours(
          0,
          0,
          0,
          0
        );

        return (
          date.getTime() ===
          today.getTime()
        );
      }).length;

    const weekAgo =
      new Date();

    weekAgo.setDate(
      weekAgo.getDate() - 7
    );

    const weekNotes =
      notes.filter(
        (note) =>
          new Date(
            note.created_at
          ) >= weekAgo
      ).length;

    const monthAgo =
      new Date();

    monthAgo.setMonth(
      monthAgo.getMonth() - 1
    );

    const monthNotes =
      notes.filter(
        (note) =>
          new Date(
            note.created_at
          ) >= monthAgo
      ).length;

    return {
      total,
      today: todayNotes,
      week: weekNotes,
      month: monthNotes,
    };
  },

  // =========================
  // FILTER
  // =========================

  getFilteredNotes: () => {
    const {
      notes,
      searchQuery,
    } = get();

    if (!searchQuery.trim()) {
      return notes;
    }

    const query =
      searchQuery
        .toLowerCase()
        .trim();

    return notes.filter(
      (note) =>
        note.title
          ?.toLowerCase()
          .includes(query) ||
        note.content
          ?.toLowerCase()
          .includes(query)
    );
  },
}));

export default useNotesStore;