import { useState } from 'react';
import { motion } from 'framer-motion';
import { Minus, Plus, Maximize2 } from 'lucide-react';

const QuantitySelector = ({ 
  symbol, 
  currentPrice, 
  maxQuantity, 
  maxAmount, 
  walletBalance,
  onConfirm 
}) => {
  const [quantity, setQuantity] = useState(1);
  const [amount, setAmount] = useState(currentPrice);
  const [isAmountMode, setIsAmountMode] = useState(false);

  const handleQuantityChange = (value) => {
    const newQuantity = Math.max(0, Math.min(maxQuantity, value));
    setQuantity(newQuantity);
    setAmount(parseFloat((newQuantity * currentPrice).toFixed(2)));
  };

  const handleAmountChange = (value) => {
    const newAmount = Math.max(0, Math.min(maxAmount, value));
    setAmount(newAmount);
    setQuantity(parseFloat((newAmount / currentPrice).toFixed(4)));
  };

  const quickAmounts = [100, 500, 1000, 5000];
  const quickPercentages = [25, 50, 75, 100];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-4">
        <h3 className="text-xl font-semibold text-white">Trade {symbol}</h3>
        <p className="text-gray-400">Current Price: ${currentPrice.toLocaleString()}</p>
      </div>

      {/* Mode Toggle */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setIsAmountMode(false)}
          className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
            !isAmountMode
              ? 'bg-blue-500 text-white'
              : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
          }`}
        >
          Quantity
        </button>
        <button
          onClick={() => setIsAmountMode(true)}
          className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
            isAmountMode
              ? 'bg-blue-500 text-white'
              : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
          }`}
        >
          Amount (USD)
        </button>
      </div>

      {/* Input Section */}
      <div className="bg-dark-800 rounded-xl p-4 border border-dark-600">
        {!isAmountMode ? (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-gray-400 text-sm">Quantity</label>
              <span className="text-gray-400 text-sm">
                Max: {maxQuantity.toLocaleString()} {symbol}
              </span>
            </div>
            <div className="flex items-center gap-2 mb-4">
              <button
                onClick={() => handleQuantityChange(quantity - 1)}
                className="p-2 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              
              <div className="flex-1">
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => handleQuantityChange(parseFloat(e.target.value) || 0)}
                  className="w-full bg-transparent text-2xl font-bold text-white text-center focus:outline-none"
                  min="0"
                  max={maxQuantity}
                  step="0.01"
                />
              </div>
              
              <button
                onClick={() => handleQuantityChange(quantity + 1)}
                className="p-2 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-gray-400 text-sm">Amount (USD)</label>
              <span className="text-gray-400 text-sm">
                Max: ${maxAmount.toLocaleString()}
              </span>
            </div>
            <div className="relative mb-4">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">$</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => handleAmountChange(parseFloat(e.target.value) || 0)}
                className="w-full bg-transparent text-2xl font-bold text-white pl-8 pr-4 py-2 focus:outline-none"
                min="0"
                max={maxAmount}
                step="0.01"
              />
            </div>
          </div>
        )}

        {/* Quick Amount Buttons */}
        <div className="mb-4">
          <p className="text-gray-400 text-sm mb-2">Quick Amounts:</p>
          <div className="grid grid-cols-4 gap-2">
            {quickAmounts.map((amt) => (
              <button
                key={amt}
                onClick={() => {
                  setIsAmountMode(true);
                  handleAmountChange(Math.min(amt, maxAmount));
                }}
                className="py-2 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors text-sm"
              >
                ${amt}
              </button>
            ))}
          </div>
        </div>

        {/* Percentage Buttons */}
        <div>
          <p className="text-gray-400 text-sm mb-2">Percentage of Balance:</p>
          <div className="grid grid-cols-4 gap-2">
            {quickPercentages.map((percent) => (
              <button
                key={percent}
                onClick={() => {
                  const maxValue = isAmountMode ? maxAmount : maxQuantity;
                  const value = (maxValue * percent) / 100;
                  if (isAmountMode) {
                    handleAmountChange(value);
                  } else {
                    handleQuantityChange(value);
                  }
                }}
                className="py-2 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors text-sm relative group"
              >
                {percent}%
                <span className="absolute bottom-full mb-1 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-dark-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                  ${((isAmountMode ? maxAmount : (maxQuantity * currentPrice)) * percent / 100).toLocaleString()}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-dark-800 rounded-xl p-4 border border-dark-600">
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-400">Quantity</span>
            <span className="text-white font-medium">
              {quantity.toLocaleString()} {symbol}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Total Cost</span>
            <span className="text-white font-medium">${amount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Remaining Balance</span>
            <span className="text-white font-medium">
              ${(walletBalance - amount).toLocaleString()}
            </span>
          </div>
          <div className="pt-2 border-t border-dark-600">
            <div className="flex justify-between">
              <span className="text-gray-400">Cost per share</span>
              <span className="text-white font-medium">
                ${currentPrice.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Max Button */}
      <div className="flex gap-2">
        <button
          onClick={() => {
            if (isAmountMode) {
              handleAmountChange(maxAmount);
            } else {
              handleQuantityChange(maxQuantity);
            }
          }}
          className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:opacity-90 transition-opacity"
        >
          <Maximize2 className="w-4 h-4" />
          Use Max
        </button>
      </div>
    </div>
  );
};

const getColorForSymbol = (symbol) => {
  const colors = {
    'AAPL': '#00f3ff',
    'GOOGL': '#00ff88',
    'MSFT': '#9d00ff',
    'TSLA': '#ff00ff',
    'BTC': '#ff9900',
    'ETH': '#3366ff',
    'SOL': '#00ccff',
    'AMZN': '#ff3366'
  };
  return colors[symbol] || '#888';
};

export default QuantitySelector;