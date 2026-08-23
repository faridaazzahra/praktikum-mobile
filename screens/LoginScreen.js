// // import React, { useState } from 'react';
// // import {
// //   View,
// //   Text,
// //   TextInput,
// //   TouchableOpacity,
// //   StyleSheet,
// //   Alert,
// // } from 'react-native';
// // import { supabase } from '../utils/supabase';

// // export default function LoginScreen() {
// //   const [email, setEmail] = useState('');
// //   const [password, setPassword] = useState('');
// //   const [loading, setLoading] = useState(false);

// //   const handleSignUp = async () => {
// //     if (!email || !password) {
// //       Alert.alert('Error', 'Email dan password wajib diisi');
// //       return;
// //     }
// //     if (password.length < 6) {
// //       Alert.alert('Error', 'Password minimal 6 karakter');
// //       return;
// //     }
// //     setLoading(true);
// //     const { error } = await supabase.auth.signUp({ email, password });
// //     setLoading(false);
// //     if (error) {
// //       console.log('SignUp error:', error);
// //       Alert.alert('Sign Up gagal', error.message);
// //     } else {
// //       Alert.alert('Sukses', 'Akun berhasil dibuat, silakan login');
// //     }
// //   };

// //   const handleLogin = async () => {
// //     if (!email || !password) {
// //       Alert.alert('Error', 'Email dan password wajib diisi');
// //       return;
// //     }
// //     if (password.length < 6) {
// //       Alert.alert('Error', 'Password minimal 6 karakter');
// //       return;
// //     }
// //     setLoading(true);
// //     const { error } = await supabase.auth.signInWithPassword({ email, password });
// //     setLoading(false);
// //     if (error) {
// //       console.log('Login error:', error);
// //       Alert.alert('Login gagal', error.message);
// //     }
// //     // Jika sukses, navigasi otomatis karena listener di AppNavigator
// //   };

// //   return (
// //     <View style={styles.container}>
// //       <Text style={styles.title}>Catatan & Todo App</Text>
// //       <TextInput
// //         style={styles.input}
// //         placeholder="Email"
// //         value={email}
// //         onChangeText={setEmail}
// //         autoCapitalize="none"
// //         keyboardType="email-address"
// //       />
// //       <TextInput
// //         style={styles.input}
// //         placeholder="Password (min 6 karakter)"
// //         value={password}
// //         onChangeText={setPassword}
// //         secureTextEntry
// //         autoCapitalize="none"
// //       />
// //       <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
// //         <Text style={styles.buttonText}>{loading ? 'Loading...' : 'Login'}</Text>
// //       </TouchableOpacity>
// //       <TouchableOpacity style={[styles.button, styles.secondary]} onPress={handleSignUp} disabled={loading}>
// //         <Text style={styles.buttonText}>Daftar Akun</Text>
// //       </TouchableOpacity>
// //     </View>
// //   );
// // }

// // const styles = StyleSheet.create({
// //   container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
// //   title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 30 },
// //   input: {
// //     borderWidth: 1,
// //     borderColor: '#ccc',
// //     borderRadius: 8,
// //     padding: 12,
// //     marginBottom: 16,
// //     backgroundColor: '#fff',
// //   },
// //   button: {
// //     backgroundColor: '#007AFF',
// //     padding: 14,
// //     borderRadius: 8,
// //     alignItems: 'center',
// //     marginBottom: 12,
// //   },
// //   secondary: { backgroundColor: '#34C759' },
// //   buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
// // });

// import React, { useRef, useState } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   Alert,
//   Animated,
//   KeyboardAvoidingView,
//   Platform,
//   ScrollView,
// } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import { supabase } from '../utils/supabase';
// import useThemeStore from '../stores/useThemeStore';

// export default function LoginScreen() {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);

//   const scale = useRef(new Animated.Value(0.85)).current;
//   const opacity = useRef(new Animated.Value(0)).current;

//   const { isDark, toggleTheme } = useThemeStore();

//   React.useEffect(() => {
//     Animated.parallel([
//       Animated.spring(scale, {
//         toValue: 1,
//         friction: 7,
//         useNativeDriver: true,
//       }),
//       Animated.timing(opacity, {
//         toValue: 1,
//         duration: 600,
//         useNativeDriver: true,
//       }),
//     ]).start();
//   }, []);

//   const background = isDark ? '#0F1115' : '#F5F7FB';
//   const card = isDark ? '#181B21' : '#FFFFFF';
//   const text = isDark ? '#FFFFFF' : '#171A21';
//   const secondary = isDark ? '#9CA3AF' : '#6B7280';
//   const inputBg = isDark ? '#22262E' : '#F7F8FA';
//   const border = isDark ? '#303641' : '#E5E7EB';

//   const handleSignUp = async () => {
//     if (!email || !password) {
//       Alert.alert('Oops 👀', 'Email dan password wajib diisi.');
//       return;
//     }

//     if (password.length < 6) {
//       Alert.alert('Password terlalu pendek 🔐', 'Password minimal 6 karakter.');
//       return;
//     }

//     try {
//       setLoading(true);

//       const { error } = await supabase.auth.signUp({
//         email: email.trim(),
//         password,
//       });

//       if (error) throw error;

//       Alert.alert(
//         'Berhasil 🎉',
//         'Akun berhasil dibuat. Silakan login menggunakan akun tersebut.'
//       );
//     } catch (error) {
//       Alert.alert('Pendaftaran gagal', error.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleLogin = async () => {
//     if (!email || !password) {
//       Alert.alert('Oops 👀', 'Email dan password wajib diisi.');
//       return;
//     }

//     try {
//       setLoading(true);

//       const { error } = await supabase.auth.signInWithPassword({
//         email: email.trim(),
//         password,
//       });

//       if (error) throw error;
//     } catch (error) {
//       Alert.alert(
//         'Login gagal 🔐',
//         'Email atau password yang kamu masukkan salah.'
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <KeyboardAvoidingView
//       style={{ flex: 1, backgroundColor: background }}
//       behavior={Platform.OS === 'ios' ? 'padding' : undefined}
//     >
//       <ScrollView
//         contentContainerStyle={styles.scroll}
//         keyboardShouldPersistTaps="handled"
//       >
//         <Animated.View
//           style={[
//             styles.container,
//             {
//               opacity,
//               transform: [{ scale }],
//             },
//           ]}
//         >
//           <TouchableOpacity
//             style={[styles.themeButton, { backgroundColor: card }]}
//             onPress={toggleTheme}
//           >
//             <Ionicons
//               name={isDark ? 'sunny-outline' : 'moon-outline'}
//               size={22}
//               color={text}
//             />
//           </TouchableOpacity>

//           <View style={styles.logoCircle}>
//             <Ionicons name="document-text" size={45} color="#FFFFFF" />
//           </View>

//           <Text style={[styles.title, { color: text }]}>
//             CatatanKu
//           </Text>

//           <Text style={[styles.subtitle, { color: secondary }]}>
//             Simpan ide, catatan, dan tugasmu dengan mudah.
//           </Text>

//           <View style={[styles.card, { backgroundColor: card }]}>
//             <Text style={[styles.welcome, { color: text }]}>
//               Selamat datang 👋
//             </Text>

//             <Text style={[styles.description, { color: secondary }]}>
//               Login untuk melanjutkan ke aplikasi.
//             </Text>

//             <View
//               style={[
//                 styles.inputContainer,
//                 { backgroundColor: inputBg, borderColor: border },
//               ]}
//             >
//               <Ionicons
//                 name="mail-outline"
//                 size={20}
//                 color={secondary}
//               />

//               <TextInput
//                 style={[styles.input, { color: text }]}
//                 placeholder="Email"
//                 placeholderTextColor={secondary}
//                 value={email}
//                 onChangeText={setEmail}
//                 autoCapitalize="none"
//                 keyboardType="email-address"
//               />
//             </View>

//             <View
//               style={[
//                 styles.inputContainer,
//                 { backgroundColor: inputBg, borderColor: border },
//               ]}
//             >
//               <Ionicons
//                 name="lock-closed-outline"
//                 size={20}
//                 color={secondary}
//               />

//               <TextInput
//                 style={[styles.input, { color: text }]}
//                 placeholder="Password"
//                 placeholderTextColor={secondary}
//                 value={password}
//                 onChangeText={setPassword}
//                 secureTextEntry={!showPassword}
//                 autoCapitalize="none"
//               />

//               <TouchableOpacity
//                 onPress={() => setShowPassword(!showPassword)}
//               >
//                 <Ionicons
//                   name={
//                     showPassword
//                       ? 'eye-outline'
//                       : 'eye-off-outline'
//                   }
//                   size={20}
//                   color={secondary}
//                 />
//               </TouchableOpacity>
//             </View>

//             <TouchableOpacity
//               style={styles.loginButton}
//               onPress={handleLogin}
//               disabled={loading}
//               activeOpacity={0.8}
//             >
//               <Text style={styles.buttonText}>
//                 {loading ? 'Memproses...' : 'Masuk'}
//               </Text>

//               {!loading && (
//                 <Ionicons
//                   name="arrow-forward"
//                   size={20}
//                   color="#FFFFFF"
//                 />
//               )}
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={styles.registerButton}
//               onPress={handleSignUp}
//               disabled={loading}
//             >
//               <Text style={[styles.registerText, { color: text }]}>
//                 Belum punya akun?{' '}
//                 <Text style={{ color: '#007AFF', fontWeight: '700' }}>
//                   Daftar
//                 </Text>
//               </Text>
//             </TouchableOpacity>
//           </View>
//         </Animated.View>
//       </ScrollView>
//     </KeyboardAvoidingView>
//   );
// }

// const styles = StyleSheet.create({
//   scroll: {
//     flexGrow: 1,
//     justifyContent: 'center',
//     padding: 24,
//   },

//   container: {
//     width: '100%',
//     alignItems: 'center',
//   },

//   themeButton: {
//     position: 'absolute',
//     right: 0,
//     top: -10,
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     justifyContent: 'center',
//     alignItems: 'center',
//     elevation: 3,
//   },

//   logoCircle: {
//     width: 85,
//     height: 85,
//     borderRadius: 30,
//     backgroundColor: '#007AFF',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 20,
//     elevation: 8,
//   },

//   title: {
//     fontSize: 34,
//     fontWeight: '800',
//   },

//   subtitle: {
//     fontSize: 14,
//     textAlign: 'center',
//     marginTop: 8,
//     marginBottom: 30,
//     lineHeight: 21,
//   },

//   card: {
//     width: '100%',
//     borderRadius: 24,
//     padding: 22,
//     elevation: 6,
//   },

//   welcome: {
//     fontSize: 22,
//     fontWeight: '800',
//   },

//   description: {
//     marginTop: 6,
//     marginBottom: 22,
//     fontSize: 14,
//   },

//   inputContainer: {
//     height: 54,
//     borderRadius: 15,
//     borderWidth: 1,
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 15,
//     marginBottom: 14,
//   },

//   input: {
//     flex: 1,
//     marginLeft: 12,
//     fontSize: 15,
//   },

//   loginButton: {
//     height: 54,
//     backgroundColor: '#007AFF',
//     borderRadius: 15,
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     gap: 8,
//     marginTop: 8,
//   },

//   buttonText: {
//     color: '#FFFFFF',
//     fontSize: 16,
//     fontWeight: '800',
//   },

//   registerButton: {
//     alignItems: 'center',
//     marginTop: 20,
//   },

//   registerText: {
//     fontSize: 14,
//   },
// });


import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../utils/supabase';
import useThemeStore from '../stores/useThemeStore';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const scale = useRef(new Animated.Value(0.85)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const { isDark, toggleTheme } = useThemeStore();

  React.useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const background = isDark ? '#0F1115' : '#F5F7FB';
  const card = isDark ? '#181B21' : '#FFFFFF';
  const text = isDark ? '#FFFFFF' : '#171A21';
  const secondary = isDark ? '#9CA3AF' : '#6B7280';
  const inputBg = isDark ? '#22262E' : '#F7F8FA';
  const border = isDark ? '#303641' : '#E5E7EB';

  // =========================================================
  // REGISTER
  // =========================================================
  const handleSignUp = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    // Validasi email dan password
    if (!cleanEmail || !cleanPassword) {
      Alert.alert(
        'Data belum lengkap 👀',
        'Email dan password wajib diisi.'
      );
      return;
    }

    // Validasi format email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      Alert.alert(
        'Email tidak valid 📧',
        'Masukkan alamat email yang benar.\nContoh: nama@email.com'
      );
      return;
    }

    // Validasi password
    if (cleanPassword.length < 6) {
      Alert.alert(
        'Password terlalu pendek 🔐',
        'Password minimal 6 karakter.'
      );
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: cleanPassword,
      });

      console.log('SIGN UP DATA:', data);
      console.log('SIGN UP ERROR:', error);

      if (error) {
        // Email sudah terdaftar
        if (
          error.message?.toLowerCase().includes('already registered') ||
          error.message?.toLowerCase().includes('user already registered')
        ) {
          Alert.alert(
            'Email sudah terdaftar ⚠️',
            'Email ini sudah memiliki akun. Silakan login menggunakan email tersebut.'
          );
          return;
        }

        // Email tidak valid
        if (
          error.message?.toLowerCase().includes('invalid email')
        ) {
          Alert.alert(
            'Email tidak valid 📧',
            'Silakan masukkan alamat email yang valid.'
          );
          return;
        }

        // Password terlalu lemah
        if (
          error.message?.toLowerCase().includes('password')
        ) {
          Alert.alert(
            'Password tidak valid 🔐',
            error.message
          );
          return;
        }

        // Error lainnya
        Alert.alert(
          'Pendaftaran gagal ❌',
          error.message || 'Terjadi kesalahan saat membuat akun.'
        );

        return;
      }

      // Jika berhasil
      if (data?.user) {
        // Jika Supabase membutuhkan verifikasi email
        if (!data.session) {
          Alert.alert(
            'Registrasi berhasil 🎉',
            'Akun berhasil dibuat!\n\nSilakan cek email kamu untuk melakukan verifikasi sebelum login.'
          );
        } else {
          Alert.alert(
            'Registrasi berhasil 🎉',
            'Akun berhasil dibuat dan kamu sudah login.'
          );
        }

        // Kosongkan password setelah berhasil
        setPassword('');
      } else {
        Alert.alert(
          'Registrasi berhasil 🎉',
          'Akun berhasil dibuat. Silakan login menggunakan akun tersebut.'
        );

        setPassword('');
      }
    } catch (error) {
      console.log('SIGN UP CATCH ERROR:', error);

      Alert.alert(
        'Pendaftaran gagal ❌',
        error?.message || 'Terjadi kesalahan yang tidak diketahui.'
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // LOGIN
  // =========================================================
  const handleLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      Alert.alert(
        'Data belum lengkap 👀',
        'Email dan password wajib diisi.'
      );
      return;
    }

    try {
      setLoading(true);

      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword,
        });

      console.log('LOGIN DATA:', data);
      console.log('LOGIN ERROR:', error);

      if (error) {
        Alert.alert(
          'Login gagal 🔐',
          error.message ||
            'Email atau password yang kamu masukkan salah.'
        );

        return;
      }

      // LOGIN BERHASIL
      Alert.alert(
        'Login berhasil 🎉',
        'Selamat datang kembali!'
      );

      /*
       * JANGAN ubah navigasi kamu di sini.
       * Kalau sebelumnya kamu mempunyai router/navigation
       * setelah login, letakkan kembali di sini.
       */

    } catch (error) {
      console.log('LOGIN CATCH ERROR:', error);

      Alert.alert(
        'Login gagal ❌',
        error?.message ||
          'Terjadi kesalahan saat melakukan login.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View
          style={[
            styles.container,
            {
              opacity,
              transform: [{ scale }],
            },
          ]}
        >
          <TouchableOpacity
            style={[styles.themeButton, { backgroundColor: card }]}
            onPress={toggleTheme}
          >
            <Ionicons
              name={isDark ? 'sunny-outline' : 'moon-outline'}
              size={22}
              color={text}
            />
          </TouchableOpacity>

          <View style={styles.logoCircle}>
            <Ionicons
              name="document-text"
              size={45}
              color="#FFFFFF"
            />
          </View>

          <Text style={[styles.title, { color: text }]}>
            CatatanKu
          </Text>

          <Text style={[styles.subtitle, { color: secondary }]}>
            Simpan ide, catatan, dan tugasmu dengan mudah.
          </Text>

          <View
            style={[
              styles.card,
              { backgroundColor: card },
            ]}
          >
            <Text style={[styles.welcome, { color: text }]}>
              Selamat datang 👋
            </Text>

            <Text
              style={[
                styles.description,
                { color: secondary },
              ]}
            >
              Login untuk melanjutkan ke aplikasi.
            </Text>

            {/* EMAIL */}
            <View
              style={[
                styles.inputContainer,
                {
                  backgroundColor: inputBg,
                  borderColor: border,
                },
              ]}
            >
              <Ionicons
                name="mail-outline"
                size={20}
                color={secondary}
              />

              <TextInput
                style={[styles.input, { color: text }]}
                placeholder="Email"
                placeholderTextColor={secondary}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                editable={!loading}
              />
            </View>

            {/* PASSWORD */}
            <View
              style={[
                styles.inputContainer,
                {
                  backgroundColor: inputBg,
                  borderColor: border,
                },
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={secondary}
              />

              <TextInput
                style={[styles.input, { color: text }]}
                placeholder="Password"
                placeholderTextColor={secondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
              />

              <TouchableOpacity
                onPress={() =>
                  setShowPassword(!showPassword)
                }
                disabled={loading}
              >
                <Ionicons
                  name={
                    showPassword
                      ? 'eye-outline'
                      : 'eye-off-outline'
                  }
                  size={20}
                  color={secondary}
                />
              </TouchableOpacity>
            </View>

            {/* LOGIN */}
            <TouchableOpacity
              style={styles.loginButton}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Memproses...' : 'Masuk'}
              </Text>

              {!loading && (
                <Ionicons
                  name="arrow-forward"
                  size={20}
                  color="#FFFFFF"
                />
              )}
            </TouchableOpacity>

            {/* REGISTER */}
            <TouchableOpacity
              style={styles.registerButton}
              onPress={handleSignUp}
              disabled={loading}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.registerText,
                  { color: text },
                ]}
              >
                Belum punya akun?{' '}
                <Text
                  style={{
                    color: '#007AFF',
                    fontWeight: '700',
                  }}
                >
                  Daftar
                </Text>
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },

  container: {
    width: '100%',
    alignItems: 'center',
  },

  themeButton: {
    position: 'absolute',
    right: 0,
    top: -10,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },

  logoCircle: {
    width: 85,
    height: 85,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    elevation: 8,
  },

  title: {
    fontSize: 34,
    fontWeight: '800',
  },

  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 30,
    lineHeight: 21,
  },

  card: {
    width: '100%',
    borderRadius: 24,
    padding: 22,
    elevation: 6,
  },

  welcome: {
    fontSize: 22,
    fontWeight: '800',
  },

  description: {
    marginTop: 6,
    marginBottom: 22,
    fontSize: 14,
  },

  inputContainer: {
    height: 54,
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 14,
  },

  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
  },

  loginButton: {
    height: 54,
    backgroundColor: '#007AFF',
    borderRadius: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },

  registerButton: {
    alignItems: 'center',
    marginTop: 20,
  },

  registerText: {
    fontSize: 14,
  },
});