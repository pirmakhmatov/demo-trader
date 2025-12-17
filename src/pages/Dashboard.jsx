import { useTrade } from '../context/TradeContext'
import StockCard from '../components/StockCard'
import { motion } from 'framer-motion'
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  PieChart as PieChartIcon,
  LineChart,
  BarChart3,
  Wallet,
  Target,
  RefreshCw,
  Filter,
  Search
} from 'lucide-react'
import { 
  LineChart as RechartsLineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts'

const Dashboard = () => {
  const { wallet, portfolioValue, totalGainLoss, stocks, portfolio } = useTrade()

  // Sample data for charts
  const portfolioData = portfolio.map(item => ({
    name: item.name.split(' ')[0],
    value: item.quantity * (stocks.find(s => s.id === item.id)?.price || item.avgPrice),
    quantity: item.quantity
  }))

  const marketTrendData = [
    { time: '9:00', price: 174.50 },
    { time: '10:00', price: 175.20 },
    { time: '11:00', price: 174.80 },
    { time: '12:00', price: 175.80 },
    { time: '13:00', price: 176.50 },
    { time: '14:00', price: 175.90 },
    { time: '15:00', price: 175.30 },
    { time: '16:00', price: 175.00 },
  ]

  const performanceData = [
    { month: 'Jan', gain: 1200 },
    { month: 'Feb', gain: 1900 },
    { month: 'Mar', gain: 1500 },
    { month: 'Apr', gain: 2200 },
    { month: 'May', gain: 1800 },
    { month: 'Jun', gain: 2400 },
  ]

  const COLORS = ['#00f3ff', '#00ff88', '#9d00ff', '#ff00ff', '#ff9900', '#ff3366']

  const stats = [
    {
      title: 'Wallet Balance',
      value: `$${wallet.toLocaleString()}`,
      icon: <Wallet className="w-5 h-5" />,
      change: '+2.5%',
      trend: 'up',
      color: 'bg-blue-500/10 text-blue-400',
      borderColor: 'border-blue-500/30'
    },
    {
      title: 'Portfolio Value',
      value: `$${portfolioValue.toLocaleString()}`,
      icon: <PieChartIcon className="w-5 h-5" />,
      change: '+5.2%',
      trend: 'up',
      color: 'bg-purple-500/10 text-purple-400',
      borderColor: 'border-purple-500/30'
    },
    {
      title: 'Total Gain/Loss',
      value: `$${totalGainLoss.toLocaleString()}`,
      icon: totalGainLoss >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />,
      change: totalGainLoss >= 0 ? `+${((totalGainLoss / 10000) * 100).toFixed(1)}%` : `${((totalGainLoss / 10000) * 100).toFixed(1)}%`,
      trend: totalGainLoss >= 0 ? 'up' : 'down',
      color: totalGainLoss >= 0 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400',
      borderColor: totalGainLoss >= 0 ? 'border-green-500/30' : 'border-red-500/30'
    },
    {
      title: 'Daily Volume',
      value: '42',
      icon: <BarChart3 className="w-5 h-5" />,
      change: '+18%',
      trend: 'up',
      color: 'bg-cyan-500/10 text-cyan-400',
      borderColor: 'border-cyan-500/30'
    }
  ]

  const quickActions = [
    {
      title: 'Market Analysis',
      description: 'Detailed market trends',
      icon: <LineChart className="w-5 h-5" />,
      color: 'bg-gradient-to-br from-blue-500 to-cyan-500'
    },
    {
      title: 'Set Targets',
      description: 'Create trading goals',
      icon: <Target className="w-5 h-5" />,
      color: 'bg-gradient-to-br from-purple-500 to-pink-500'
    },
    {
      title: 'Auto Trading',
      description: 'Configure bots',
      icon: <RefreshCw className="w-5 h-5" />,
      color: 'bg-gradient-to-br from-green-500 to-emerald-500'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Trading Dashboard</h1>
          <p className="text-gray-400 mt-1">Monitor and trade with virtual funds in real-time</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
            <input
              type="text"
              placeholder="Search stocks..."
              className="pl-10 pr-4 py-2 bg-dark-800 border border-dark-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 w-full md:w-64"
            />
          </div>
          <button className="px-4 py-2 bg-dark-800 border border-dark-600 rounded-lg text-white hover:bg-dark-700 transition-colors flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`bg-dark-800 rounded-xl p-5 border ${stat.borderColor} hover:border-opacity-50 transition-all`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2.5 rounded-lg ${stat.color}`}>
                {stat.icon}
              </div>
              <span className={`text-sm font-medium px-2 py-1 rounded-full ${stat.trend === 'up' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                {stat.change}
              </span>
            </div>
            <p className="text-3xl font-bold text-white mb-1">{stat.value}</p>
            <p className="text-gray-400 text-sm">{stat.title}</p>
            <div className="mt-4 h-1.5 w-full bg-dark-700 rounded-full overflow-hidden">
              <div 
                className={`h-full ${stat.trend === 'up' ? 'bg-gradient-to-r from-green-500 to-emerald-500' : 'bg-gradient-to-r from-red-500 to-orange-500'} rounded-full`}
                style={{ width: '75%' }}
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Market Trend Chart */}
        <div className="bg-dark-800 rounded-xl p-5 border border-dark-600">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-white">Market Trend</h3>
              <p className="text-gray-400 text-sm">NASDAQ: AAPL - Last 24 hours</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-400 text-sm font-medium">+2.94%</span>
              <TrendingUp className="w-4 h-4 text-green-400" />
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={marketTrendData}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f3ff" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00f3ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis 
                  dataKey="time" 
                  stroke="#9CA3AF" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#9CA3AF" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip
                  contentStyle={{ 
                    backgroundColor: '#1F2937',
                    border: '1px solid #4B5563',
                    borderRadius: '8px',
                    color: 'white'
                  }}
                  formatter={(value) => [`$${value}`, 'Price']}
                  labelStyle={{ color: '#9CA3AF' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="price" 
                  stroke="#00f3ff" 
                  strokeWidth={2}
                  fill="url(#colorPrice)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Portfolio Distribution */}
        <div className="bg-dark-800 rounded-xl p-5 border border-dark-600">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-white">Portfolio Distribution</h3>
              <p className="text-gray-400 text-sm">Asset allocation</p>
            </div>
            <div className="text-gray-400 text-sm">
              Total: ${portfolioValue.toLocaleString()}
            </div>
          </div>
          <div className="h-64 flex items-center">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={portfolioData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {portfolioData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: '#1F2937',
                      border: '1px solid #4B5563',
                      borderRadius: '8px',
                      color: 'white'
                    }}
                    formatter={(value) => [`$${value}`, 'Value']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 pl-4">
              <div className="space-y-3">
                {portfolioData.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-white text-sm">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-white font-medium">${item.value.toLocaleString()}</div>
                      <div className="text-gray-400 text-xs">{item.quantity} shares</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Performance Chart */}
        <div className="bg-dark-800 rounded-xl p-5 border border-dark-600 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-white">Monthly Performance</h3>
              <p className="text-gray-400 text-sm">Gains over the last 6 months</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gradient-to-r from-green-500 to-emerald-500" />
                <span className="text-gray-400 text-sm">Gains</span>
              </div>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis 
                  dataKey="month" 
                  stroke="#9CA3AF" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#9CA3AF" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip
                  contentStyle={{ 
                    backgroundColor: '#1F2937',
                    border: '1px solid #4B5563',
                    borderRadius: '8px',
                    color: 'white'
                  }}
                  formatter={(value) => [`$${value}`, 'Gain']}
                />
                <Bar 
                  dataKey="gain" 
                  radius={[4, 4, 0, 0]}
                  fill="url(#colorGradient)"
                />
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00ff88" />
                    <stop offset="100%" stopColor="#00ff88" stopOpacity={0.7} />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Market Overview and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Market Overview */}
        <div className="lg:col-span-2">
          <div className="bg-dark-800 rounded-xl p-5 border border-dark-600">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Market Overview</h3>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1.5 text-sm bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors">
                  Stocks
                </button>
                <button className="px-3 py-1.5 text-sm bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors">
                  Crypto
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stocks.slice(0, 4).map((stock, index) => (
                <motion.div
                  key={stock.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <StockCard stock={stock} />
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-dark-800 rounded-xl p-5 border border-dark-600">
          <h3 className="text-lg font-semibold text-white mb-6">Quick Actions</h3>
          <div className="space-y-4">
            {quickActions.map((action, index) => (
              <motion.button
                key={action.title}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full p-4 bg-dark-700 rounded-xl border border-dark-600 hover:border-blue-500/50 transition-all text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-lg ${action.color} group-hover:scale-110 transition-transform`}>
                    {action.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-white group-hover:text-blue-400 transition-colors">
                      {action.title}
                    </h4>
                    <p className="text-gray-400 text-sm mt-1">{action.description}</p>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
          
          {/* Recent Activity */}
          <div className="mt-8">
            <h4 className="font-semibold text-white mb-4">Recent Activity</h4>
            <div className="space-y-3">
              {[
                { action: 'Bought', asset: 'AAPL', quantity: '5 shares', time: '2 min ago' },
                { action: 'Sold', asset: 'GOOGL', quantity: '2 shares', time: '15 min ago' },
                { action: 'Bought', asset: 'BTC', quantity: '0.1 BTC', time: '1 hour ago' },
              ].map((activity, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-dark-600 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded ${activity.action === 'Bought' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                      {activity.action === 'Bought' ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <p className="text-white text-sm">{activity.action} {activity.asset}</p>
                      <p className="text-gray-400 text-xs">{activity.quantity}</p>
                    </div>
                  </div>
                  <span className="text-gray-400 text-xs">{activity.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard