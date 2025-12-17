import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, TrendingUp, TrendingDown, CheckCircle } from 'lucide-react';
import QuantitySelector from './QuantitySelector';

const TradeModal = ({ 
  isOpen, 
  onClose, 
  stock, 
  type, // 'buy' or 'sell'
  onTrade,
  walletBalance,
  portfolioItem
}) => {
  const [step, setStep] = useState(1); // 1: quantity, 2: confirm
  const [quantity, setQuantity] = useState(1);
  const [amount, setAmount] = useState(stock?.price || 0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen || !stock) return null;

  const currentPrice = stock.price;
  const maxQuantity = type === 'buy' 
    ? Math.floor(walletBalance / currentPrice)
    : (portfolioItem?.quantity || 0);
  
  const maxAmount = type === 'buy' 
    ? walletBalance
    : (portfolioItem?.quantity || 0) * currentPrice;

  const handleQuantityUpdate = (qty, amt) => {
    setQuantity(qty);
    setAmount(amt);
  };

  const handleConfirm = async () => {
    if (step === 1) {
      setStep(2);
      return;
    }

    setIsProcessing(true);
    
    try {
      const success = await onTrade(stock.id, quantity);
      
      if (success) {
        setIsSuccess(true);
        setTimeout(() => {
          onClose();
          setIsSuccess(false);
          setStep(1);
        }, 2000);
      }
    } catch (error) {
      console.error('Trade error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const totalCost = quantity * currentPrice;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-dark-900 rounded-2xl border border-dark-600 w-full max-w-md mx-4 overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className={`p-6 ${type === 'buy' ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/10' : 'bg-gradient-to-r from-red-500/20 to-orange-500/10'}`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${type === 'buy' ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                    {type === 'buy' ? (
                      <TrendingUp className="w-6 h-6 text-green-400" />
                    ) : (
                      <TrendingDown className="w-6 h-6 text-red-400" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      {type === 'buy' ? 'Buy' : 'Sell'} {stock.symbol}
                    </h2>
                    <p className="text-gray-300">{stock.name}</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-dark-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Current Price</p>
                  <p className="text-2xl font-bold text-white">${currentPrice.toLocaleString()}</p>
                </div>
                <div className={`px-3 py-1 rounded-full ${stock.change >= 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}%
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              {isSuccess ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4"
                  >
                    <CheckCircle className="w-8 h-8 text-green-400" />
                  </motion.div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Trade Successful!
                  </h3>
                  <p className="text-gray-400">
                    You {type === 'buy' ? 'bought' : 'sold'} {quantity} {stock.symbol}
                  </p>
                </motion.div>
              ) : (
                <>
                  {step === 1 ? (
                    <QuantitySelector
                      symbol={stock.symbol}
                      currentPrice={currentPrice}
                      maxQuantity={maxQuantity}
                      maxAmount={maxAmount}
                      walletBalance={walletBalance}
                      onConfirm={handleQuantityUpdate}
                    />
                  ) : (
                    <div className="space-y-6">
                      {/* Confirmation */}
                      <div className="bg-dark-800 rounded-xl p-6 border border-dark-600">
                        <h3 className="text-lg font-semibold text-white mb-4">Order Summary</h3>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between items-center py-2 border-b border-dark-600">
                            <span className="text-gray-400">Action</span>
                            <span className={`font-semibold ${type === 'buy' ? 'text-green-400' : 'text-red-400'}`}>
                              {type === 'buy' ? 'BUY' : 'SELL'}
                            </span>
                          </div>
                          
                          <div className="flex justify-between items-center py-2 border-b border-dark-600">
                            <span className="text-gray-400">Asset</span>
                            <span className="text-white font-medium">{stock.name} ({stock.symbol})</span>
                          </div>
                          
                          <div className="flex justify-between items-center py-2 border-b border-dark-600">
                            <span className="text-gray-400">Quantity</span>
                            <span className="text-white font-medium">
                              {quantity} {stock.symbol}
                            </span>
                          </div>
                          
                          <div className="flex justify-between items-center py-2 border-b border-dark-600">
                            <span className="text-gray-400">Price per unit</span>
                            <span className="text-white font-medium">
                              ${currentPrice.toLocaleString()}
                            </span>
                          </div>
                          
                          <div className="flex justify-between items-center py-2 border-b border-dark-600">
                            <span className="text-gray-400">Estimated Fees</span>
                            <span className="text-white font-medium">$0.00</span>
                          </div>
                          
                          <div className="flex justify-between items-center pt-2">
                            <span className="text-gray-400 text-lg">Total</span>
                            <span className="text-2xl font-bold text-white">
                              ${totalCost.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Warning/Info */}
                      <div className={`p-4 rounded-lg ${type === 'buy' ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-yellow-500/10 border border-yellow-500/20'}`}>
                        <div className="flex items-start gap-3">
                          <div className={`p-1.5 rounded ${type === 'buy' ? 'bg-blue-500/20' : 'bg-yellow-500/20'}`}>
                            {type === 'buy' ? (
                              <TrendingUp className="w-4 h-4 text-blue-400" />
                            ) : (
                              <TrendingDown className="w-4 h-4 text-yellow-400" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-white mb-1">
                              {type === 'buy' ? 'Buy Order' : 'Sell Order'}
                            </p>
                            <p className="text-sm text-gray-300">
                              {type === 'buy' 
                                ? 'This order will be executed immediately at market price.'
                                : 'Proceeds will be added to your wallet immediately.'
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={onClose}
                      className="flex-1 py-3 bg-dark-800 text-white rounded-lg border border-dark-600 hover:bg-dark-700 transition-colors"
                      disabled={isProcessing}
                    >
                      Cancel
                    </button>
                    
                    <button
                      onClick={handleConfirm}
                      disabled={isProcessing || quantity <= 0 || amount <= 0}
                      className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                        type === 'buy'
                          ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white'
                          : 'bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {isProcessing ? (
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Processing...
                        </div>
                      ) : step === 1 ? (
                        `Review ${type === 'buy' ? 'Buy' : 'Sell'} Order`
                      ) : (
                        `Confirm ${type === 'buy' ? 'Buy' : 'Sell'}`
                      )}
                    </button>
                  </div>

                  {/* Step Indicator */}
                  <div className="flex items-center justify-center mt-6">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-blue-500 text-white' : 'bg-dark-700 text-gray-400'}`}>
                        1
                      </div>
                      <div className={`w-12 h-1 ${step >= 2 ? 'bg-blue-500' : 'bg-dark-700'}`} />
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-blue-500 text-white' : 'bg-dark-700 text-gray-400'}`}>
                        2
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TradeModal;