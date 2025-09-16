import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

// Конфиг Firebase (без legacy API key)
const firebaseConfig = {
  apiKey: "ANY_STRING", // нужен для инициализации, но пушам не обязателен
  authDomain: "pushapp.firebaseapp.com",
  projectId: "pushapp-860ef",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "1008006407591",
  appId: "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

// Получение FCM токена для браузера
export async function registerFirebasePush(vapidKey) {
  try {
    const token = await getToken(messaging, { vapidKey });
    if (token) console.log("FCM Token:", token);
    return token;
  } catch (err) {
    console.error("FCM error:", err);
    return null;
  }
}

// Получение сообщений на фронте
export function onMessageListener(callback) {
  onMessage(messaging, callback);
}
