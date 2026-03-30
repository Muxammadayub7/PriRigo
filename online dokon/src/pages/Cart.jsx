import { useLanguage } from '../context/LanguageContext'
import { useStore } from '../context/StoreContext'
import { getLocalizedText } from '../data/translations'
import ProductVisual from '../components/ProductVisual'
import { formatSom, toSomAmount } from '../utils/currency'

function Cart({ onNavigate }) {
  const { cartItems, removeFromCart } = useStore()
  const { language, t } = useLanguage()

  const totalPrice = cartItems.reduce(
    (total, item) => total + toSomAmount(item.price) * item.quantity,
    0,
  )

  return (
    <section className="cart-page page-enter">
      <h2>{t('cart')}</h2>

      {cartItems.length === 0 ? (
        <div className="empty-state">
          <p>{t('cartEmpty')}</p>
          <button onClick={() => onNavigate('home')}>{t('backToProducts')}</button>
        </div>
      ) : (
        <>
          <div className="cart-list">
            {cartItems.map((item) => (
              <div key={item.id} className="cart-item page-enter page-enter--soft">
                <div className="cart-item__main">
                  <div className={`cart-item__media${item.imageSrc ? ' has-photo' : ''}`}>
                    <ProductVisual product={item} className="product-visual--cart" />
                  </div>

                  <button
                    type="button"
                    className="cart-item__info"
                    onClick={() => onNavigate('product', item.id)}
                  >
                    <span className="cart-item__category">
                      {getLocalizedText(item.category, language)}
                    </span>
                    <h3>{getLocalizedText(item.name, language)}</h3>
                    <p>
                      {item.quantity} x {formatSom(item.price)}
                    </p>
                    <strong>{(toSomAmount(item.price) * item.quantity).toLocaleString('uz-UZ')} so'm</strong>
                  </button>
                </div>

                <button onClick={() => removeFromCart(item.id)}>{t('remove')}</button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <strong>
              {t('total')}: {totalPrice.toLocaleString('uz-UZ')} so'm
            </strong>
          </div>
        </>
      )}
    </section>
  )
}

export default Cart
