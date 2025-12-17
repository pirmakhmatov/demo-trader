import { useState, useEffect } from 'react';
import axios from 'axios';

const COINGECKO_API_URL = 'https://api.coingecko.com/api/v3';
// CoinGecko API kalitingizni shu yerga qo'ying
// Agar kalit bo'lmasa, oddiy foydalaning (lekin rate limit kam bo'ladi)
const COINGECKO_API_KEY = 'CG-upk4YxFx2gTgbDpyfhtS18qJ';

const useFetchStocks = () => {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Popular stocks and crypto symbols
  const stockSymbols = [
    { id: 'AAPL', name: 'Apple Inc.', coinGeckoId: 'apple' },
    { id: 'MSFT', name: 'Microsoft', coinGeckoId: 'microsoft' },
    { id: 'GOOGL', name: 'Alphabet Inc.', coinGeckoId: 'google' },
    { id: 'TSLA', name: 'Tesla Inc.', coinGeckoId: 'tesla' },
    { id: 'AMZN', name: 'Amazon.com', coinGeckoId: 'amazon' },
    { id: 'NVDA', name: 'NVIDIA Corp', coinGeckoId: 'nvidia' },
    { id: 'META', name: 'Meta Platforms', coinGeckoId: 'facebook' },
    { id: 'NFLX', name: 'Netflix Inc', coinGeckoId: 'netflix' }
  ];

  const cryptoSymbols = [
    { id: 'BTC', name: 'Bitcoin', coinGeckoId: 'bitcoin' },
    { id: 'ETH', name: 'Ethereum', coinGeckoId: 'ethereum' },
    { id: 'SOL', name: 'Solana', coinGeckoId: 'solana' },
    { id: 'BNB', name: 'Binance Coin', coinGeckoId: 'binancecoin' },
    { id: 'ADA', name: 'Cardano', coinGeckoId: 'cardano' },
    { id: 'XRP', name: 'Ripple', coinGeckoId: 'ripple' },
    { id: 'DOGE', name: 'Dogecoin', coinGeckoId: 'dogecoin' },
    { id: 'DOT', name: 'Polkadot', coinGeckoId: 'polkadot' }
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch crypto data from CoinGecko
        const cryptoData = await fetchCryptoData();
        
        // For stocks, we'll use mock data as CoinGecko doesn't have real stock prices
        const stockData = await fetchStockData();
        
        // Combine both
        const allData = [...stockData, ...cryptoData];
        setStocks(allData);
        
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to fetch market data. Using demo data.');
        
        // Fallback to demo data
        const demoData = generateDemoData();
        setStocks(demoData);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Refresh data every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchCryptoData = async () => {
    try {
      const cryptoIds = cryptoSymbols.map(crypto => crypto.coinGeckoId).join(',');
      
      // API so'rovi uchun parametrlar
      const params = {
        ids: cryptoIds,
        vs_currencies: 'usd',
        include_24hr_change: true,
        include_market_cap: true,
        include_last_updated_at: true
      };

      // Headers
      const headers = {
        'Accept': 'application/json',
        'User-Agent': 'DemoTrader/1.0'
      };

      // Agar API kalit bo'lsa, uni qo'shamiz
      if (COINGECKO_API_KEY && COINGECKO_API_KEY !== 'CG-upk4YxFx2gTgbDpyfhtS18qJ') {
        headers['x_cg_demo_api_key'] = COINGECKO_API_KEY;
      }

      const response = await axios.get(
        `${COINGECKO_API_URL}/simple/price`,
        {
          params: params,
          headers: headers
        }
      );

      // Ma'lumotlarni qayta ishlash
      const cryptoData = cryptoSymbols.map(crypto => {
        const data = response.data[crypto.coinGeckoId];
        if (data) {
          const price = data.usd || 0;
          const change24h = data.usd_24h_change || 0;
          
          return {
            id: crypto.id,
            name: crypto.name,
            price: price,
            change: parseFloat(change24h.toFixed(2)),
            symbol: crypto.id,
            category: 'crypto',
            marketCap: data.usd_market_cap,
            lastUpdated: data.last_updated_at
          };
        }
        return null;
      }).filter(Boolean);

      return cryptoData;
    } catch (err) {
      console.error('Error fetching crypto data:', err);
      // Return demo crypto data if API fails
      return generateDemoCryptoData();
    }
  };

  const fetchStockData = async () => {
    // CoinGecko real stock prices bermaydi, demo ma'lumot ishlatamiz
    return stockSymbols.map(stock => {
      // Generate realistic mock data
      const basePrice = getBasePrice(stock.id);
      const randomChange = (Math.random() - 0.5) * 4; // -2% to +2%
      const currentPrice = basePrice * (1 + randomChange / 100);
      
      return {
        id: stock.id,
        name: stock.name,
        price: parseFloat(currentPrice.toFixed(2)),
        change: parseFloat(randomChange.toFixed(2)),
        symbol: stock.id,
        category: 'stock',
        marketCap: getMarketCap(stock.id)
      };
    });
  };

  // Helper functions for demo data
  const getBasePrice = (symbol) => {
    const prices = {
      'AAPL': 175.25,
      'MSFT': 410.30,
      'GOOGL': 140.50,
      'TSLA': 240.75,
      'AMZN': 175.80,
      'NVDA': 850.00,
      'META': 480.00,
      'NFLX': 620.00
    };
    return prices[symbol] || 100;
  };

  const getMarketCap = (symbol) => {
    const caps = {
      'AAPL': 2800000000000,
      'MSFT': 3100000000000,
      'GOOGL': 1800000000000,
      'TSLA': 750000000000,
      'AMZN': 1800000000000,
      'NVDA': 2100000000000,
      'META': 1200000000000,
      'NFLX': 270000000000
    };
    return caps[symbol] || 100000000000;
  };

  const generateDemoCryptoData = () => {
    return cryptoSymbols.map(crypto => {
      const basePrice = getCryptoBasePrice(crypto.id);
      const randomChange = (Math.random() - 0.5) * 8; // -4% to +4%
      const currentPrice = basePrice * (1 + randomChange / 100);
      
      return {
        id: crypto.id,
        name: crypto.name,
        price: parseFloat(currentPrice.toFixed(2)),
        change: parseFloat(randomChange.toFixed(2)),
        symbol: crypto.id,
        category: 'crypto',
        marketCap: getCryptoMarketCap(crypto.id)
      };
    });
  };

  const getCryptoBasePrice = (symbol) => {
    const prices = {
      'BTC': 46000,
      'ETH': 2500,
      'SOL': 95,
      'BNB': 300,
      'ADA': 0.50,
      'XRP': 0.60,
      'DOGE': 0.08,
      'DOT': 7.50
    };
    return prices[symbol] || 100;
  };

  const getCryptoMarketCap = (symbol) => {
    const caps = {
      'BTC': 900000000000,
      'ETH': 300000000000,
      'SOL': 40000000000,
      'BNB': 45000000000,
      'ADA': 18000000000,
      'XRP': 32000000000,
      'DOGE': 11000000000,
      'DOT': 10000000000
    };
    return caps[symbol] || 1000000000;
  };

  const generateDemoData = () => {
    const allSymbols = [...stockSymbols, ...cryptoSymbols];
    return allSymbols.map(item => {
      const isCrypto = cryptoSymbols.some(c => c.id === item.id);
      const basePrice = isCrypto ? getCryptoBasePrice(item.id) : getBasePrice(item.id);
      const randomChange = (Math.random() - 0.5) * (isCrypto ? 8 : 4);
      const currentPrice = basePrice * (1 + randomChange / 100);
      
      return {
        id: item.id,
        name: item.name,
        price: parseFloat(currentPrice.toFixed(2)),
        change: parseFloat(randomChange.toFixed(2)),
        symbol: item.id,
        category: isCrypto ? 'crypto' : 'stock'
      };
    });
  };

  return { stocks, loading, error, refresh: () => setLoading(true) };
};

export default useFetchStocks;