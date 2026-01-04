import { useEffect, useState } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";
import { getAuth } from "./storage";

export function useAuthGuard() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      const { token } = await getAuth();
      setIsLoggedIn(!!token);
    })();
  }, []);

  const requireAuth = () => {
    if (isLoggedIn) return true;
    Alert.alert(
      "Login required",
      "You have to sign in first to use CampusFlow features.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Go to sign in",
          onPress: () => router.replace("/sign-in" as never),
        },
      ]
    );
    return false;
  };

  return { isLoggedIn, requireAuth };
}
