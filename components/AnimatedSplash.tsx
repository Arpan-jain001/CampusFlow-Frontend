// components/AnimatedSplash.tsx
import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Animated, ImageSourcePropType } from "react-native";
import * as SplashScreen from "expo-splash-screen";

type Props = {
  onDone: () => void;
  logo?: ImageSourcePropType;
};

export default function AnimatedSplash({
  onDone,
  logo = require("../assets/images/splash-icon.png"),
}: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(400),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start(async () => {
      await SplashScreen.hideAsync();
      onDone();
    });
  }, []);

  return (
    <View style={styles.container}>
      <Animated.Image
        source={logo}
        style={[styles.logo, { opacity, transform: [{ scale }] }]}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 180,
    height: 180,
  },
});
