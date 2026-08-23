import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import useTodoStore from '../stores/useTodoStore';
import useThemeStore from '../stores/useThemeStore';
import { supabase } from '../utils/supabase';
import TodoItem from '../components/TodoItem';

export default function TodoScreen() {
  const {
    todos,
    loadTodos,
    addTodo,
    toggleTodo,
    updateTodo,
    removeTodo,
    isLoading,
  } = useTodoStore();

  const { isDark, toggleTheme } = useThemeStore();

  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [user, setUser] = useState(null);
  const [editingTodo, setEditingTodo] = useState(null);

  const [modal, setModal] = useState({
    visible: false,
    type: 'success',
    title: '',
    message: '',
    todoId: null,
  });

  const headerAnim = useRef(
    new Animated.Value(-30)
  ).current;

  const cardAnim = useRef(
    new Animated.Value(0)
  ).current;

  const statsAnim = useRef(
    new Animated.Value(0)
  ).current;

  const addAnim = useRef(
    new Animated.Value(20)
  ).current;

  // ==========================================
  // LOAD USER + ANIMATION
  // ==========================================

  useEffect(() => {
    const getCurrentUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setUser(user);
        loadTodos(user.id);
      }
    };

    getCurrentUser();

    Animated.stagger(100, [
      Animated.spring(headerAnim, {
        toValue: 0,
        friction: 7,
        tension: 45,
        useNativeDriver: true,
      }),

      Animated.spring(cardAnim, {
        toValue: 1,
        friction: 7,
        tension: 45,
        useNativeDriver: true,
      }),

      Animated.spring(statsAnim, {
        toValue: 1,
        friction: 7,
        tension: 45,
        useNativeDriver: true,
      }),

      Animated.spring(addAnim, {
        toValue: 0,
        friction: 7,
        tension: 45,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // ==========================================
  // COLORS
  // ==========================================

  const bg = isDark ? '#0B0D11' : '#F5F7FB';

  const card = isDark
    ? '#171A21'
    : '#FFFFFF';

  const card2 = isDark
    ? '#1D212A'
    : '#FFFFFF';

  const text = isDark
    ? '#FFFFFF'
    : '#171A21';

  const secondary = isDark
    ? '#9CA3AF'
    : '#6B7280';

  const border = isDark
    ? '#292D36'
    : '#E9ECF2';

  const inputBg = isDark
    ? '#171A21'
    : '#FFFFFF';

  // ==========================================
  // STATISTICS
  // ==========================================

  const total = todos.length;

  const completed = todos.filter(
    (todo) => todo.done
  ).length;

  const remaining = todos.filter(
    (todo) => !todo.done
  ).length;

  const progress =
    total === 0
      ? 0
      : Math.round(
          (completed / total) * 100
        );

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredTodos = useMemo(() => {
    const keyword = search
      .trim()
      .toLowerCase();

    if (!keyword) {
      return todos;
    }

    return todos.filter((todo) =>
      todo.title
        .toLowerCase()
        .includes(keyword)
    );
  }, [todos, search]);

  // ==========================================
  // CUSTOM ALERT
  // ==========================================

  const showModal = (
    type,
    title,
    message,
    todoId = null
  ) => {
    setModal({
      visible: true,
      type,
      title,
      message,
      todoId,
    });
  };

  const closeModal = () => {
    setModal((prev) => ({
      ...prev,
      visible: false,
    }));
  };

  // ==========================================
  // ADD TODO
  // ==========================================

  const handleAdd = async () => {
    if (!input.trim()) {
      showModal(
        'warning',
        'Todo masih kosong',
        'Tulis tugas terlebih dahulu sebelum menambahkannya.'
      );

      return;
    }

    if (!user) {
      showModal(
        'error',
        'Belum login',
        'Silakan login terlebih dahulu.'
      );

      return;
    }

    const result = await addTodo(
      input.trim(),
      user.id
    );

    if (result?.success) {
      setInput('');

      showModal(
        'success',
        'Berhasil ditambahkan 🎉',
        'Tugas baru berhasil masuk ke daftar kamu.'
      );
    } else {
      showModal(
        'error',
        'Gagal menambahkan',
        'Tugas tidak berhasil disimpan. Silakan coba lagi.'
      );
    }
  };

  // ==========================================
  // EDIT TODO
  // ==========================================

  const handleEdit = (todo) => {
    setEditingTodo(todo);
    setInput(todo.title);
  };

  const handleUpdate = async () => {
    if (!editingTodo) {
      return;
    }

    if (!input.trim()) {
      showModal(
        'warning',
        'Judul kosong',
        'Masukkan judul tugas terlebih dahulu.'
      );

      return;
    }

    const result = await updateTodo(
      editingTodo.id,
      input.trim()
    );

    if (result?.success) {
      setEditingTodo(null);
      setInput('');

      showModal(
        'success',
        'Berhasil diperbarui ✨',
        'Perubahan tugas kamu sudah berhasil disimpan.'
      );
    } else {
      showModal(
        'error',
        'Gagal mengedit',
        'Perubahan tidak berhasil disimpan.'
      );
    }
  };

  // ==========================================
  // CANCEL EDIT
  // ==========================================

  const cancelEdit = () => {
    setEditingTodo(null);
    setInput('');
  };

  // ==========================================
  // DELETE
  // ==========================================

  const handleDelete = (todo) => {
    showModal(
      'delete',
      'Hapus tugas?',
      `Kamu yakin ingin menghapus "${todo.title}"?`,
      todo.id
    );
  };

  const confirmDelete = async () => {
    if (!modal.todoId) {
      return;
    }

    const result = await removeTodo(
      modal.todoId
    );

    closeModal();

    if (result?.success) {
      setTimeout(() => {
        showModal(
          'success',
          'Tugas dihapus 🗑️',
          'Tugas berhasil dihapus dari daftar kamu.'
        );
      }, 250);
    } else {
      setTimeout(() => {
        showModal(
          'error',
          'Gagal menghapus',
          'Tugas tidak berhasil dihapus.'
        );
      }, 250);
    }
  };

  // ==========================================
  // TOGGLE
  // ==========================================

  const handleToggle = async (
    id,
    done
  ) => {
    const result = await toggleTodo(
      id,
      done
    );

    if (!result?.success) {
      showModal(
        'error',
        'Gagal memperbarui',
        'Status tugas tidak berhasil diubah.'
      );
    }
  };

  // ==========================================
  // GREETING
  // ==========================================

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 11) {
      return 'Selamat pagi ☀️';
    }

    if (hour < 15) {
      return 'Selamat siang 🌤️';
    }

    if (hour < 18) {
      return 'Selamat sore 🌅';
    }

    return 'Selamat malam 🌙';
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: bg,
        },
      ]}
    >
      {/* ======================================
          HEADER
      ====================================== */}

      <Animated.View
        style={[
          styles.header,
          {
            transform: [
              {
                translateY: headerAnim,
              },
            ],
          },
        ]}
      >
        <View style={styles.headerText}>
          <Text
            style={[
              styles.greeting,
              {
                color: secondary,
              },
            ]}
          >
            {getGreeting()}
          </Text>

          <Text
            style={[
              styles.title,
              {
                color: text,
              },
            ]}
          >
            Produktif hari ini.
          </Text>

          <Text
            style={[
              styles.subtitle,
              {
                color: secondary,
              },
            ]}
          >
            Kelola tugasmu dengan lebih mudah.
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.themeButton,
            {
              backgroundColor: card,
              borderColor: border,
            },
          ]}
          onPress={toggleTheme}
        >
          <Ionicons
            name={
              isDark
                ? 'sunny-outline'
                : 'moon-outline'
            }
            size={22}
            color={text}
          />
        </TouchableOpacity>
      </Animated.View>

      {/* ======================================
          WELCOME CARD
      ====================================== */}

      <Animated.View
        style={[
          styles.welcomeCard,
          {
            transform: [
              {
                scale: cardAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.95, 1],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.welcomeIcon}>
          <Ionicons
            name="rocket-outline"
            size={27}
            color="#FFFFFF"
          />
        </View>

        <View style={styles.welcomeContent}>
          <Text style={styles.welcomeTitle}>
            Tetap semangat! 🚀
          </Text>

          <Text style={styles.welcomeText}>
            {remaining === 0
              ? 'Semua tugas sudah selesai. Mantap! 🎉'
              : `Kamu masih punya ${remaining} tugas untuk diselesaikan.`}
          </Text>
        </View>

        <View style={styles.progressCircle}>
          <Text style={styles.progressNumber}>
            {progress}%
          </Text>
        </View>
      </Animated.View>

      {/* ======================================
          STATISTICS
      ====================================== */}

      <Animated.View
        style={[
          styles.statsContainer,
          {
            opacity: statsAnim,
            transform: [
              {
                translateY:
                  statsAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [15, 0],
                  }),
              },
            ],
          },
        ]}
      >
        {/* TOTAL */}

        <View
          style={[
            styles.statCard,
            {
              backgroundColor: card2,
              borderColor: border,
            },
          ]}
        >
          <View
            style={[
              styles.statIcon,
              {
                backgroundColor: '#EAF2FF',
              },
            ]}
          >
            <Ionicons
              name="list-outline"
              size={20}
              color="#007AFF"
            />
          </View>

          <Text
            style={[
              styles.statNumber,
              {
                color: text,
              },
            ]}
          >
            {total}
          </Text>

          <Text
            style={[
              styles.statLabel,
              {
                color: secondary,
              },
            ]}
          >
            Total
          </Text>
        </View>

        {/* SELESAI */}

        <View
          style={[
            styles.statCard,
            {
              backgroundColor: card2,
              borderColor: border,
            },
          ]}
        >
          <View
            style={[
              styles.statIcon,
              {
                backgroundColor: '#EAFBEF',
              },
            ]}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={20}
              color="#34C759"
            />
          </View>

          <Text
            style={[
              styles.statNumber,
              {
                color: text,
              },
            ]}
          >
            {completed}
          </Text>

          <Text
            style={[
              styles.statLabel,
              {
                color: secondary,
              },
            ]}
          >
            Selesai
          </Text>
        </View>

        {/* TERSISA */}

        <View
          style={[
            styles.statCard,
            {
              backgroundColor: card2,
              borderColor: border,
            },
          ]}
        >
          <View
            style={[
              styles.statIcon,
              {
                backgroundColor: '#FFF5DD',
              },
            ]}
          >
            <Ionicons
              name="time-outline"
              size={20}
              color="#FF9F0A"
            />
          </View>

          <Text
            style={[
              styles.statNumber,
              {
                color: text,
              },
            ]}
          >
            {remaining}
          </Text>

          <Text
            style={[
              styles.statLabel,
              {
                color: secondary,
              },
            ]}
          >
            Tersisa
          </Text>
        </View>
      </Animated.View>

      {/* ======================================
          TOP UP ADD TODO
      ====================================== */}

      <Animated.View
        style={[
          styles.addTodoCard,
          {
            backgroundColor: inputBg,
            borderColor: editingTodo
              ? '#007AFF'
              : border,
            transform: [
              {
                translateY: addAnim,
              },
            ],
          },
        ]}
      >
        {/* TOP AREA */}

        <View style={styles.addTodoTop}>
          <View
            style={[
              styles.addTodoIcon,
              {
                backgroundColor: editingTodo
                  ? '#E8F1FF'
                  : isDark
                  ? '#222B3A'
                  : '#EEF5FF',
              },
            ]}
          >
            <Ionicons
              name={
                editingTodo
                  ? 'create-outline'
                  : 'add-outline'
              }
              size={25}
              color="#007AFF"
            />
          </View>

          <View style={styles.addTodoInfo}>
            <Text
              style={[
                styles.addTodoLabel,
                {
                  color: text,
                },
              ]}
            >
              {editingTodo
                ? 'Edit tugas'
                : 'Tambah tugas baru'}
            </Text>

            <Text
              style={[
                styles.addTodoHint,
                {
                  color: secondary,
                },
              ]}
            >
              {editingTodo
                ? 'Perbarui tugas kamu'
                : 'Apa yang ingin kamu selesaikan?'}
            </Text>
          </View>

          {!editingTodo && (
            <View style={styles.addLabel}>
              <Ionicons
                name="flash-outline"
                size={13}
                color="#007AFF"
              />

              <Text style={styles.addLabelText}>
                QUICK ADD
              </Text>
            </View>
          )}
        </View>

        {/* INPUT AREA */}

        <View
          style={[
            styles.addTodoInputWrapper,
            {
              backgroundColor: isDark
                ? '#11151C'
                : '#F7F9FC',
              borderColor: editingTodo
                ? '#007AFF'
                : border,
            },
          ]}
        >
          <TextInput
            style={[
              styles.addTodoInput,
              {
                color: text,
              },
            ]}
            placeholder={
              editingTodo
                ? 'Edit tugas kamu...'
                : 'Contoh: Kerjakan tugas kuliah...'
            }
            placeholderTextColor={secondary}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={
              editingTodo
                ? handleUpdate
                : handleAdd
            }
            returnKeyType="done"
            autoCorrect={false}
            autoCapitalize="sentences"
          />

          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.addTodoButton,
              editingTodo &&
                styles.editTodoButton,
            ]}
            onPress={
              editingTodo
                ? handleUpdate
                : handleAdd
            }
          >
            <Ionicons
              name={
                editingTodo
                  ? 'checkmark'
                  : 'arrow-up'
              }
              size={23}
              color="#FFFFFF"
            />
          </TouchableOpacity>
        </View>

        {/* CANCEL EDIT */}

        {editingTodo && (
          <TouchableOpacity
            style={styles.cancelEdit}
            onPress={cancelEdit}
          >
            <Ionicons
              name="close-circle-outline"
              size={15}
              color="#FF3B30"
            />

            <Text style={styles.cancelEditText}>
              Batal edit
            </Text>
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* ======================================
          SEARCH
      ====================================== */}

      <View
        style={[
          styles.searchContainer,
          {
            backgroundColor: inputBg,
            borderColor: border,
          },
        ]}
      >
        <View style={styles.searchIcon}>
          <Ionicons
            name="search-outline"
            size={19}
            color={secondary}
          />
        </View>

        <TextInput
          style={[
            styles.searchInput,
            {
              color: text,
            },
          ]}
          placeholder="Cari tugas..."
          placeholderTextColor={secondary}
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
        />

        {search.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearch('')}
          >
            <Ionicons
              name="close-circle"
              size={19}
              color={secondary}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* ======================================
          SECTION HEADER
      ====================================== */}

      <View style={styles.sectionHeader}>
        <View>
          <Text
            style={[
              styles.sectionTitle,
              {
                color: text,
              },
            ]}
          >
            Tugas kamu
          </Text>

          <Text
            style={[
              styles.sectionSubtitle,
              {
                color: secondary,
              },
            ]}
          >
            {filteredTodos.length} tugas ditemukan
          </Text>
        </View>

        {completed > 0 && (
          <View style={styles.completedBadge}>
            <Ionicons
              name="sparkles"
              size={13}
              color="#34C759"
            />

            <Text style={styles.completedBadgeText}>
              {completed} selesai
            </Text>
          </View>
        )}
      </View>

      {/* ======================================
          TODO LIST
      ====================================== */}

      {isLoading ? (
        <View style={styles.loading}>
          <View style={styles.loadingIcon}>
            <Ionicons
              name="sync-outline"
              size={28}
              color="#007AFF"
            />
          </View>

          <Text
            style={[
              styles.loadingTitle,
              {
                color: text,
              },
            ]}
          >
            Memuat tugas...
          </Text>

          <Text
            style={[
              styles.loadingText,
              {
                color: secondary,
              },
            ]}
          >
            Tunggu sebentar ya
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredTodos}
          keyExtractor={(item) =>
            item.id.toString()
          }
          renderItem={({ item, index }) => (
            <TodoItem
              item={item}
              index={index}
              onToggle={handleToggle}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isDark={isDark}
            />
          )}
          contentContainerStyle={{
            paddingBottom: 35,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name={
                    search
                      ? 'search-outline'
                      : 'checkmark-done-outline'
                  }
                  size={42}
                  color="#007AFF"
                />
              </View>

              <Text
                style={[
                  styles.emptyTitle,
                  {
                    color: text,
                  },
                ]}
              >
                {search
                  ? 'Tugas tidak ditemukan'
                  : 'Belum ada tugas'}
              </Text>

              <Text
                style={[
                  styles.emptyText,
                  {
                    color: secondary,
                  },
                ]}
              >
                {search
                  ? 'Coba gunakan kata kunci lain.'
                  : 'Tambahkan tugas pertama kamu dan mulai produktif.'}
              </Text>
            </View>
          }
        />
      )}

      {/* ======================================
          CUSTOM ALERT MODAL
      ====================================== */}

      <Modal
        visible={modal.visible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={
            Platform.OS === 'ios'
              ? 'padding'
              : undefined
          }
        >
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: card,
              },
            ]}
          >
            {/* ICON */}

            <View
              style={[
                styles.modalIcon,
                modal.type === 'success' &&
                  styles.modalSuccess,
                modal.type === 'warning' &&
                  styles.modalWarning,
                modal.type === 'error' &&
                  styles.modalError,
                modal.type === 'delete' &&
                  styles.modalDelete,
              ]}
            >
              <Ionicons
                name={
                  modal.type === 'success'
                    ? 'checkmark'
                    : modal.type === 'warning'
                    ? 'alert-outline'
                    : modal.type === 'error'
                    ? 'close'
                    : 'trash-outline'
                }
                size={30}
                color="#FFFFFF"
              />
            </View>

            {/* TITLE */}

            <Text
              style={[
                styles.modalTitle,
                {
                  color: text,
                },
              ]}
            >
              {modal.title}
            </Text>

            {/* MESSAGE */}

            <Text
              style={[
                styles.modalMessage,
                {
                  color: secondary,
                },
              ]}
            >
              {modal.message}
            </Text>

            {/* DELETE */}

            {modal.type === 'delete' ? (
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[
                    styles.modalCancel,
                    {
                      borderColor: border,
                    },
                  ]}
                  onPress={closeModal}
                >
                  <Text
                    style={[
                      styles.modalCancelText,
                      {
                        color: text,
                      },
                    ]}
                  >
                    Batal
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalDeleteButton}
                  onPress={confirmDelete}
                >
                  <Text
                    style={styles.modalDeleteText}
                  >
                    Hapus
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.modalOk}
                onPress={closeModal}
              >
                <Text style={styles.modalOkText}>
                  Mengerti
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

// ======================================================
// STYLES
// ======================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 18,
  },

  // ==========================================
  // HEADER
  // ==========================================

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
  },

  headerText: {
    flex: 1,
  },

  greeting: {
    fontSize: 13,
    fontWeight: '600',
  },

  title: {
    fontSize: 27,
    fontWeight: '900',
    marginTop: 3,
    letterSpacing: -0.6,
  },

  subtitle: {
    fontSize: 12,
    marginTop: 3,
  },

  themeButton: {
    width: 45,
    height: 45,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,

    elevation: 3,
  },

  // ==========================================
  // WELCOME
  // ==========================================

  welcomeCard: {
    backgroundColor: '#007AFF',
    borderRadius: 24,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 13,

    shadowColor: '#007AFF',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.2,
    shadowRadius: 14,

    elevation: 5,
  },

  welcomeIcon: {
    width: 49,
    height: 49,
    borderRadius: 17,
    backgroundColor:
      'rgba(255,255,255,0.20)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  welcomeContent: {
    flex: 1,
  },

  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },

  welcomeText: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 11,
    marginTop: 4,
    lineHeight: 16,
    paddingRight: 5,
  },

  progressCircle: {
    width: 51,
    height: 51,
    borderRadius: 26,
    backgroundColor:
      'rgba(255,255,255,0.18)',
    borderWidth: 2,
    borderColor:
      'rgba(255,255,255,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  progressNumber: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },

  // ==========================================
  // STATISTICS
  // ==========================================

  statsContainer: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 14,
  },

  statCard: {
    flex: 1,
    minHeight: 90,
    borderRadius: 19,
    borderWidth: 1,
    padding: 11,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.04,
    shadowRadius: 7,

    elevation: 2,
  },

  statIcon: {
    width: 31,
    height: 31,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  statNumber: {
    fontSize: 19,
    fontWeight: '900',
    marginTop: 5,
  },

  statLabel: {
    fontSize: 10,
    marginTop: 1,
    fontWeight: '600',
  },

  // ==========================================
  // TOP UP ADD TODO
  // ==========================================

  addTodoCard: {
    borderRadius: 24,
    padding: 13,
    borderWidth: 1,
    marginBottom: 12,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 7,
    },
    shadowOpacity: 0.07,
    shadowRadius: 15,

    elevation: 4,
  },

  addTodoTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
  },

  addTodoIcon: {
    width: 47,
    height: 47,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },

  addTodoInfo: {
    marginLeft: 11,
    flex: 1,
  },

  addTodoLabel: {
    fontSize: 14,
    fontWeight: '900',
  },

  addTodoHint: {
    fontSize: 11,
    marginTop: 3,
  },

  addLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EAF2FF',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 20,
  },

  addLabelText: {
    fontSize: 8,
    fontWeight: '900',
    color: '#007AFF',
    letterSpacing: 0.4,
  },

  addTodoInputWrapper: {
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 6,
  },

  addTodoInput: {
    flex: 1,
    height: 50,
    fontSize: 13,
    fontWeight: '500',
    paddingVertical: 0,
  },

  addTodoButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',

    shadowColor: '#007AFF',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 7,

    elevation: 4,
  },

  editTodoButton: {
    backgroundColor: '#34C759',

    shadowColor: '#34C759',
  },

  cancelEdit: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginTop: 7,
    marginRight: 3,
    gap: 4,
  },

  cancelEditText: {
    color: '#FF3B30',
    fontSize: 10,
    fontWeight: '800',
  },

  // ==========================================
  // SEARCH
  // ==========================================

  searchContainer: {
    height: 48,
    borderRadius: 16,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },

  searchIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F1F3F7',
    justifyContent: 'center',
    alignItems: 'center',
  },

  searchInput: {
    flex: 1,
    height: 45,
    marginLeft: 8,
    fontSize: 13,
    paddingVertical: 0,
  },

  // ==========================================
  // SECTION
  // ==========================================

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 19,
    marginBottom: 10,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '900',
  },

  sectionSubtitle: {
    fontSize: 10,
    marginTop: 2,
  },

  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EAFBEF',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
  },

  completedBadgeText: {
    color: '#22A447',
    fontSize: 10,
    fontWeight: '800',
  },

  // ==========================================
  // LOADING
  // ==========================================

  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingIcon: {
    width: 60,
    height: 60,
    borderRadius: 22,
    backgroundColor: '#EAF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  loadingTitle: {
    fontSize: 15,
    fontWeight: '800',
  },

  loadingText: {
    fontSize: 11,
    marginTop: 4,
  },

  // ==========================================
  // EMPTY
  // ==========================================

  empty: {
    alignItems: 'center',
    paddingTop: 55,
    paddingHorizontal: 30,
  },

  emptyIcon: {
    width: 88,
    height: 88,
    borderRadius: 30,
    backgroundColor: '#EAF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: '900',
  },

  emptyText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 6,
  },

  // ==========================================
  // MODAL
  // ==========================================

  modalOverlay: {
    flex: 1,
    backgroundColor:
      'rgba(0,0,0,0.52)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  modalCard: {
    width: '100%',
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.2,
    shadowRadius: 20,

    elevation: 10,
  },

  modalIcon: {
    width: 64,
    height: 64,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  modalSuccess: {
    backgroundColor: '#34C759',
  },

  modalWarning: {
    backgroundColor: '#FF9F0A',
  },

  modalError: {
    backgroundColor: '#FF3B30',
  },

  modalDelete: {
    backgroundColor: '#FF3B30',
  },

  modalTitle: {
    fontSize: 19,
    fontWeight: '900',
    textAlign: 'center',
  },

  modalMessage: {
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 7,
  },

  modalOk: {
    width: '100%',
    height: 48,
    borderRadius: 15,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },

  modalOkText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  modalButtons: {
    width: '100%',
    flexDirection: 'row',
    gap: 9,
    marginTop: 20,
  },

  modalCancel: {
    flex: 1,
    height: 48,
    borderRadius: 15,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalCancelText: {
    fontSize: 13,
    fontWeight: '800',
  },

  modalDeleteButton: {
    flex: 1,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalDeleteText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});