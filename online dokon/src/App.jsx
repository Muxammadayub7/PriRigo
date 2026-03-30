import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Login from './pages/Login'
import Admin from './pages/Admin'
import { LanguageProvider } from './context/LanguageContext'
import { StoreProvider } from './context/StoreContext'
import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('home')
  const [selectedProductId, setSelectedProductId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [theme, setTheme] = useState(() => window.localStorage.getItem('prorig-theme') ?? 'light')

  useEffect(() => {
    window.localStorage.setItem('prorig-theme', theme)
    document.body.dataset.theme = theme
  }, [theme])

  const openPage = (page, productId = null) => {
    setCurrentPage(page)
    setSelectedProductId(productId)
  }

  const submitSearch = () => {
    setCurrentPage('home')
    setSelectedProductId(null)
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'product':
        return <Product productId={selectedProductId} onNavigate={openPage} />
      case 'cart':
        return <Cart onNavigate={openPage} />
      case 'login':
        return <Login onNavigate={openPage} />
      case 'admin':
        return <Admin onNavigate={openPage} />
      case 'home':
      default:
        return <Home onNavigate={openPage} searchQuery={searchQuery} />
    }
  }

  return (
    <LanguageProvider>
      <StoreProvider>
        <div className={`app app--${theme}`}>
          <Navbar
            onNavigate={openPage}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSearchSubmit={submitSearch}
            theme={theme}
            onToggleTheme={() => setTheme((current) => (current === 'light' ? 'dark' : 'light'))}
          />
          <main className="page-container">{renderPage()}</main>
        </div>
      </StoreProvider>
    </LanguageProvider>
  )
}

export default App
