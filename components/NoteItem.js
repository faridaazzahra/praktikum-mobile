import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../stores/useThemeStore';

export default function NoteItem({
  item,
  index,
  onEdit,
  onDelete,
}) {
  const { colors } = useTheme();

  const fadeAnim = useRef(
    new Animated.Value(0)
  ).current;

  const translateY = useRef(
    new Animated.Value(25)
  ).current;

  const scaleAnim = useRef(
    new Animated.Value(0.97)
  ).current;

  const colorList = [
    {
      bg: '#F5F3FF',
      icon: '#7C3AED',
      light: '#DDD6FE',
    },
    {
      bg: '#EFF6FF',
      icon: '#2563EB',
      light: '#BFDBFE',
    },
    {
      bg: '#ECFDF5',
      icon: '#059669',
      light: '#A7F3D0',
    },
    {
      bg: '#FFF7ED',
      icon: '#EA580C',
      light: '#FED7AA',
    },
    {
      bg: '#FDF2F8',
      icon: '#DB2777',
      light: '#FBCFE8',
    },
  ];

  const color =
    colorList[index % colorList.length];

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
        tension: 55,
        friction: 8,
        delay: index * 70,
        useNativeDriver: true,
      }),

      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 55,
        friction: 8,
        delay: index * 70,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const date = new Date(
    item.created_at
  );

  return (
    <Animated.View
      style={[
        styles.card,
        {
          backgroundColor: color.bg,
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
          styles.accent,
          {
            backgroundColor: color.icon,
          },
        ]}
      />

      <TouchableOpacity
        style={styles.content}
        activeOpacity={0.75}
        onPress={() => onEdit(item)}
      >
        <View style={styles.topRow}>
          <View
            style={[
              styles.iconBox,
              {
                backgroundColor: color.light,
              },
            ]}
          >
            <Ionicons
              name="document-text"
              size={20}
              color={color.icon}
            />
          </View>

          <View style={styles.info}>
            <Text
              style={[
                styles.title,
                {
                  color:
                    colors?.text ||
                    '#111827',
                },
              ]}
              numberOfLines={1}
            >
              {item.title}
            </Text>

            <View style={styles.dateRow}>
              <Ionicons
                name="calendar-outline"
                size={11}
                color="#9CA3AF"
              />

              <Text style={styles.date}>
                {date.toLocaleDateString(
                  'id-ID',
                  {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  }
                )}
              </Text>
            </View>
          </View>

          <Ionicons
            name="chevron-forward"
            size={18}
            color="#A1A1AA"
          />
        </View>

        <Text
          numberOfLines={2}
          style={[
            styles.description,
            {
              color:
                colors?.subtext ||
                '#000307',
            },
          ]}
        >
          {item.content?.trim()
            ? item.content
            : 'Tidak ada isi catatan'}
        </Text>
      </TouchableOpacity>

      {/* DELETE */}

      <TouchableOpacity
        style={styles.deleteButton}
        activeOpacity={0.7}
        onPress={() => onDelete(item.id)}
      >
        <Ionicons
          name="trash-outline"
          size={18}
          color="#EF4444"
        />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 120,
    borderRadius: 19,
    marginBottom: 13,
    padding: 15,
    overflow: 'hidden',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },

  accent: {
    position: 'absolute',
    left: 0,
    top: 15,
    bottom: 15,
    width: 4,
    borderRadius: 5,
  },

  content: {
    flex: 1,
    paddingLeft: 5,
    paddingRight: 5,
  },

  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },

  info: {
    flex: 1,
    marginLeft: 11,
    marginRight: 8,
  },

  title: {
    fontSize: 14,
    fontWeight: '800',
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },

  date: {
    fontSize: 10,
    color: '#9CA3AF',
    marginLeft: 4,
  },

  description: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 12,
    paddingRight: 35,
  },

  deleteButton: {
    position: 'absolute',
    right: 11,
    bottom: 11,
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
});