import { useEffect, useRef, useState } from 'react'
import logo from '../assets/logo (2).png'
import { cities, getLocalizedText } from '../data/translations'
import { useLanguage } from '../context/LanguageContext'
import { useStore } from '../context/StoreContext'

const CITY_STORAGE_KEY = 'online-dokon-city'

function Navbar({ onNavigate, searchQuery, onSearchChange, onSearchSubmit, theme, onToggleTheme }) {
  const { cartItems } = useStore()
  const { language, languages, setLanguage, t } = useLanguage()
  const [isLanguageOpen, setIsLanguageOpen] = useState(false)
  const [isCityOpen, setIsCityOpen] = useState(false)
  const [city, setCity] = useState(() => window.localStorage.getItem(CITY_STORAGE_KEY) ?? 'tashkent')
  const languageMenuRef = useRef(null)
  const cityMenuRef = useRef(null)
  const activeLanguage =
    languages.find((item) => item.value === language) ?? languages[0]
  const activeCity = cities.find((item) => item.value === city) ?? cities[0]
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)

  useEffect(() => {
    window.localStorage.setItem(CITY_STORAGE_KEY, city)
  }, [city])

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!languageMenuRef.current?.contains(event.target)) {
        setIsLanguageOpen(false)
      }

      if (!cityMenuRef.current?.contains(event.target)) {
        setIsCityOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsLanguageOpen(false)
        setIsCityOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <div className="navbar__lead">
          <div className="city-menu" ref={cityMenuRef}>
            <button
              className={`city-switcher${isCityOpen ? ' is-open' : ''}`}
              type="button"
              onClick={() => setIsCityOpen((current) => !current)}
            >
              <span className="city-switcher__pin">GP</span>
              <span className="city-switcher__text">
                <small>{t('city')}</small>
                <strong>{getLocalizedText(activeCity.label, language)}</strong>
              </span>
              <span className="language-switcher__caret">{isCityOpen ? '^' : 'v'}</span>
            </button>

            {isCityOpen ? (
              <div className="language-dropdown" role="listbox">
                {cities.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    className={`language-dropdown__item${
                      item.value === city ? ' is-active' : ''
                    }`}
                    onClick={() => {
                      setCity(item.value)
                      setIsCityOpen(false)
                    }}
                  >
                    <span className="language-dropdown__flag">GP</span>
                    <span>{getLocalizedText(item.label, language)}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <button className="brand-button" onClick={() => onNavigate('home')}>
            <img className="brand-logo" src={logo} alt="ProRig logo" />
            <span>
              <strong>ProRig</strong>
              <small>{t('homeLabel')}</small>
            </span>
          </button>
        </div>

        <form
          className="search-box"
          onSubmit={(event) => {
            event.preventDefault()
            onSearchSubmit()
          }}
        >
          <span className="search-icon">Q</span>
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </form>

        <nav className="nav-actions">
          <button className="nav-icon-button" onClick={onToggleTheme}>
            <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
          </button>

          <button className="nav-icon-button" onClick={() => onNavigate('admin')}>
            <span>Admin</span>
          </button>

          <div className="language-menu" ref={languageMenuRef}>
            <button
              className={`language-switcher${isLanguageOpen ? ' is-open' : ''}`}
              type="button"
              onClick={() => setIsLanguageOpen((current) => !current)}
              aria-expanded={isLanguageOpen}
              aria-haspopup="listbox"
            >
              <span className="language-switcher__flag">{activeLanguage.flag}</span>
              <span className="language-switcher__text">{activeLanguage.label}</span>
              <span className="language-switcher__caret">{isLanguageOpen ? '^' : 'v'}</span>
            </button>

            {isLanguageOpen ? (
              <div className="language-dropdown" role="listbox">
                {languages.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    className={`language-dropdown__item${
                      item.value === language ? ' is-active' : ''
                    }`}
                    onClick={() => {
                      setLanguage(item.value)
                      setIsLanguageOpen(false)
                    }}
                  >
                    <span className="language-dropdown__flag">{item.flag}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <button className="nav-icon-button" onClick={() => onNavigate('cart')}>
            <span>{t('cart')}</span>
            <span className="nav-count">{cartCount}</span>
          </button>

          <button className="login-button" onClick={() => onNavigate('login')}>
            {t('login')}
          </button>
        </nav>
      </div>
    </header>
  )
}

export default Navbar
