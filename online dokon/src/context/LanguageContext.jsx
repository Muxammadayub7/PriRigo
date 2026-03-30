import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { defaultLanguage, languages, uiText } from '../data/translations'

const STORAGE_KEY = 'online-dokon-language'

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    if (typeof window === 'undefined') {
      return defaultLanguage
    }

    return window.localStorage.getItem(STORAGE_KEY) ?? defaultLanguage
  })

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, language)
  }, [language])

  const value = useMemo(
    () => ({
      language,
      languages,
      setLanguage,
      t: (key) => uiText[key]?.[language] ?? uiText[key]?.[defaultLanguage] ?? key,
    }),
    [language],
  )

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error('useLanguage must be used inside LanguageProvider')
  }

  return context
}
