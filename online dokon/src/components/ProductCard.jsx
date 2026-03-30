import { useLanguage } from '../context/LanguageContext'
import { getLocalizedText } from '../data/translations'
import ProductVisual from './ProductVisual'
import { formatSom } from '../utils/currency'

function ProductCard({ product, onViewProduct, onAddToCart }) {
  const { language, t } = useLanguage()
  const openProduct = () => onViewProduct(product.id)

  return (
    <article
      className="product-card"
      onClick={openProduct}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          openProduct()
        }
      }}
      role="button"
      tabIndex={0}
    >
      <div
        className={`product-card__frame${product.imageSrc ? ' has-photo' : ''}`}
        style={{ background: product.background }}
      >
        <div className="product-card__glow" />
        <div className={`product-card__image${product.imageSrc ? ' has-photo' : ''}`}>
          <ProductVisual product={product} />
        </div>
      </div>

      <div className="product-card__colors" aria-label={t('availableColors')}>
        {product.colors.map((color, index) => (
          <span
            key={`${product.id}-${color}`}
            className={`product-card__dot${index === 0 ? ' is-active' : ''}`}
            style={{ backgroundColor: color }}
          />
        ))}
      </div>

      <div className="product-card__body">
        <span className="product-card__category">
          {getLocalizedText(product.category, language)}
        </span>
        <h3>{getLocalizedText(product.name, language)}</h3>
        <p>{getLocalizedText(product.description, language)}</p>
      </div>

      <div className="product-card__footer">
        <strong>{formatSom(product.price)}</strong>

        <div className="product-card__actions">
          <button
            onClick={(event) => {
              event.stopPropagation()
              onViewProduct(product.id)
            }}
          >
            {t('view')}
          </button>
          <button
            onClick={(event) => {
              event.stopPropagation()
              onAddToCart(product)
            }}
          >
            {t('addToCart')}
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
