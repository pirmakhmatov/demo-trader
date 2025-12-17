import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from 'firebase/auth';
import { auth, db } from '../firebase/config';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [firebaseError, setFirebaseError] = useState(null);

  // Check if Firebase auth is available
  useEffect(() => {
    const initializeAuth = () => {
      try {
        if (!auth) {
          throw new Error('Firebase auth not initialized');
        }

        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          console.log('Auth state changed:', firebaseUser ? firebaseUser.email : 'No user');
          
          if (firebaseUser) {
            // User is signed in
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              emailVerified: firebaseUser.emailVerified,
              photoURL: firebaseUser.photoURL
            });
            
            // Create or update user document in Firestore
            await ensureUserDocument(firebaseUser);
          } else {
            // User is signed out
            setUser(null);
          }
          
          setLoading(false);
        });

        return unsubscribe;
      } catch (error) {
        console.error('Firebase auth initialization error:', error);
        setFirebaseError('Firebase authentication not available. Using demo mode.');
        setLoading(false);
        
        // Use localStorage as fallback
        const savedUser = localStorage.getItem('demo-user');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      }
    };

    initializeAuth();
  }, []);

  // Ensure user document exists in Firestore
  const ensureUserDocument = async (firebaseUser) => {
    try {
      if (!db) {
        console.warn('Firestore not available, skipping user document creation');
        return;
      }

      const userRef = doc(db, 'users', firebaseUser.uid);
      const userDoc = await getDoc(userRef);

      if (!userDoc.exists()) {
        // Create new user document
        await setDoc(userRef, {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          wallet: 10000,
          portfolio: [],
          badges: [
            { id: 1, name: 'First Trade', earned: false, description: 'Make your first trade' },
            { id: 2, name: 'Risk Taker', earned: false, description: 'Make 5 trades in one day' },
            { id: 3, name: '100% Gain', earned: false, description: 'Double your initial investment' },
            { id: 4, name: 'Top Trader', earned: false, description: 'Reach top 10 on leaderboard' },
          ],
          profileCompleted: false
        });
        console.log('Created new user document in Firestore');
      }
    } catch (error) {
      console.error('Error ensuring user document:', error);
    }
  };

  // Email/Password Signup
  const signup = async (email, password, displayName = '') => {
    try {
      // Validate email format
      if (!email || !email.includes('@')) {
        throw new Error('Please enter a valid email address');
      }

      // Validate password
      if (!password || password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      console.log('Attempting signup with email:', email);

      // Create user with email and password
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      // Update profile with display name if provided
      if (displayName) {
        await updateProfile(firebaseUser, { displayName });
      }

      // Create user document in Firestore
      await ensureUserDocument(firebaseUser);

      toast.success('Account created successfully!');
      
      return {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName || displayName || email.split('@')[0],
        emailVerified: firebaseUser.emailVerified
      };
    } catch (error) {
      console.error('Signup error:', error);
      
      let errorMessage = 'Failed to create account';
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = 'Email already in use';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Invalid email address';
          break;
        case 'auth/operation-not-allowed':
          errorMessage = 'Email/password accounts are not enabled';
          break;
        case 'auth/weak-password':
          errorMessage = 'Password is too weak';
          break;
        case 'auth/configuration-not-found':
          errorMessage = 'Firebase not configured. Using demo mode.';
          // Fallback to localStorage
          return createDemoUser(email, password, displayName);
        default:
          errorMessage = error.message || 'Failed to create account';
      }
      
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Email/Password Login
  const login = async (email, password) => {
    try {
      // Validate email
      if (!email || !email.includes('@')) {
        throw new Error('Please enter a valid email address');
      }

      console.log('Attempting login with email:', email);

      // Sign in with email and password
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      toast.success('Logged in successfully!');
      
      return {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0],
        emailVerified: firebaseUser.emailVerified
      };
    } catch (error) {
      console.error('Login error:', error);
      
      let errorMessage = 'Failed to login';
      switch (error.code) {
        case 'auth/invalid-credential':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
          errorMessage = 'Invalid email or password';
          break;
        case 'auth/user-disabled':
          errorMessage = 'Account has been disabled';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Too many failed attempts. Try again later';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Invalid email address';
          break;
        case 'auth/configuration-not-found':
          errorMessage = 'Firebase not configured. Using demo mode.';
          // Fallback to localStorage
          return loginDemoUser(email, password);
        default:
          errorMessage = error.message || 'Failed to login';
      }
      
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Google Sign In
  const googleSignIn = async () => {
    try {
      console.log('Attempting Google sign in');
      
      const provider = new GoogleAuthProvider();
      // Add scopes if needed
      provider.addScope('profile');
      provider.addScope('email');
      
      const userCredential = await signInWithPopup(auth, provider);
      const firebaseUser = userCredential.user;

      // Create user document in Firestore
      await ensureUserDocument(firebaseUser);

      toast.success('Logged in with Google!');
      
      return {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
        photoURL: firebaseUser.photoURL,
        emailVerified: firebaseUser.emailVerified
      };
    } catch (error) {
      console.error('Google sign in error:', error);
      
      let errorMessage = 'Failed to sign in with Google';
      switch (error.code) {
        case 'auth/popup-closed-by-user':
          errorMessage = 'Sign in cancelled';
          break;
        case 'auth/popup-blocked':
          errorMessage = 'Popup blocked by browser. Please allow popups for this site';
          break;
        case 'auth/unauthorized-domain':
          errorMessage = 'This domain is not authorized for Google sign in';
          break;
        case 'auth/configuration-not-found':
          errorMessage = 'Firebase not configured. Please use email/password instead.';
          toast.error(errorMessage);
          throw new Error(errorMessage);
        default:
          errorMessage = error.message || 'Failed to sign in with Google';
      }
      
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Logout
  const logout = async () => {
    try {
      await signOut(auth);
      toast.success('Logged out successfully!');
    } catch (error) {
      console.error('Logout error:', error);
      // Still clear localStorage
      localStorage.removeItem('demo-user');
      toast.success('Logged out!');
    }
  };

  // Demo user functions (fallback when Firebase is not available)
  const createDemoUser = (email, password, displayName = '') => {
    console.log('Creating demo user (Firebase not available)');
    
    const demoUser = {
      uid: 'demo-' + Date.now(),
      email: email,
      displayName: displayName || email.split('@')[0],
      emailVerified: true,
      isDemo: true
    };
    
    localStorage.setItem('demo-user', JSON.stringify(demoUser));
    setUser(demoUser);
    
    toast.success('Demo account created! (Using local storage)');
    return demoUser;
  };

  const loginDemoUser = (email, password) => {
    console.log('Logging in demo user (Firebase not available)');
    
    // Simple validation for demo
    if (!email || !email.includes('@')) {
      throw new Error('Please enter a valid email address');
    }
    
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }
    
    const demoUser = {
      uid: 'demo-' + Date.now(),
      email: email,
      displayName: email.split('@')[0],
      emailVerified: true,
      isDemo: true
    };
    
    localStorage.setItem('demo-user', JSON.stringify(demoUser));
    setUser(demoUser);
    
    toast.success('Demo login successful! (Using local storage)');
    return demoUser;
  };

  // Check if Firebase is available
  const isFirebaseAvailable = () => {
    return auth && typeof auth.createUserWithEmailAndPassword === 'function';
  };

  const value = {
    user,
    signup,
    login,
    googleSignIn,
    logout,
    loading,
    firebaseError,
    isFirebaseAvailable: isFirebaseAvailable()
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};