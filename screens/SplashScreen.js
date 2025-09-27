import React, { useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  ActivityIndicator, 
  Animated, 
  Dimensions, 
  Text, 
  View,
  ImageBackground 
} from 'react-native';

const { width } = Dimensions.get('window');

export default function SplashScreen({ navigation }) {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.sequence([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        friction: 6,
      }),
    ]).start();

    const timer = setTimeout(() => {
      navigation.replace('Welcome');
    }, 3000);

    return () => clearTimeout(timer);
  }, [logoOpacity, textOpacity, scale, navigation]);

  return (
    <ImageBackground
      source={require('../assets/fondo.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <Animated.Image
          source={require('../assets/logo.png')}
          style={[
            styles.logo,
            { opacity: logoOpacity, transform: [{ scale }] }
          ]}
          resizeMode="contain"
        />
        <Animated.Text style={[styles.subtitle, { opacity: textOpacity }]}>
          Entrena tu mente de manera divertida
        </Animated.Text>
        <ActivityIndicator size="large" color="#fff" style={styles.indicator} />
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: width * 0.55,
    height: width * 0.55,
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '400',
    color: '#f5f5f5',
    textAlign: 'center',
    marginBottom: 15,
    letterSpacing: 0.5,
  },
  indicator: {
    marginTop: 30,
  },
});
