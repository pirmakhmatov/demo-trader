import { useState } from 'react';
import { motion } from 'framer-motion'
import { useTrade } from '../context/TradeContext'
import { TrendingUp, TrendingDown, BarChart3, ExternalLink } from 'lucide-react'
import TradeModal from './TradeModal'

const StockCard = ({ stock }) => {
  const { buyStock, sellStock, wallet, portfolio } = useTrade()
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false)
  const [tradeType, setTradeType] = useState('buy') // 'buy' or 'sell'

  const { id, name, price, change, symbol, category } = stock

  const isPositive = change >= 0
  const colorClass = isPositive ? 'text-green-400' : 'text-red-400'
  const bgColorClass = isPositive ? 'bg-green-500/10' : 'bg-red-500/10'
  const borderColorClass = isPositive ? 'border-green-500/30' : 'border-red-500/30'

  const portfolioItem = portfolio.find(p => p.id === id)
  const ownedQuantity = portfolioItem?.quantity || 0
  const ownedValue = ownedQuantity * price

  const handleTradeClick = (type) => {
    setTradeType(type)
    setIsTradeModalOpen(true)
  }

  const handleTrade = async (stockId, quantity) => {
    if (tradeType === 'buy') {
      return buyStock(stockId, quantity)
    } else {
      return sellStock(stockId, quantity)
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4, transition: { duration: 0.2 } }}
        className={`bg-dark-800 rounded-xl p-4 border ${borderColorClass} transition-all hover:shadow-xl`}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${category === 'crypto' ? 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20' : 'bg-gradient-to-br from-blue-500/20 to-cyan-500/20'}`}>
              <span className="font-bold text-white">{symbol.substring(0, 2)}</span>
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">{symbol}</h3>
              <p className="text-gray-400 text-sm">{name}</p>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-semibold ${bgColorClass} ${colorClass}`}>
            {category.toUpperCase()}
          </div>
        </div>

        <div className="mb-5">
          <div className="flex items-end justify-between mb-2">
            <div>
              <p className="text-2xl font-bold text-white">${price.toLocaleString()}</p>
              <div className={`flex items-center mt-2 ${colorClass}`}>
                {isPositive ? (
                  <TrendingUp className="w-4 h-4 mr-1" />
                ) : (
                  <TrendingDown className="w-4 h-4 mr-1" />
                )}
                <span className="font-medium">{Math.abs(change).toFixed(2)}%</span>
                <span className="ml-2 text-gray-400 text-sm">24h</span>
              </div>
            </div>
            
            <motion.div
              animate={{ scale: isPositive ? [1, 1.1, 1] : [1, 0.95, 1] }}
              transition={{ duration: 0.5 }}
              className={`text-2xl ${colorClass}`}
            >
              {isPositive ? '↗' : '↘'}
            </motion.div>
          </div>

          {/* Owned Quantity */}
          {ownedQuantity > 0 && (
            <div className="mt-3 p-3 bg-dark-700 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-gray-400 text-xs">You own</p>
                  <p className="text-white font-medium">
                    {ownedQuantity.toLocaleString()} {symbol}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-gray-400 text-xs">Value</p>
                  <p className="text-white font-medium">
                    ${ownedValue.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="mt-2 w-full bg-dark-600 rounded-full h-1.5">
                <div 
                  className="bg-gradient-to-r from-green-500 to-emerald-500 h-1.5 rounded-full"
                  style={{ width: `${Math.min(100, (ownedValue / wallet) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleTradeClick('buy')}
            className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold py-3 rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            <TrendingUp className="w-4 h-4" />
            BUY
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleTradeClick('sell')}
            disabled={ownedQuantity === 0}
            className={`flex-1 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 ${
              ownedQuantity === 0
                ? 'bg-dark-700 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-red-500 to-orange-500 text-white hover:opacity-90 transition-opacity'
            }`}
          >
            <TrendingDown className="w-4 h-4" />
            SELL
          </motion.button>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2 mt-3">
          <button className="flex-1 py-2 bg-dark-700 rounded-lg text-sm text-gray-300 hover:bg-dark-600 transition-colors flex items-center justify-center gap-1">
            <BarChart3 className="w-3 h-3" />
            Chart
          </button>
          <button className="flex-1 py-2 bg-dark-700 rounded-lg text-sm text-gray-300 hover:bg-dark-600 transition-colors flex items-center justify-center gap-1">
            <ExternalLink className="w-3 h-3" />
            Details
          </button>
        </div>
      </motion.div>

      {/* Trade Modal */}
      <TradeModal
        isOpen={isTradeModalOpen}
        onClose={() => setIsTradeModalOpen(false)}
        stock={stock}
        type={tradeType}
        onTrade={handleTrade}
        walletBalance={wallet}
        portfolioItem={portfolioItem}
      />
    </>
  )
}

export default StockCard