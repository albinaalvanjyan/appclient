import React, { useState } from "react";
import { registerServiceWorkerAndSubscribe } from "./pushManager";

const SERVER_BASE = "https://app-1-lo7d.onrender.com";

function App() {
  const [userToken, setUserToken] = useState(null);
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  // Подписка на пуши
  async function initPushFlow() {
    try {
      setStatus("Initializing...");

      // ====== Создаём или получаем userToken ======
      let token = userToken;
      if (!token) {
        const res = await fetch(`${SERVER_BASE}/create-user`, { method: "POST" });
        const json = await res.json();
        token = json.userToken;
        setUserToken(token);
        console.log("✅ User token:", token);
      }

      // ====== Web Push (Desktop + Android Chrome) ======
      if ("serviceWorker" in navigator && "PushManager" in window) {
        try {
          const vkRes = await fetch(`${SERVER_BASE}/vapidPublicKey`);
          const { publicKey } = await vkRes.json();

          const subscription = await registerServiceWorkerAndSubscribe(publicKey);
          await fetch(`${SERVER_BASE}/register-subscription`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userToken: token, subscription }),
          });
          console.log("✅ Web Push подписка сохранена");
        } catch (err) {
          console.warn("Web Push не поддерживается:", err);
        }
      } else {
        console.warn("Web Push не поддерживается в этом браузере");
      }

      // ====== FCM Push (iOS Safari/Chrome) ======
      try {
        const fcmToken = await requestFCMToken();
        if (fcmToken) {
          await fetch(`${SERVER_BASE}/register-fcm`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userToken: token, fcmToken }),
          });
          console.log("✅ FCM токен сохранён:", fcmToken);
        } else {
          console.warn("FCM токен не получен — возможно, браузер не поддерживает");
        }
      } catch (err) {
        console.warn("FCM не работает:", err);
      }

      setStatus("Subscribed");
      alert("Subscribed for push!");
    } catch (err) {
      console.error("Ошибка подписки:", err);
      setStatus(err.message);
    }
  }

  // Отправка пуша с сервером
  async function addItem() {
    if (!message) return alert("Введите сообщение");
    try {
      await fetch(`${SERVER_BASE}/add-item`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      setMessage("");
      console.log("✅ Сообщение отправлено");
    } catch (err) {
      console.error("Ошибка отправки сообщения:", err);
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <h1>Mini Push Demo</h1>
      <p>Status: {status}</p>
      <button onClick={initPushFlow}>Subscribe for Push</button>
      <div style={{ marginTop: 12 }}>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Message"
        />
        <button onClick={addItem} style={{ marginLeft: 8 }}>
          Add Item + Push
        </button>
      </div>
    </div>
  );
}

export default App;
