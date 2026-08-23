import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  Platform,
  Keyboard,
  StatusBar,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../utils/supabase';
import NoteItem from '../components/NoteItem';
import useNotesStore from '../stores/useNotesStore';

const { width } = Dimensions.get('window');

export default function NotesScreen() {
  const navigation = useNavigation();

  const {
    notes,
    fetchNotes,
    addNote,
    updateNote,
    deleteNote,
    getStats,
    searchQuery,
    setSearchQuery,
  } = useNotesStore();

  const [userId, setUserId] = useState(null);
  const [userName, setUserName] = useState('Pengguna');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [refreshing, setRefreshing] = useState(false);

  const [titleFocused, setTitleFocused] = useState(false);
  const [contentFocused, setContentFocused] = useState(false);

  const [toast, setToast] = useState({
    visible: false,
    type: 'success',
    title: '',
    message: '',
  });

  const headerAnim = useRef(new Animated.Value(0)).current;
  const welcomeAnim = useRef(new Animated.Value(0)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;
  const modalAnim = useRef(new Animated.Value(0)).current;
  const toastAnim = useRef(new Animated.Value(-120)).current;
  const fabScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    initialize();

    navigation.setOptions({
      headerShown: false,
    });

    Animated.stagger(100, [
      Animated.spring(headerAnim, {
        toValue: 1,
        tension: 45,
        friction: 8,
        useNativeDriver: true,
      }),

      Animated.spring(welcomeAnim, {
        toValue: 1,
        tension: 45,
        friction: 8,
        useNativeDriver: true,
      }),

      Animated.spring(statsAnim, {
        toValue: 1,
        tension: 45,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // =========================================================
  // INITIALIZE
  // =========================================================

  const initialize = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        showToast(
          'error',
          'Sesi Berakhir',
          'Silakan login kembali.'
        );

        setTimeout(() => {
          navigation.replace('Login');
        }, 1500);

        return;
      }

      const uid = session.user.id;

      setUserId(uid);

      const metadata = session.user.user_metadata;

      const name =
        metadata?.full_name ||
        metadata?.name ||
        session.user.email?.split('@')[0] ||
        'Pengguna';

      setUserName(name);

      await fetchNotes(uid);
    } catch (error) {
      showToast(
        'error',
        'Terjadi Kesalahan',
        error.message
      );
    }
  };

  // =========================================================
  // TOAST
  // =========================================================

  const showToast = (type, title, message) => {
    setToast({
      visible: true,
      type,
      title,
      message,
    });

    toastAnim.setValue(-120);

    Animated.spring(toastAnim, {
      toValue: 0,
      tension: 60,
      friction: 8,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      Animated.timing(toastAnim, {
        toValue: -120,
        duration: 250,
        useNativeDriver: true,
      }).start(() => {
        setToast((prev) => ({
          ...prev,
          visible: false,
        }));
      });
    }, 2300);
  };

  // =========================================================
  // OPEN ADD / EDIT
  // =========================================================

  const openModal = (item = null) => {
    Keyboard.dismiss();

    if (item) {
      setEditingId(item.id);
      setTitle(item.title || '');
      setContent(item.content || '');
    } else {
      setEditingId(null);
      setTitle('');
      setContent('');
    }

    setTitleFocused(false);
    setContentFocused(false);

    setModalVisible(true);

    modalAnim.setValue(0);

    Animated.spring(modalAnim, {
      toValue: 1,
      tension: 55,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  // =========================================================
  // CLOSE MODAL
  // =========================================================

  const closeModal = () => {
    Keyboard.dismiss();

    setTitleFocused(false);
    setContentFocused(false);

    Animated.timing(modalAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
      setTitle('');
      setContent('');
      setEditingId(null);
    });
  };

  // =========================================================
  // SAVE
  // =========================================================

  const handleSave = async () => {
    if (!title.trim()) {
      showToast(
        'error',
        'Judul Kosong',
        'Judul catatan wajib diisi.'
      );
      return;
    }

    if (!userId) {
      showToast(
        'error',
        'User Tidak Ditemukan',
        'Silakan login kembali.'
      );
      return;
    }

    let result;

    if (editingId) {
      result = await updateNote(
        editingId,
        title,
        content,
        userId
      );

      if (result.success) {
        closeModal();

        showToast(
          'success',
          'Berhasil Diedit',
          'Catatan berhasil diperbarui.'
        );
      } else {
        showToast(
          'error',
          'Gagal Mengedit',
          result.error
        );
      }
    } else {
      result = await addNote(
        title,
        content,
        userId
      );

      if (result.success) {
        closeModal();

        showToast(
          'success',
          'Berhasil Ditambahkan',
          'Catatan baru berhasil dibuat.'
        );
      } else {
        showToast(
          'error',
          'Gagal Menambahkan',
          result.error
        );
      }
    }
  };

  // =========================================================
  // DELETE MODAL
  // =========================================================

  const openDeleteModal = (id) => {
    setDeleteId(id);
    setDeleteModalVisible(true);
  };

  const closeDeleteModal = () => {
    setDeleteModalVisible(false);
    setDeleteId(null);
  };

  const confirmDelete = async () => {
    if (!deleteId || !userId) return;

    const id = deleteId;

    closeDeleteModal();

    const result = await deleteNote(id, userId);

    if (result.success) {
      showToast(
        'success',
        'Berhasil Dihapus',
        'Catatan berhasil dihapus.'
      );
    } else {
      showToast(
        'error',
        'Gagal Menghapus',
        result.error
      );
    }
  };

  // =========================================================
  // FAB
  // =========================================================

  const animateFab = () => {
    Animated.sequence([
      Animated.timing(fabScale, {
        toValue: 0.82,
        duration: 100,
        useNativeDriver: true,
      }),

      Animated.spring(fabScale, {
        toValue: 1,
        tension: 50,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      openModal();
    }, 100);
  };

  // =========================================================
  // REFRESH
  // =========================================================

  const onRefresh = async () => {
    if (!userId) return;

    setRefreshing(true);

    await fetchNotes(userId);

    setRefreshing(false);
  };

  // =========================================================
  // SEARCH
  // =========================================================

  const filteredNotes = searchQuery.trim()
    ? notes.filter((note) => {
        const query =
          searchQuery.toLowerCase();

        return (
          note.title
            ?.toLowerCase()
            .includes(query) ||
          note.content
            ?.toLowerCase()
            .includes(query)
        );
      })
    : notes;

  const stats = getStats();

  // =========================================================
  // EMPTY
  // =========================================================

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons
          name="document-text-outline"
          size={46}
          color="#7C3AED"
        />
      </View>

      <Text style={styles.emptyTitle}>
        {searchQuery
          ? 'Catatan tidak ditemukan'
          : 'Belum ada catatan'}
      </Text>

      <Text style={styles.emptyText}>
        {searchQuery
          ? 'Coba cari menggunakan kata kunci lain.'
          : 'Buat catatan pertamamu sekarang.'}
      </Text>

      {!searchQuery && (
        <TouchableOpacity
          style={styles.emptyButton}
          onPress={() => openModal()}
        >
          <Ionicons
            name="add"
            size={19}
            color="#fff"
          />

          <Text style={styles.emptyButtonText}>
            Buat Catatan
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#6D28D9"
      />

      {/* =====================================================
          NAVBAR / HEADER
      ===================================================== */}

      <Animated.View
        style={[
          styles.header,
          {
            opacity: headerAnim,
            transform: [
              {
                translateY: headerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-25, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>
              Selamat datang 👋
            </Text>

            <Text style={styles.userName}>
              {userName}
            </Text>

            <Text style={styles.headerSubtitle}>
              Mau mencatat sesuatu hari ini?
            </Text>
          </View>

          <TouchableOpacity
            style={styles.profileButton}
            onPress={() =>
              navigation.navigate('Profile')
            }
          >
            <Ionicons
              name="person"
              size={22}
              color="#6D28D9"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.headerCircle1} />
        <View style={styles.headerCircle2} />
      </Animated.View>

      {/* =====================================================
          CONTENT
      ===================================================== */}

      <FlatList
        data={filteredNotes}
        keyExtractor={(item) =>
          item.id.toString()
        }
        renderItem={({ item, index }) => (
          <NoteItem
            item={item}
            index={index}
            onEdit={openModal}
            onDelete={openDeleteModal}
          />
        )}
        ListHeaderComponent={
          <View>
            {/* WELCOME */}

            <Animated.View
              style={[
                styles.welcomeCard,
                {
                  opacity: welcomeAnim,
                  transform: [
                    {
                      translateY:
                        welcomeAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [20, 0],
                        }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.welcomeIcon}>
                <Ionicons
                  name="bulb"
                  size={24}
                  color="#F59E0B"
                />
              </View>

              <View style={styles.welcomeText}>
                <Text style={styles.welcomeTitle}>
                  Tetap produktif!
                </Text>

                <Text style={styles.welcomeDescription}>
                  Simpan ide dan hal pentingmu
                  di satu tempat.
                </Text>
              </View>

              <Ionicons
                name="sparkles"
                size={22}
                color="#A78BFA"
              />
            </Animated.View>

            {/* STATISTICS */}

            <Animated.View
              style={[
                styles.statsSection,
                {
                  opacity: statsAnim,
                  transform: [
                    {
                      translateY:
                        statsAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [20, 0],
                        }),
                    },
                  ],
                },
              ]}
            >
              <Text style={styles.sectionTitle}>
                Statistik Catatan
              </Text>

              <View style={styles.statsRow}>
                <StatCard
                  icon="documents-outline"
                  label="Total"
                  value={stats.total}
                  color="#7C3AED"
                />

                <StatCard
                  icon="today-outline"
                  label="Hari Ini"
                  value={stats.today}
                  color="#2563EB"
                />

                <StatCard
                  icon="calendar-outline"
                  label="Minggu"
                  value={stats.week}
                  color="#059669"
                />

                <StatCard
                  icon="bar-chart-outline"
                  label="Bulan"
                  value={stats.month}
                  color="#EA580C"
                />
              </View>
            </Animated.View>

            {/* SEARCH */}

            <View style={styles.searchBox}>
              <Ionicons
                name="search-outline"
                size={20}
                color="#9CA3AF"
              />

              <TextInput
                style={styles.searchInput}
                placeholder="Cari catatan..."
                placeholderTextColor="#010814"
                value={searchQuery}
                onChangeText={setSearchQuery}
                underlineColorAndroid="transparent"
              />

              {searchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={() =>
                    setSearchQuery('')
                  }
                >
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color="#9CA3AF"
                  />
                </TouchableOpacity>
              )}
            </View>

            {/* TITLE */}

            <View style={styles.notesHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  Catatan Saya
                </Text>

                <Text style={styles.noteCount}>
                  {filteredNotes.length} catatan
                </Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={
          styles.listContent
        }
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#7C3AED"
          />
        }
      />

      {/* =====================================================
          FAB
      ===================================================== */}

      <Animated.View
        style={[
          styles.fabContainer,
          {
            transform: [
              {
                scale: fabScale,
              },
            ],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.85}
          onPress={animateFab}
        >
          <Ionicons
            name="add"
            size={31}
            color="#fff"
          />
        </TouchableOpacity>
      </Animated.View>

      {/* =====================================================
          TOAST
      ===================================================== */}

      {toast.visible && (
        <Animated.View
          style={[
            styles.toast,
            {
              transform: [
                {
                  translateY: toastAnim,
                },
              ],
            },
          ]}
        >
          <View
            style={[
              styles.toastIcon,
              toast.type === 'success'
                ? styles.successToast
                : styles.errorToast,
            ]}
          >
            <Ionicons
              name={
                toast.type === 'success'
                  ? 'checkmark'
                  : 'close'
              }
              size={20}
              color="#fff"
            />
          </View>

          <View style={styles.toastText}>
            <Text style={styles.toastTitle}>
              {toast.title}
            </Text>

            <Text style={styles.toastMessage}>
              {toast.message}
            </Text>
          </View>
        </Animated.View>
      )}

      {/* =====================================================
          ADD / EDIT MODAL
      ===================================================== */}

      <Modal
        visible={modalVisible}
        transparent
        animationType="none"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[
              styles.modalContent,
              {
                transform: [
                  {
                    translateY:
                      modalAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [500, 0],
                      }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {editingId
                    ? 'Edit Catatan'
                    : 'Catatan Baru'}
                </Text>

                <Text style={styles.modalSubtitle}>
                  {editingId
                    ? 'Perbarui catatanmu'
                    : 'Tulis sesuatu yang ingin kamu ingat'}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={closeModal}
              >
                <Ionicons
                  name="close"
                  size={22}
                  color="#374151"
                />
              </TouchableOpacity>
            </View>

            {/* TITLE INPUT */}

            <View
              style={[
                styles.inputWrapper,
                titleFocused &&
                  styles.inputWrapperFocused,
              ]}
            >
              <Ionicons
                name="text-outline"
                size={20}
                color={
                  titleFocused
                    ? '#7C3AED'
                    : '#9CA3AF'
                }
              />

              <TextInput
                style={styles.modalInput}
                placeholder="Judul catatan"
                placeholderTextColor="#000000"
                value={title}
                onChangeText={setTitle}
                onFocus={() =>
                  setTitleFocused(true)
                }
                onBlur={() =>
                  setTitleFocused(false)
                }
                underlineColorAndroid="transparent"
                selectionColor="#7C3AED"
              />
            </View>

            {/* CONTENT INPUT */}

            <View
              style={[
                styles.inputWrapper,
                styles.textAreaWrapper,
                contentFocused &&
                  styles.inputWrapperFocused,
              ]}
            >
              <Ionicons
                name="create-outline"
                size={20}
                color={
                  contentFocused
                    ? '#7C3AED'
                    : '#9CA3AF'
                }
                style={styles.textAreaIcon}
              />

              <TextInput
                style={[
                  styles.modalInput,
                  styles.textArea,
                ]}
                placeholder="Tulis isi catatan..."
                placeholderTextColor="#9CA3AF"
                value={content}
                onChangeText={setContent}
                onFocus={() =>
                  setContentFocused(true)
                }
                onBlur={() =>
                  setContentFocused(false)
                }
                multiline
                textAlignVertical="top"
                underlineColorAndroid="transparent"
                selectionColor="#7C3AED"
              />
            </View>

            {/* BUTTON */}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={closeModal}
              >
                <Text style={styles.cancelText}>
                  Batal
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSave}
              >
                <Ionicons
                  name={
                    editingId
                      ? 'checkmark-circle'
                      : 'add-circle'
                  }
                  size={20}
                  color="#fff"
                />

                <Text style={styles.saveText}>
                  {editingId
                    ? 'Simpan Perubahan'
                    : 'Tambah Catatan'}
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* =====================================================
          DELETE CONFIRM MODAL
      ===================================================== */}

      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeDeleteModal}
      >
        <View style={styles.deleteOverlay}>
          <View style={styles.deleteModal}>
            <View style={styles.deleteIcon}>
              <Ionicons
                name="trash-outline"
                size={30}
                color="#EF4444"
              />
            </View>

            <Text style={styles.deleteTitle}>
              Hapus Catatan?
            </Text>

            <Text style={styles.deleteDescription}>
              Catatan ini akan dihapus secara permanen
              dan tidak dapat dikembalikan.
            </Text>

            <View style={styles.deleteButtons}>
              <TouchableOpacity
                style={styles.deleteCancel}
                onPress={closeDeleteModal}
              >
                <Text style={styles.deleteCancelText}>
                  Batal
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteConfirm}
                onPress={confirmDelete}
              >
                <Ionicons
                  name="trash-outline"
                  size={18}
                  color="#fff"
                />

                <Text style={styles.deleteConfirmText}>
                  Hapus
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// =========================================================
// STAT CARD
// =========================================================

function StatCard({
  icon,
  label,
  value,
  color,
}) {
  return (
    <View style={styles.statCard}>
      <View
        style={[
          styles.statIcon,
          {
            backgroundColor: `${color}15`,
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={18}
          color={color}
        />
      </View>

      <Text style={styles.statValue}>
        {value}
      </Text>

      <Text style={styles.statLabel}>
        {label}
      </Text>
    </View>
  );
}

// =========================================================
// STYLES
// =========================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F7FC',
  },

  // HEADER

  header: {
    backgroundColor: '#6D28D9',
    paddingTop:
      Platform.OS === 'android'
        ? 38
        : 48,
    paddingHorizontal: 22,
    paddingBottom: 28,
    overflow: 'hidden',
    minHeight: 165,
  },

  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 5,
  },

  greeting: {
    color: '#DDD6FE',
    fontSize: 13,
    marginBottom: 4,
  },

  userName: {
    color: '#fff',
    fontSize: 25,
    fontWeight: '800',
  },

  headerSubtitle: {
    color: '#EDE9FE',
    fontSize: 12,
    marginTop: 5,
  },

  profileButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerCircle1: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor:
      'rgba(255,255,255,0.07)',
    right: -40,
    top: -70,
  },

  headerCircle2: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor:
      'rgba(255,255,255,0.05)',
    left: -45,
    bottom: -55,
  },

  // CONTENT

  listContent: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 120,
  },

  // WELCOME

  welcomeCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    minHeight: 72,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 3,
  },

  welcomeIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
  },

  welcomeText: {
    flex: 1,
    marginHorizontal: 12,
  },

  welcomeTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#111827',
  },

  welcomeDescription: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 3,
  },

  // STATS

  statsSection: {
    marginTop: 22,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 11,
  },

  statCard: {
    width: (width - 60) / 4,
    backgroundColor: '#fff',
    borderRadius: 15,
    paddingVertical: 11,
    alignItems: 'center',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  statIcon: {
    width: 31,
    height: 31,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },

  statValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },

  statLabel: {
    fontSize: 9,
    color: '#9CA3AF',
    marginTop: 2,
  },

  // SEARCH

  searchBox: {
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#ECE7F7',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginTop: 21,
  },

  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#111827',
    marginLeft: 9,

    // PENTING UNTUK WEB
    outlineStyle: 'none',
    outlineWidth: 0,
  },

  notesHeader: {
    marginTop: 23,
    marginBottom: 12,
  },

  noteCount: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 3,
  },

  // EMPTY

  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 55,
  },

  emptyIcon: {
    width: 85,
    height: 85,
    borderRadius: 28,
    backgroundColor: '#EDE9FE',
    justifyContent: 'center',
    alignItems: 'center',
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
    marginTop: 16,
  },

  emptyText: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
  },

  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7C3AED',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 13,
    marginTop: 18,
  },

  emptyButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },

  // FAB

  fabContainer: {
    position: 'absolute',
    right: 22,
    bottom: 25,
  },

  fab: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: '#7C3AED',
    shadowOffset: {
      width: 0,
      height: 7,
    },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },

  // TOAST

  toast: {
    position: 'absolute',
    top:
      Platform.OS === 'android'
        ? 35
        : 45,
    left: 18,
    right: 18,
    minHeight: 65,
    backgroundColor: '#fff',
    borderRadius: 17,
    padding: 11,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1000,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 7,
    },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 10,
  },

  toastIcon: {
    width: 41,
    height: 41,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  successToast: {
    backgroundColor: '#10B981',
  },

  errorToast: {
    backgroundColor: '#EF4444',
  },

  toastText: {
    marginLeft: 10,
    flex: 1,
  },

  toastTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
  },

  toastMessage: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },

  // ADD EDIT MODAL

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17,24,39,0.55)',
    justifyContent: 'flex-end',
  },

  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 11,
    paddingBottom: 30,
  },

  modalHandle: {
    width: 42,
    height: 5,
    borderRadius: 5,
    backgroundColor: '#E5E7EB',
    alignSelf: 'center',
    marginBottom: 19,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  modalTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#111827',
  },

  modalSubtitle: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
  },

  closeButton: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },

  inputWrapper: {
    minHeight: 54,
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginBottom: 12,

    // PENTING UNTUK EXPO WEB
    outlineStyle: 'none',
  },

  inputWrapperFocused: {
    borderColor: '#7C3AED',
    borderWidth: 1.5,
    backgroundColor: '#FAF8FF',
  },

  modalInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    marginLeft: 9,

    // HILANGKAN BORDER HITAM BROWSER
    outlineStyle: 'none',
    outlineWidth: 0,
    borderWidth: 0,

    // ANDROID
    paddingVertical: 0,
  },

  textAreaWrapper: {
    height: 125,
    alignItems: 'flex-start',
    paddingTop: 14,
  },

  textAreaIcon: {
    marginTop: 2,
  },

  textArea: {
    height: 100,
    paddingTop: 0,
  },

  modalButtons: {
    flexDirection: 'row',
    marginTop: 7,
  },

  cancelButton: {
    flex: 0.75,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },

  cancelText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
  },

  saveButton: {
    flex: 1.7,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#7C3AED',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },

  saveText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#fff',
    marginLeft: 6,
  },

  // DELETE MODAL

  deleteOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17,24,39,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
  },

  deleteModal: {
    width: '100%',
    maxWidth: 430,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 25,
    alignItems: 'center',
  },

  deleteIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },

  deleteTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },

  deleteDescription: {
    fontSize: 12,
    lineHeight: 19,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
  },

  deleteButtons: {
    flexDirection: 'row',
    width: '100%',
    marginTop: 22,
  },

  deleteCancel: {
    flex: 1,
    height: 48,
    borderRadius: 13,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 5,
  },

  deleteCancelText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
  },

  deleteConfirm: {
    flex: 1,
    height: 48,
    borderRadius: 13,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    marginLeft: 5,
  },

  deleteConfirmText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#fff',
    marginLeft: 6,
  },
});