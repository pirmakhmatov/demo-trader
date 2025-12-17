import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// Sizning Firebase konfiguratsiyangiz (Firebase Console'dan olgan)
const firebaseConfig = {
  apiKey: "AIzaSyBdA9dWPR4C81wcRVRmFvlEd0FN3pL7Ads",
  authDomain: "demotrade-2ab2a.firebaseapp.com",
  projectId: "demotrade-2ab2a",
  storageBucket: "demotrade-2ab2a.firebasestorage.app",
  messagingSenderId: "573596105530",
  appId: "1:573596105530:web:98aa24093c7c617da7ae03",
  measurementId: "G-CM7GLE7FDS"
};

// Firebase initialization'ni try-catch ichiga oling
let app, auth, db, analytics;

try {
  // Initialize Firebase app
  app = initializeApp(firebaseConfig);
  console.log("✅ Firebase app initialized successfully");
  
  // Initialize Firebase services
  auth = getAuth(app);
  db = getFirestore(app);
  
  // Initialize Analytics only in browser environment
  if (typeof window !== "undefined") {
    analytics = getAnalytics(app);
    console.log("✅ Firebase Analytics initialized");
  }
  
} catch (error) {
  console.error("❌ Firebase initialization error:", error);
  
  // Development uchun fallback - mock services
  if (process.env.NODE_ENV === "development") {
    console.warn("⚠️ Using mock Firebase services for development");
    
    // Mock services
    app = { name: "[DEFAULT]", options: {}, automaticDataCollectionEnabled: false };
    
    auth = {
      currentUser: null,
      async signInWithEmailAndPassword(email, password) {
        console.log("Mock sign in:", email);
        const mockUser = { 
          email, 
          uid: "mock-user-" + Date.now(),
          emailVerified: true 
        };
        this.currentUser = mockUser;
        localStorage.setItem("demo-user", JSON.stringify(mockUser));
        return { user: mockUser };
      },
      async createUserWithEmailAndPassword(email, password) {
        console.log("Mock sign up:", email);
        const mockUser = { 
          email, 
          uid: "mock-user-" + Date.now(),
          emailVerified: true 
        };
        this.currentUser = mockUser;
        localStorage.setItem("demo-user", JSON.stringify(mockUser));
        return { user: mockUser };
      },
      async signOut() {
        this.currentUser = null;
        localStorage.removeItem("demo-user");
      },
      onAuthStateChanged(callback) {
        // Check for demo user in localStorage
        const userData = localStorage.getItem("demo-user");
        const user = userData ? JSON.parse(userData) : null;
        
        // Call immediately
        callback(user);
        
        // Simulate async behavior
        const interval = setInterval(() => {
          const updatedUserData = localStorage.getItem("demo-user");
          const updatedUser = updatedUserData ? JSON.parse(updatedUserData) : null;
          if (JSON.stringify(user) !== JSON.stringify(updatedUser)) {
            callback(updatedUser);
          }
        }, 1000);
        
        return () => clearInterval(interval);
      }
    };
    
    db = {
      collection: (name) => ({
        doc: (id) => ({
          get: async () => ({
            exists: () => {
              const data = localStorage.getItem(`firestore_${name}_${id}`);
              return !!data;
            },
            data: () => {
              const data = localStorage.getItem(`firestore_${name}_${id}`);
              return data ? JSON.parse(data) : null;
            }
          }),
          set: async (data) => {
            localStorage.setItem(`firestore_${name}_${id}`, JSON.stringify(data));
            return Promise.resolve();
          },
          update: async (data) => {
            const existing = localStorage.getItem(`firestore_${name}_${id}`);
            const merged = existing ? { ...JSON.parse(existing), ...data } : data;
            localStorage.setItem(`firestore_${name}_${id}`, JSON.stringify(merged));
            return Promise.resolve();
          }
        })
      })
    };
    
    analytics = {
      logEvent: (name, params) => {
        console.log("📊 Mock Analytics:", name, params);
      }
    };
  }
}

export { app, auth, db, analytics };
export default app;