import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { TradeProvider } from './context/TradeContext'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Portfolio from './pages/Portfolio'
import Leaderboard from './pages/Leaderboard'
import News from './pages/News'
import Tutorial from './pages/Tutorial'
import PrivateRoute from './components/PrivateRoute'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <TradeProvider>
        <Router>
          <div className="min-h-screen bg-gray-50 dark:bg-dark-900 text-gray-900 dark:text-white transition-colors">
            <Navbar />
            <main className="container mx-auto px-4 py-6">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/portfolio" element={
                  <PrivateRoute>
                    <Portfolio />
                  </PrivateRoute>
                } />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/news" element={<News />} />
                <Route path="/tutorial" element={<Tutorial />} />
              </Routes>
            </main>
            
            {/* Footer */}
            <footer className="mt-12 border-t border-gray-200 dark:border-dark-800 py-8">
              <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  <div>
                    <div className="flex items-center space-x-2 mb-4">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold">DT</span>
                      </div>
                      <span className="text-xl font-bold">DemoTrader</span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400">
                      Learn trading with virtual money in a risk-free environment.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Platform</h4>
                    <ul className="space-y-2">
                      <li><a href="/" className="text-gray-600 dark:text-gray-400 hover:text-blue-500 transition-colors">Dashboard</a></li>
                      <li><a href="/portfolio" className="text-gray-600 dark:text-gray-400 hover:text-blue-500 transition-colors">Portfolio</a></li>
                      <li><a href="/leaderboard" className="text-gray-600 dark:text-gray-400 hover:text-blue-500 transition-colors">Leaderboard</a></li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Resources</h4>
                    <ul className="space-y-2">
                      <li><a href="/tutorial" className="text-gray-600 dark:text-gray-400 hover:text-blue-500 transition-colors">Tutorial</a></li>
                      <li><a href="/news" className="text-gray-600 dark:text-gray-400 hover:text-blue-500 transition-colors">Market News</a></li>
                      <li><a href="#" className="text-gray-600 dark:text-gray-400 hover:text-blue-500 transition-colors">Learning Center</a></li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Legal</h4>
                    <ul className="space-y-2">
                      <li><a href="#" className="text-gray-600 dark:text-gray-400 hover:text-blue-500 transition-colors">Privacy Policy</a></li>
                      <li><a href="#" className="text-gray-600 dark:text-gray-400 hover:text-blue-500 transition-colors">Terms of Service</a></li>
                      <li><a href="#" className="text-gray-600 dark:text-gray-400 hover:text-blue-500 transition-colors">Disclaimer</a></li>
                    </ul>
                  </div>
                </div>
                
                <div className="mt-8 pt-8 border-t border-gray-200 dark:border-dark-700 text-center text-gray-500 dark:text-gray-400 text-sm">
                  <p>© 2024 DemoTrader. This is a simulation platform for educational purposes only.</p>
                  <p className="mt-1">Virtual trading involves no real money. Market data is simulated for demonstration.</p>
                </div>
              </div>
            </footer>
          </div>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'var(--color-dark-800)',
                color: '#fff',
                border: '1px solid var(--color-dark-600)',
              },
            }}
          />
        </Router>
      </TradeProvider>
    </AuthProvider>
  )
}

export default App