import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

export default function TodoItem({
  item,
  index = 0,
  onToggle,
  onEdit,
  onDelete,
  isDark,
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(25)).current;
  const scaleAnim = useRef(new Animated.Value(0.96)).current;

  const colors = {
    card: isDark ? '#181B22' : '#FFFFFF',
    text: isDark ? '#F9FAFB' : '#171A21',
    subtext: isDark ? '#9CA3AF' : '#6B7280',
    border: isDark ? '#292D36' : '#EEF0F4',
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay: index * 70,
        useNativeDriver: true,
      }),

      Animated.spring(translateY, {
        toValue: 0,
        friction: 7,
        tension: 45,
        delay: index * 70,
        useNativeDriver: true,
      }),

      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        delay: index * 70,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const formatDate = () => {
    if (!item.created_at) return '';

    const date = new Date(item.created_at);

    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
    });
  };

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          opacity: fadeAnim,
          transform: [
            { translateY },
            { scale: scaleAnim },
          ],
        },
      ]}
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        {/* CHECKBOX */}

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => onToggle(item.id, item.done)}
          style={styles.checkButton}
        >
          <View
            style={[
              styles.checkbox,
              item.done && styles.checkboxDone,
            ]}
          >
            {item.done && (
              <Ionicons
                name="checkmark"
                size={17}
                color="#FFFFFF"
              />
            )}
          </View>
        </TouchableOpacity>

        {/* CONTENT */}

        <View style={styles.content}>
          <Text
            numberOfLines={2}
            style={[
              styles.title,
              {
                color: colors.text,
              },
              item.done && styles.completedText,
            ]}
          >
            {item.title}
          </Text>

          <View style={styles.meta}>
            <Ionicons
              name="calendar-outline"
              size={13}
              color={colors.subtext}
            />

            <Text
              style={[
                styles.date,
                {
                  color: colors.subtext,
                },
              ]}
            >
              {formatDate()}
            </Text>

            <View
              style={[
                styles.statusBadge,
                item.done
                  ? styles.statusDone
                  : styles.statusPending,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  item.done
                    ? styles.statusDoneText
                    : styles.statusPendingText,
                ]}
              >
                {item.done ? 'Selesai' : 'Berjalan'}
              </Text>
            </View>
          </View>
        </View>

        {/* ACTION */}

        <View style={styles.actions}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => onEdit(item)}
            style={[
              styles.actionButton,
              {
                backgroundColor: isDark
                  ? '#242934'
                  : '#F1F5FF',
              },
            ]}
          >
            <Ionicons
              name="create-outline"
              size={18}
              color="#007AFF"
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => onDelete(item)}
            style={[
              styles.actionButton,
              {
                backgroundColor: isDark
                  ? '#302126'
                  : '#FFF1F2',
              },
            ]}
          >
            <Ionicons
              name="trash-outline"
              size={18}
              color="#FF3B30"
            />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },

  card: {
    minHeight: 82,
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 13,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.07,
    shadowRadius: 12,

    elevation: 3,
  },

  checkButton: {
    width: 40,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },

  checkbox: {
    width: 25,
    height: 25,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },

  checkboxDone: {
    backgroundColor: '#34C759',
    borderColor: '#34C759',
  },

  content: {
    flex: 1,
    paddingHorizontal: 5,
  },

  title: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },

  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.5,
  },

  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
  },

  date: {
    fontSize: 11,
    marginLeft: 4,
  },

  statusBadge: {
    marginLeft: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },

  statusPending: {
    backgroundColor: '#FFF4D6',
  },

  statusDone: {
    backgroundColor: '#E7F9ED',
  },

  statusText: {
    fontSize: 9,
    fontWeight: '800',
  },

  statusPendingText: {
    color: '#D99000',
  },

  statusDoneText: {
    color: '#22A447',
  },

  actions: {
    flexDirection: 'row',
    gap: 6,
    marginLeft: 7,
  },

  actionButton: {
    width: 35,
    height: 35,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
});