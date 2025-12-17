import React, { createContext, useContext, useState, useEffect } from 'react';
import { doc, setDoc, getDoc, updateDoc, collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import useFetchStocks from '../hooks/useFetchStocks';
import { toast } from 'react-hot-toast';

const TradeContext = createContext();

export const useTrade = () => useContext(TradeContext);

export const TradeProvider = ({ children }) => {
  const { stocks: realStocks, loading: stocksLoading } = useFetchStocks();
  
  const [user, setUser] = useState(null);
  const [wallet, setWallet] = useState(10000);
  const [portfolio, setPortfolio] = useState([]);
  const [badges, setBadges] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [darkMode, setDarkMode] = useState(true);
  const [loading, setLoading] = useState(true);
  const [firebaseReady, setFirebaseReady] = useState(false);

  // Check if Firebase is properly initialized
  useEffect(() => {
    const checkFirebase = async () => {
      try {
        if (db && typeof db.collection === 'function') {
          console.log('✅ Firebase Firestore is ready');
          setFirebaseReady(true);
        } else {
          console.warn('⚠️ Firebase Firestore not available, using localStorage');
          setFirebaseReady(false);
        }
      } catch (error) {
        console.error('Firebase check error:', error);
        setFirebaseReady(false);
      }
    };

    checkFirebase();
  }, []);

  // Auth state listener
  useEffect(() => {
    if (!firebaseReady) {
      // Use localStorage as fallback
      const userData = localStorage.getItem('demo-user');
      const savedUser = userData ? JSON.parse(userData) : null;
      setUser(savedUser);
      loadUserDataFromLocalStorage(savedUser);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        await loadUserData(firebaseUser.uid);
        await loadLeaderboard();
      } else {
        // Reset to defaults when logged out
        setWallet(10000);
        setPortfolio([]);
        setBadges([
          { id: 1, name: 'First Trade', earned: false, description: 'Make your first trade' },
          { id: 2, name: 'Risk Taker', earned: false, description: 'Make 5 trades in one day' },
          { id: 3, name: '100% Gain', earned: false, description: 'Double your initial investment' },
          { id: 4, name: 'Top Trader', earned: false, description: 'Reach top 10 on leaderboard' },
        ]);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, [firebaseReady]);

  // Load user data from Firestore
  const loadUserData = async (userId) => {
    if (!firebaseReady) {
      console.warn('Firebase not ready, using localStorage fallback');
      loadUserDataFromLocalStorage({ uid: userId });
      return;
    }

    try {
      const userDocRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const data = userDoc.data();
        console.log('Loaded user data from Firestore:', data);
        
        setWallet(data.wallet || 10000);
        setPortfolio(data.portfolio || []);
        setBadges(data.badges || getDefaultBadges());
      } else {
        // Create new user document with default data
        const defaultData = {
          email: auth.currentUser?.email || 'demo@user.com',
          wallet: 10000,
          portfolio: [],
          badges: getDefaultBadges(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        await setDoc(userDocRef, defaultData);
        console.log('Created new user document in Firestore');
        
        setWallet(10000);
        setPortfolio([]);
        setBadges(getDefaultBadges());
      }
    } catch (error) {
      console.error('Error loading user data from Firestore:', error);
      toast.error('Failed to load user data from cloud. Using local storage.');
      
      // Fallback to localStorage
      loadUserDataFromLocalStorage({ uid: userId });
    }
  };

  // Load user data from localStorage (fallback)
  const loadUserDataFromLocalStorage = (user) => {
    const userId = user?.uid || 'demo-user';
    const key = `user_${userId}`;
    const savedData = localStorage.getItem(key);
    
    if (savedData) {
      const data = JSON.parse(savedData);
      console.log('Loaded user data from localStorage:', data);
      
      setWallet(data.wallet || 10000);
      setPortfolio(data.portfolio || []);
      setBadges(data.badges || getDefaultBadges());
    } else {
      // Create default data
      const defaultData = {
        wallet: 10000,
        portfolio: [],
        badges: getDefaultBadges()
      };
      
      localStorage.setItem(key, JSON.stringify(defaultData));
      
      setWallet(10000);
      setPortfolio([]);
      setBadges(getDefaultBadges());
    }
  };

  // Save user data to Firestore or localStorage
  const saveUserData = async () => {
    if (!user) return;

    const userId = user.uid;
    const userData = {
      wallet,
      portfolio,
      badges,
      portfolioValue: portfolioValue,
      profit: totalGainLoss,
      trades: portfolio.reduce((acc, item) => acc + (item.trades || 0), 0),
      updatedAt: new Date().toISOString(),
    };

    if (firebaseReady && auth.currentUser) {
      try {
        await updateDoc(doc(db, 'users', userId), userData);
        console.log('User data saved to Firestore');
      } catch (error) {
        console.error('Error saving to Firestore:', error);
        // Fallback to localStorage
        localStorage.setItem(`user_${userId}`, JSON.stringify(userData));
      }
    } else {
      // Save to localStorage
      localStorage.setItem(`user_${userId}`, JSON.stringify(userData));
    }
  };

  // Load leaderboard
  const loadLeaderboard = async () => {
    if (!firebaseReady) {
      // Mock leaderboard for demo
      const mockLeaderboard = [
        { id: '1', email: 'trader1@example.com', portfolioValue: 15000, profit: 5000 },
        { id: '2', email: 'trader2@example.com', portfolioValue: 13000, profit: 3000 },
        { id: '3', email: 'trader3@example.com', portfolioValue: 12000, profit: 2000 },
        { id: '4', email: 'trader4@example.com', portfolioValue: 11000, profit: 1000 },
        { id: '5', email: 'trader5@example.com', portfolioValue: 10500, profit: 500 },
      ];
      setLeaderboard(mockLeaderboard);
      return;
    }

    try {
      const q = query(collection(db, 'users'), orderBy('portfolioValue', 'desc'), limit(10));
      const querySnapshot = await getDocs(q);
      const leaderboardData = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.email && data.portfolioValue) {
          leaderboardData.push({
            id: doc.id,
            email: data.email,
            portfolioValue: data.portfolioValue || 0,
            profit: data.profit || 0,
            trades: data.trades || 0,
          });
        }
      });
      
      // If no data in Firestore, add current user
      if (leaderboardData.length === 0 && user) {
        leaderboardData.push({
          id: user.uid,
          email: user.email || 'Current User',
          portfolioValue: portfolioValue,
          profit: totalGainLoss,
          trades: portfolio.reduce((acc, item) => acc + (item.trades || 0), 0),
        });
      }
      
      setLeaderboard(leaderboardData);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
      // Mock leaderboard on error
      const mockLeaderboard = [
        { id: '1', email: 'demo1@trader.com', portfolioValue: 15000, profit: 5000 },
        { id: '2', email: 'demo2@trader.com', portfolioValue: 13000, profit: 3000 },
      ];
      setLeaderboard(mockLeaderboard);
    }
  };

  // Default badges
  const getDefaultBadges = () => [
    { id: 1, name: 'First Trade', earned: false, description: 'Make your first trade' },
    { id: 2, name: 'Risk Taker', earned: false, description: 'Make 5 trades in one day' },
    { id: 3, name: '100% Gain', earned: false, description: 'Double your initial investment' },
    { id: 4, name: 'Top Trader', earned: false, description: 'Reach top 10 on leaderboard' },
  ];

  // Calculate portfolio value
  const portfolioValue = portfolio.reduce((total, asset) => {
    const stock = realStocks.find(s => s.id === asset.id);
    return total + (asset.quantity * (stock?.price || asset.avgPrice));
  }, 0);

  // Calculate total gain/loss
  const totalGainLoss = portfolio.reduce((total, asset) => {
    const stock = realStocks.find(s => s.id === asset.id);
    const currentValue = asset.quantity * (stock?.price || asset.avgPrice);
    const costBasis = asset.quantity * asset.avgPrice;
    return total + (currentValue - costBasis);
  }, 0);

  // Buy stock function
  const buyStock = async (stockId, quantity) => {
    if (!user) {
      toast.error('Please login to trade');
      return false;
    }

    const stock = realStocks.find(s => s.id === stockId);
    if (!stock) {
      toast.error('Stock not found');
      return false;
    }

    const cost = stock.price * quantity;
    if (cost > wallet) {
      toast.error('Insufficient funds');
      return false;
    }

    try {
      // Update wallet
      const newWallet = wallet - cost;
      setWallet(newWallet);

      // Update portfolio
      setPortfolio(prev => {
        const existing = prev.find(p => p.id === stockId);
        if (existing) {
          const newQuantity = existing.quantity + quantity;
          const newAvgPrice = ((existing.quantity * existing.avgPrice) + (quantity * stock.price)) / newQuantity;
          const newTrades = (existing.trades || 0) + 1;
          
          return prev.map(p => 
            p.id === stockId 
              ? { 
                  ...p, 
                  quantity: newQuantity, 
                  avgPrice: parseFloat(newAvgPrice.toFixed(2)),
                  currentPrice: stock.price,
                  trades: newTrades,
                  lastTrade: new Date().toISOString()
                }
              : p
          );
        } else {
          return [...prev, {
            id: stockId,
            name: stock.name,
            quantity,
            avgPrice: stock.price,
            currentPrice: stock.price,
            trades: 1,
            firstBought: new Date().toISOString(),
            lastTrade: new Date().toISOString()
          }];
        }
      });

      // Check for badges
      checkBadges();

      // Save data
      await saveUserData();

      toast.success(`Bought ${quantity} ${stock.symbol} for $${cost.toLocaleString()}`);
      return true;
    } catch (error) {
      console.error('Error buying stock:', error);
      toast.error('Failed to buy stock');
      return false;
    }
  };

  // Sell stock function
  const sellStock = async (stockId, quantity) => {
    if (!user) {
      toast.error('Please login to trade');
      return false;
    }

    const stock = realStocks.find(s => s.id === stockId);
    const portfolioItem = portfolio.find(p => p.id === stockId);
    
    if (!stock || !portfolioItem) {
      toast.error('Stock not found in portfolio');
      return false;
    }

    if (portfolioItem.quantity < quantity) {
      toast.error('Insufficient quantity to sell');
      return false;
    }

    const revenue = stock.price * quantity;

    try {
      // Update wallet
      const newWallet = wallet + revenue;
      setWallet(newWallet);

      // Update portfolio
      setPortfolio(prev => {
        const updated = prev.map(p => 
          p.id === stockId 
            ? { 
                ...p, 
                quantity: p.quantity - quantity,
                trades: (p.trades || 0) + 1,
                lastTrade: new Date().toISOString()
              }
            : p
        ).filter(p => p.quantity > 0);
        
        return updated;
      });

      // Check for badges
      checkBadges();

      // Save data
      await saveUserData();

      toast.success(`Sold ${quantity} ${stock.symbol} for $${revenue.toLocaleString()}`);
      return true;
    } catch (error) {
      console.error('Error selling stock:', error);
      toast.error('Failed to sell stock');
      return false;
    }
  };

  // Add badge function
  const addBadge = async (badgeId) => {
    const badgeToAdd = badges.find(b => b.id === badgeId);
    if (!badgeToAdd || badgeToAdd.earned) return;

    const updatedBadges = badges.map(badge => 
      badge.id === badgeId 
        ? { ...badge, earned: true, date: new Date().toISOString().split('T')[0] }
        : badge
    );
    
    setBadges(updatedBadges);
    await saveUserData();
    toast.success(`Badge earned: ${badgeToAdd.name}!`);
  };

  // Check for badge achievements
  const checkBadges = () => {
    // Check for first trade badge
    const totalTrades = portfolio.reduce((acc, item) => acc + (item.trades || 0), 0);
    if (totalTrades > 0 && !badges.find(b => b.id === 1 && b.earned)) {
      addBadge(1);
    }

    // Check for risk taker badge
    const today = new Date().toISOString().split('T')[0];
    const todayTrades = portfolio.filter(item => 
      item.lastTrade && item.lastTrade.split('T')[0] === today
    ).reduce((acc, item) => acc + (item.tradesToday || 0), 0);
    
    if (todayTrades >= 5 && !badges.find(b => b.id === 2 && b.earned)) {
      addBadge(2);
    }

    // Check for 100% gain badge
    if (portfolioValue >= 20000 && !badges.find(b => b.id === 3 && b.earned)) {
      addBadge(3);
    }
  };

  // Toggle dark mode
  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode);
  };

  // Reset demo account
  const resetDemoAccount = async () => {
    if (!user) return;

    if (!window.confirm('Are you sure you want to reset your demo account? All trades will be lost.')) {
      return;
    }

    try {
      setWallet(10000);
      setPortfolio([]);
      setBadges(getDefaultBadges());
      
      await saveUserData();
      toast.success('Demo account reset successfully!');
    } catch (error) {
      console.error('Error resetting account:', error);
      toast.error('Failed to reset account');
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading trading data...</p>
        </div>
      </div>
    );
  }

  const value = {
    user,
    wallet,
    portfolio,
    badges,
    stocks: realStocks,
    stocksLoading,
    portfolioValue,
    totalGainLoss,
    leaderboard,
    darkMode,
    firebaseReady,
    buyStock,
    sellStock,
    addBadge,
    toggleDarkMode,
    resetDemoAccount,
  };

  return (
    <TradeContext.Provider value={value}>
      {children}
    </TradeContext.Provider>
  );
};