import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "cf_token";
const USER_KEY = "cf_user";

export async function saveAuth(token: string, user: any) {
  await AsyncStorage.multiSet([
    [TOKEN_KEY, token],
    [USER_KEY, JSON.stringify(user)],
  ]);
}

export async function getAuth() {
  const [tokenEntry, userEntry] = await AsyncStorage.multiGet([
    TOKEN_KEY,
    USER_KEY,
  ]);
  const token = tokenEntry[1];
  const user = userEntry[1] ? JSON.parse(userEntry[1]) : null;
  return { token, user };
}

export async function clearAuth() {
  await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
}
