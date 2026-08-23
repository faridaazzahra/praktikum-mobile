import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ScrollView,
  Modal,
  StatusBar,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { supabase } from '../utils/supabase';
import useThemeStore from '../stores/useThemeStore';

export default function ProjectSelectionScreen({
  navigation,
}) {
  const { isDark, toggleTheme } = useThemeStore();

  const [logoutModal, setLogoutModal] =
    useState(false);

  // ==========================================
  // ANIMATIONS
  // ==========================================

  const fade = useRef(
    new Animated.Value(0)
  ).current;

  const headerAnim = useRef(
    new Animated.Value(-25)
  ).current;

  const heroAnim = useRef(
    new Animated.Value(30)
  ).current;

  const statsAnim = useRef(
    new Animated.Value(30)
  ).current;

  const notesAnim = useRef(
    new Animated.Value(40)
  ).current;

  const todoAnim = useRef(
    new Animated.Value(40)
  ).current;

  const infoAnim = useRef(
    new Animated.Value(30)
  ).current;

  const heroScale = useRef(
    new Animated.Value(0.94)
  ).current;

  // ==========================================
  // LOOP ANIMATION
  // ==========================================

  const floatingAnim = useRef(
    new Animated.Value(0)
  ).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 650,
        useNativeDriver: true,
      }),

      Animated.spring(headerAnim, {
        toValue: 0,
        friction: 7,
        tension: 45,
        useNativeDriver: true,
      }),

      Animated.spring(heroAnim, {
        toValue: 0,
        friction: 7,
        tension: 45,
        delay: 100,
        useNativeDriver: true,
      }),

      Animated.spring(statsAnim, {
        toValue: 0,
        friction: 7,
        tension: 45,
        delay: 180,
        useNativeDriver: true,
      }),

      Animated.spring(notesAnim, {
        toValue: 0,
        friction: 7,
        tension: 45,
        delay: 250,
        useNativeDriver: true,
      }),

      Animated.spring(todoAnim, {
        toValue: 0,
        friction: 7,
        tension: 45,
        delay: 330,
        useNativeDriver: true,
      }),

      Animated.spring(infoAnim, {
        toValue: 0,
        friction: 7,
        tension: 45,
        delay: 420,
        useNativeDriver: true,
      }),

      Animated.spring(heroScale, {
        toValue: 1,
        friction: 7,
        tension: 45,
        delay: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Floating animation untuk icon hero
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatingAnim, {
          toValue: -6,
          duration: 1600,
          useNativeDriver: true,
        }),

        Animated.timing(floatingAnim, {
          toValue: 0,
          duration: 1600,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // ==========================================
  // THEME
  // ==========================================

  const bg = isDark
    ? '#0B0D11'
    : '#F5F7FB';

  const card = isDark
    ? '#171A21'
    : '#FFFFFF';

  const cardSecondary = isDark
    ? '#1D2129'
    : '#FFFFFF';

  const text = isDark
    ? '#FFFFFF'
    : '#16181D';

  const secondary = isDark
    ? '#9CA3AF'
    : '#6B7280';

  const border = isDark
    ? '#292D36'
    : '#E8EBF0';

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = async () => {
    try {
      const { error } =
        await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      setLogoutModal(false);

      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'Login',
            },
          ],
        });
      }, 250);
    } catch (error) {
      setLogoutModal(false);

      console.log(
        'Logout error:',
        error.message
      );
    }
  };

  // ==========================================
  // PRESS ANIMATION
  // ==========================================

  const createPressAnimation = (
    scaleRef
  ) => {
    return {
      onPressIn: () => {
        Animated.spring(scaleRef, {
          toValue: 0.97,
          friction: 6,
          useNativeDriver: true,
        }).start();
      },

      onPressOut: () => {
        Animated.spring(scaleRef, {
          toValue: 1,
          friction: 6,
          useNativeDriver: true,
        }).start();
      },
    };
  };

  const notesScale = useRef(
    new Animated.Value(1)
  ).current;

  const todoScale = useRef(
    new Animated.Value(1)
  ).current;

  const themeScale = useRef(
    new Animated.Value(1)
  ).current;

  const logoutScale = useRef(
    new Animated.Value(1)
  ).current;

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: bg,
        },
      ]}
    >
      <StatusBar
        barStyle={
          isDark
            ? 'light-content'
            : 'dark-content'
        }
        backgroundColor={bg}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={
          styles.scrollContent
        }
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fade,
            },
          ]}
        >
          {/* ==================================
              HEADER
          ================================== */}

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
            <View style={styles.headerLeft}>
              <View
                style={[
                  styles.logoBox,
                  {
                    backgroundColor: isDark
                      ? '#1E293B'
                      : '#EAF2FF',
                  },
                ]}
              >
                <Ionicons
                  name="sparkles"
                  size={21}
                  color="#007AFF"
                />
              </View>

              <View>
                <Text
                  style={[
                    styles.smallText,
                    {
                      color: secondary,
                    },
                  ]}
                >
                  Selamat datang kembali 👋
                </Text>

                <Text
                  style={[
                    styles.appName,
                    {
                      color: text,
                    },
                  ]}
                >
                  CatatanKu
                </Text>
              </View>
            </View>

            <View
              style={styles.headerActions}
            >
              {/* THEME */}

              <Animated.View
                style={{
                  transform: [
                    {
                      scale: themeScale,
                    },
                  ],
                }}
              >
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[
                    styles.actionButton,
                    {
                      backgroundColor: card,
                      borderColor: border,
                    },
                  ]}
                  {...createPressAnimation(
                    themeScale
                  )}
                  onPress={toggleTheme}
                >
                  <Ionicons
                    name={
                      isDark
                        ? 'sunny-outline'
                        : 'moon-outline'
                    }
                    size={20}
                    color={text}
                  />
                </TouchableOpacity>
              </Animated.View>

              {/* LOGOUT */}

              <Animated.View
                style={{
                  transform: [
                    {
                      scale: logoutScale,
                    },
                  ],
                }}
              >
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[
                    styles.actionButton,
                    {
                      backgroundColor: card,
                      borderColor: border,
                    },
                  ]}
                  {...createPressAnimation(
                    logoutScale
                  )}
                  onPress={() =>
                    setLogoutModal(true)
                  }
                >
                  <Ionicons
                    name="log-out-outline"
                    size={20}
                    color="#FF3B30"
                  />
                </TouchableOpacity>
              </Animated.View>
            </View>
          </Animated.View>

          {/* ==================================
              HERO
          ================================== */}

          <Animated.View
            style={[
              styles.hero,
              {
                transform: [
                  {
                    translateY: heroAnim,
                  },
                  {
                    scale: heroScale,
                  },
                ],
              },
            ]}
          >
            {/* decorative circles */}

            <View
              style={[
                styles.heroCircleOne,
              ]}
            />

            <View
              style={[
                styles.heroCircleTwo,
              ]}
            />

            <View style={styles.heroContent}>
              <View
                style={styles.heroBadge}
              >
                <Ionicons
                  name="flash"
                  size={13}
                  color="#FFFFFF"
                />

                <Text
                  style={styles.heroBadgeText}
                >
                  PRODUCTIVITY SPACE
                </Text>
              </View>

              <Text
                style={styles.heroTitle}
              >
                Fokus pada hal yang
                <Text
                  style={styles.heroTitleBold}
                >
                  {' '}
                  penting.
                </Text>
              </Text>

              <Text
                style={styles.heroDescription}
              >
                Kelola catatan dan tugasmu
                dalam satu tempat yang
                sederhana dan terorganisir.
              </Text>
            </View>

            <Animated.View
              style={[
                styles.heroIconWrapper,
                {
                  transform: [
                    {
                      translateY:
                        floatingAnim,
                    },
                  ],
                },
              ]}
            >
              <View
                style={styles.heroIconGlow}
              >
                <Ionicons
                  name="rocket"
                  size={32}
                  color="#FFFFFF"
                />
              </View>
            </Animated.View>
          </Animated.View>

          {/* ==================================
              MINI STATS
          ================================== */}

          <Animated.View
            style={[
              styles.statsRow,
              {
                opacity: fade,
                transform: [
                  {
                    translateY: statsAnim,
                  },
                ],
              },
            ]}
          >
            <View
              style={[
                styles.statCard,
                {
                  backgroundColor: cardSecondary,
                  borderColor: border,
                },
              ]}
            >
              <View
                style={[
                  styles.statIcon,
                  {
                    backgroundColor:
                      isDark
                        ? '#18263D'
                        : '#EAF2FF',
                  },
                ]}
              >
                <Ionicons
                  name="document-text-outline"
                  size={18}
                  color="#007AFF"
                />
              </View>

              <View>
                <Text
                  style={[
                    styles.statTitle,
                    {
                      color: text,
                    },
                  ]}
                >
                  Catatan
                </Text>

                <Text
                  style={[
                    styles.statSubtitle,
                    {
                      color: secondary,
                    },
                  ]}
                >
                  Simpan ide
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.statCard,
                {
                  backgroundColor: cardSecondary,
                  borderColor: border,
                },
              ]}
            >
              <View
                style={[
                  styles.statIcon,
                  {
                    backgroundColor:
                      isDark
                        ? '#173022'
                        : '#EAFBEF',
                  },
                ]}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color="#34C759"
                />
              </View>

              <View>
                <Text
                  style={[
                    styles.statTitle,
                    {
                      color: text,
                    },
                  ]}
                >
                  Todo
                </Text>

                <Text
                  style={[
                    styles.statSubtitle,
                    {
                      color: secondary,
                    },
                  ]}
                >
                  Atur tugas
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* ==================================
              SECTION TITLE
          ================================== */}

          <Animated.View
            style={[
              styles.sectionHeader,
              {
                transform: [
                  {
                    translateY: notesAnim,
                  },
                ],
              },
            ]}
          >
            <View>
              <Text
                style={[
                  styles.sectionTitle,
                  {
                    color: text,
                  },
                ]}
              >
                Pilih aktivitas
              </Text>

              <Text
                style={[
                  styles.sectionSubtitle,
                  {
                    color: secondary,
                  },
                ]}
              >
                Mulai produktif dengan pilihanmu
              </Text>
            </View>

            <View
              style={[
                styles.sectionDot,
                {
                  backgroundColor:
                    isDark
                      ? '#243047'
                      : '#EAF2FF',
                },
              ]}
            >
              <Ionicons
                name="apps-outline"
                size={18}
                color="#007AFF"
              />
            </View>
          </Animated.View>

          {/* ==================================
              NOTES CARD
          ================================== */}

          <Animated.View
            style={{
              transform: [
                {
                  translateY: notesAnim,
                },
                {
                  scale: notesScale,
                },
              ],
            }}
          >
            <TouchableOpacity
              activeOpacity={0.9}
              {...createPressAnimation(
                notesScale
              )}
              onPress={() =>
                navigation.navigate('Notes')
              }
            >
              <View
                style={[
                  styles.projectCard,
                  {
                    backgroundColor: card,
                    borderColor: border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.cardTopRow,
                  ]}
                >
                  <View
                    style={[
                      styles.projectIcon,
                      {
                        backgroundColor:
                          isDark
                            ? '#18263D'
                            : '#EAF2FF',
                      },
                    ]}
                  >
                    <Ionicons
                      name="document-text"
                      size={29}
                      color="#007AFF"
                    />
                  </View>

                  <View
                    style={styles.cardArrow}
                  >
                    <Ionicons
                      name="arrow-up-outline"
                      size={19}
                      color="#007AFF"
                      style={{
                        transform: [
                          {
                            rotate: '45deg',
                          },
                        ],
                      }}
                    />
                  </View>
                </View>

                <Text
                  style={[
                    styles.projectTitle,
                    {
                      color: text,
                    },
                  ]}
                >
                  Catatan
                </Text>

                <Text
                  style={[
                    styles.projectDesc,
                    {
                      color: secondary,
                    },
                  ]}
                >
                  Tulis ide, informasi, jurnal,
                  atau catatan pentingmu dengan
                  lebih terorganisir.
                </Text>

                <View
                  style={styles.cardFooter}
                >
                  <Text
                    style={[
                      styles.openText,
                      {
                        color: '#007AFF',
                      },
                    ]}
                  >
                    Buka Catatan
                  </Text>

                  <Ionicons
                    name="arrow-forward"
                    size={17}
                    color="#007AFF"
                  />
                </View>
              </View>
            </TouchableOpacity>
          </Animated.View>

          {/* ==================================
              TODO CARD
          ================================== */}

          <Animated.View
            style={{
              transform: [
                {
                  translateY: todoAnim,
                },
                {
                  scale: todoScale,
                },
              ],
            }}
          >
            <TouchableOpacity
              activeOpacity={0.9}
              {...createPressAnimation(
                todoScale
              )}
              onPress={() =>
                navigation.navigate('Todo')
              }
            >
              <View
                style={[
                  styles.projectCard,
                  {
                    backgroundColor: card,
                    borderColor: border,
                  },
                ]}
              >
                <View
                  style={styles.cardTopRow}
                >
                  <View
                    style={[
                      styles.projectIcon,
                      {
                        backgroundColor:
                          isDark
                            ? '#173022'
                            : '#EAFBEF',
                      },
                    ]}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={30}
                      color="#34C759"
                    />
                  </View>

                  <View
                    style={[
                      styles.cardArrow,
                      {
                        backgroundColor:
                          isDark
                            ? '#173022'
                            : '#EAFBEF',
                      },
                    ]}
                  >
                    <Ionicons
                      name="arrow-up-outline"
                      size={19}
                      color="#34C759"
                      style={{
                        transform: [
                          {
                            rotate: '45deg',
                          },
                        ],
                      }}
                    />
                  </View>
                </View>

                <Text
                  style={[
                    styles.projectTitle,
                    {
                      color: text,
                    },
                  ]}
                >
                  Todo List
                </Text>

                <Text
                  style={[
                    styles.projectDesc,
                    {
                      color: secondary,
                    },
                  ]}
                >
                  Kelola pekerjaanmu, tandai tugas
                  yang selesai, dan tetap fokus
                  pada target.
                </Text>

                <View
                  style={styles.cardFooter}
                >
                  <Text
                    style={[
                      styles.openText,
                      {
                        color: '#34C759',
                      },
                    ]}
                  >
                    Buka Todo
                  </Text>

                  <Ionicons
                    name="arrow-forward"
                    size={17}
                    color="#34C759"
                  />
                </View>
              </View>
            </TouchableOpacity>
          </Animated.View>

          {/* ==================================
              PRODUCTIVITY TIP
          ================================== */}

          <Animated.View
            style={[
              styles.tipCard,
              {
                backgroundColor: isDark
                  ? '#211D13'
                  : '#FFF9E8',
                borderColor: isDark
                  ? '#443A20'
                  : '#F8E8AE',
                transform: [
                  {
                    translateY: infoAnim,
                  },
                ],
              },
            ]}
          >
            <View
              style={styles.tipIcon}
            >
              <Ionicons
                name="bulb"
                size={21}
                color="#FFB020"
              />
            </View>

            <View
              style={styles.tipContent}
            >
              <Text
                style={[
                  styles.tipTitle,
                  {
                    color: text,
                  },
                ]}
              >
                Tips produktivitas
              </Text>

              <Text
                style={[
                  styles.tipText,
                  {
                    color: secondary,
                  },
                ]}
              >
                Pecah pekerjaan besar menjadi
                beberapa tugas kecil. Selesaikan
                satu per satu agar terasa lebih
                ringan. ✨
              </Text>
            </View>
          </Animated.View>

          {/* ==================================
              FOOTER
          ================================== */}

          <Text
            style={[
              styles.footerText,
              {
                color: secondary,
              },
            ]}
          >
            CatatanKu • Productivity made simple
          </Text>
        </Animated.View>
      </ScrollView>

      {/* ======================================
          LOGOUT MODAL
      ====================================== */}

      <Modal
        visible={logoutModal}
        transparent
        animationType="fade"
        onRequestClose={() =>
          setLogoutModal(false)
        }
      >
        <View
          style={styles.modalOverlay}
        >
          <View
            style={[
              styles.logoutCard,
              {
                backgroundColor: card,
              },
            ]}
          >
            <View
              style={styles.logoutIcon}
            >
              <Ionicons
                name="log-out-outline"
                size={29}
                color="#FF3B30"
              />
            </View>

            <Text
              style={[
                styles.logoutTitle,
                {
                  color: text,
                },
              ]}
            >
              Keluar dari aplikasi?
            </Text>

            <Text
              style={[
                styles.logoutDescription,
                {
                  color: secondary,
                },
              ]}
            >
              Kamu perlu login kembali untuk
              mengakses catatan dan todo kamu.
            </Text>

            <View
              style={styles.logoutButtons}
            >
              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.cancelButton,
                  {
                    borderColor: border,
                  },
                ]}
                onPress={() =>
                  setLogoutModal(false)
                }
              >
                <Text
                  style={[
                    styles.cancelButtonText,
                    {
                      color: text,
                    },
                  ]}
                >
                  Batal
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.logoutButton}
                onPress={handleLogout}
              >
                <Ionicons
                  name="log-out-outline"
                  size={17}
                  color="#FFFFFF"
                />

                <Text
                  style={styles.logoutButtonText}
                >
                  Keluar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// =====================================================
// STYLES
// =====================================================

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 45,
  },

  content: {
    width: '100%',
  },

  // ==========================================
  // HEADER
  // ==========================================

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  logoBox: {
    width: 45,
    height: 45,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },

  smallText: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },

  appName: {
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: -0.5,
  },

  headerActions: {
    flexDirection: 'row',
    gap: 7,
  },

  actionButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.05,
    shadowRadius: 7,

    elevation: 3,
  },

  // ==========================================
  // HERO
  // ==========================================

  hero: {
    minHeight: 190,
    borderRadius: 27,
    backgroundColor: '#007AFF',
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 13,

    shadowColor: '#007AFF',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.22,
    shadowRadius: 18,

    elevation: 7,
  },

  heroContent: {
    flex: 1,
    zIndex: 2,
  },

  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    backgroundColor:
      'rgba(255,255,255,0.17)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 11,
  },

  heroBadgeText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.7,
  },

  heroTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '500',
    lineHeight: 29,
    letterSpacing: -0.5,
  },

  heroTitleBold: {
    fontWeight: '900',
  },

  heroDescription: {
    color: '#DDEBFF',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 9,
    maxWidth: 235,
  },

  heroIconWrapper: {
    width: 70,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    marginLeft: 8,
  },

  heroIconGlow: {
    width: 65,
    height: 65,
    borderRadius: 24,
    backgroundColor:
      'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor:
      'rgba(255,255,255,0.24)',
  },

  heroCircleOne: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    right: -75,
    top: -70,
    backgroundColor:
      'rgba(255,255,255,0.06)',
  },

  heroCircleTwo: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    right: 50,
    bottom: -65,
    backgroundColor:
      'rgba(255,255,255,0.05)',
  },

  // ==========================================
  // STATS
  // ==========================================

  statsRow: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 25,
  },

  statCard: {
    flex: 1,
    minHeight: 68,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,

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
    width: 34,
    height: 34,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },

  statTitle: {
    fontSize: 12,
    fontWeight: '900',
  },

  statSubtitle: {
    fontSize: 9,
    marginTop: 2,
  },

  // ==========================================
  // SECTION
  // ==========================================

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: -0.3,
  },

  sectionSubtitle: {
    fontSize: 10,
    marginTop: 3,
  },

  sectionDot: {
    width: 38,
    height: 38,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ==========================================
  // PROJECT CARD
  // ==========================================

  projectCard: {
    borderRadius: 23,
    padding: 17,
    borderWidth: 1,
    marginBottom: 11,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.055,
    shadowRadius: 10,

    elevation: 3,
  },

  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 13,
  },

  projectIcon: {
    width: 55,
    height: 55,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },

  cardArrow: {
    width: 37,
    height: 37,
    borderRadius: 13,
    backgroundColor: '#F0F6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  projectTitle: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.2,
  },

  projectDesc: {
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
    maxWidth: '95%',
  },

  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
  },

  openText: {
    fontSize: 11,
    fontWeight: '900',
  },

  // ==========================================
  // TIP
  // ==========================================

  tipCard: {
    borderRadius: 21,
    borderWidth: 1,
    padding: 14,
    marginTop: 7,
    flexDirection: 'row',
    alignItems: 'center',
  },

  tipIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#FFF1BF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },

  tipContent: {
    flex: 1,
  },

  tipTitle: {
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 3,
  },

  tipText: {
    fontSize: 10,
    lineHeight: 16,
  },

  // ==========================================
  // FOOTER
  // ==========================================

  footerText: {
    textAlign: 'center',
    fontSize: 9,
    marginTop: 23,
    opacity: 0.7,
  },

  // ==========================================
  // LOGOUT MODAL
  // ==========================================

  modalOverlay: {
    flex: 1,
    backgroundColor:
      'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  logoutCard: {
    width: '100%',
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.2,
    shadowRadius: 20,

    elevation: 10,
  },

  logoutIcon: {
    width: 65,
    height: 65,
    borderRadius: 23,
    backgroundColor: '#FFE9E7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  logoutTitle: {
    fontSize: 19,
    fontWeight: '900',
    textAlign: 'center',
  },

  logoutDescription: {
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 7,
    maxWidth: 280,
  },

  logoutButtons: {
    width: '100%',
    flexDirection: 'row',
    gap: 9,
    marginTop: 21,
  },

  cancelButton: {
    flex: 1,
    height: 48,
    borderRadius: 15,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  cancelButtonText: {
    fontSize: 12,
    fontWeight: '900',
  },

  logoutButton: {
    flex: 1,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#FF3B30',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },

  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
});