import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyDzdMzfTodvwffQX3_DoFFek2I7YeL_b0M",
  authDomain: "novelle-fd9d9.firebaseapp.com",
  projectId: "novelle-fd9d9",
  storageBucket: "novelle-fd9d9.firebasestorage.app",
  messagingSenderId: "249970623380",
  appId: "1:249970623380:web:86d6ecbfe0d012903c4581",
  measurementId: "G-P55NSVVNPN"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);