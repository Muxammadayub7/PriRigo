import { useEffect, useRef, useState } from 'react'
import ProductCard from '../components/ProductCard'
import ProductVisual from '../components/ProductVisual'
import { useLanguage } from '../context/LanguageContext'
import { useStore } from '../context/StoreContext'
import { getLocalizedText } from '../data/translations'
import { formatSom } from '../utils/currency'

function Home({ onNavigate, searchQuery }) {
  const { addToCart, products } = useStore()
  const { language, t } = useLanguage()
  const normalizedQuery = searchQuery.trim().toLowerCase()
  const catalogProducts = products
  const categories = [
    t('allItems'),
    ...new Set(catalogProducts.map((product) => getLocalizedText(product.category, language))),
  ]
  const [activeCategory, setActiveCategory] = useState('')
  const catalogRef = useRef(null)
  const filteredProducts = catalogProducts.filter((product) => {
    const matchesCategory =
      !activeCategory || getLocalizedText(product.category, language) === activeCategory
    const searchableText = [
      getLocalizedText(product.name, language),
      getLocalizedText(product.category, language),
      getLocalizedText(product.description, language),
    ]
      .join(' ')
      .toLowerCase()

    return matchesCategory && searchableText.includes(normalizedQuery)
  })
  const featuredProducts = (normalizedQuery ? filteredProducts : products).slice(0, 4)
  const [activeSlide, setActiveSlide] = useState(0)
  const hasResults = filteredProducts.length > 0
  const shouldShowSwiper = !normalizedQuery && featuredProducts.length > 0

  useEffect(() => {
    if (!featuredProducts.length) {
      return undefined
    }

    const intervalId = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % featuredProducts.length)
    }, 4500)

    return () => window.clearInterval(intervalId)
  }, [featuredProducts.length])

  useEffect(() => {
    setActiveSlide(0)
  }, [normalizedQuery, activeCategory])

  useEffect(() => {
    if (activeCategory && !categories.includes(activeCategory)) {
      setActiveCategory('')
    }
  }, [activeCategory, categories])

  const activeProduct = featuredProducts[activeSlide] ?? featuredProducts[0]

  const goPrev = () => {
    setActiveSlide((current) =>
      current === 0 ? featuredProducts.length - 1 : current - 1,
    )
  }

  const goNext = () => {
    setActiveSlide((current) => (current + 1) % featuredProducts.length)
  }

  const showSimilarProducts = () => {
    setActiveCategory(getLocalizedText(activeProduct.category, language))

    window.requestAnimationFrame(() => {
      catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return (
    <section className="catalog-page">
      {shouldShowSwiper ? (
        <section className="hero-swiper">
          <div className="hero-swiper__stage">
            <button className="hero-swiper__side-button hero-swiper__side-button--prev" type="button" onClick={goPrev}>
              {'<'}
            </button>

            <div
              key={activeProduct.id}
              className="hero-swiper__panel"
              onClick={showSimilarProducts}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  showSimilarProducts()
                }
              }}
              role="button"
              tabIndex={0}
            >
              <div className="hero-swiper__copy">
                <p className="hero__eyebrow">{t('newArrivals')}</p>
                <h1>{getLocalizedText(activeProduct.name, language)}</h1>
                <p>{getLocalizedText(activeProduct.description, language)}</p>

                <div className="hero-swiper__meta">
                  <span className="hero-swiper__price">{formatSom(activeProduct.price)}</span>
                  <span className="hero-swiper__category">
                    {getLocalizedText(activeProduct.category, language)}
                  </span>
                </div>

                <div className="hero-swiper__actions">
                  <button
                    onClick={(event) => {
                      event.stopPropagation()
                      onNavigate('product', activeProduct.id)
                    }}
                  >
                    {t('details')}
                  </button>
                  <button
                    onClick={(event) => {
                      event.stopPropagation()
                      addToCart(activeProduct)
                    }}
                  >
                    {t('addToCart')}
                  </button>
                </div>
              </div>

              <div className="hero-swiper__visual">
                <div className="hero-swiper__glow" />
                <div className={`hero-swiper__device${activeProduct.imageSrc ? ' has-photo' : ''}`}>
                  <ProductVisual product={activeProduct} />
                </div>
              </div>
            </div>

            <button className="hero-swiper__side-button hero-swiper__side-button--next" type="button" onClick={goNext}>
              {'>'}
            </button>
          </div>

          <div className="hero-swiper__controls hero-swiper__controls--centered">
            <div className="hero-swiper__dots">
              {featuredProducts.map((product, index) => (
                <button
                  key={product.id}
                  type="button"
                  className={`hero-swiper__dot${
                    index === activeSlide ? ' is-active' : ''
                  }`}
                  onClick={() => setActiveSlide(index)}
                  aria-label={`${getLocalizedText(product.name, language)} ${t('slideLabel')}`}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <div className="catalog-header" ref={catalogRef}>
        <div>
          <p className="hero__eyebrow">{normalizedQuery ? t('searchResults') : t('allItems')}</p>
          <h2>{normalizedQuery ? t('searchedProducts') : t('regularProducts')}</h2>
        </div>
      </div>

      {!normalizedQuery ? (
        <section className="catalog-strip">
          <div className="catalog-strip__copy">
            <p className="hero__eyebrow">{t('catalog')}</p>
            <h3>{t('catalogTitle')}</h3>
            <p>{t('catalogText')}</p>
          </div>

          <div className="catalog-strip__chips">
            {categories.map((category) => {
              const isAll = category === t('allItems')
              const isActive = isAll ? !activeCategory : activeCategory === category

              return (
                <button
                  key={category}
                  type="button"
                  className={`catalog-chip${isActive ? ' is-active' : ''}`}
                  onClick={() => setActiveCategory(isAll ? '' : category)}
                >
                  {category}
                </button>
              )
            })}
          </div>
        </section>
      ) : null}

      {normalizedQuery ? (
        <div className="catalog-search-meta">
          <strong>{t('searchResults')}</strong>
          <span>
            "{searchQuery}" - {filteredProducts.length}
          </span>
        </div>
      ) : null}

      {hasResults ? (
        <div className="products-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewProduct={(id) => onNavigate('product', id)}
              onAddToCart={addToCart}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p>{t('searchEmpty')}</p>
          <button type="button" onClick={() => onNavigate('home')}>
            {t('backToProducts')}
          </button>
        </div>
      )}
    </section>
  )
}

export default Home
