import { useMemo, useState } from 'react'
import ProductCard from '../components/ProductCard'
import ProductVisual from '../components/ProductVisual'
import { useLanguage } from '../context/LanguageContext'
import { useStore } from '../context/StoreContext'
import { getLocalizedText } from '../data/translations'
import { formatSom, toSomAmount } from '../utils/currency'

const pageCopy = {
  breadcrumbsHome: {
    uz: 'Bosh sahifa',
    en: 'Home',
    ru: 'Glavnaya',
  },
  breadcrumbsCatalog: {
    uz: 'Elektronika',
    en: 'Electronics',
    ru: 'Elektronika',
  },
  seller: {
    uz: 'Online Dokon Mall',
    en: 'Online Dokon Mall',
    ru: 'Online Dokon Mall',
  },
  monthly: {
    uz: 'oyiga',
    en: '/ month',
    ru: 'v mesyats',
  },
  buyNow: {
    uz: '1 klikda xarid',
    en: 'Buy in 1 click',
    ru: 'Kupit v 1 klik',
  },
  inStock: {
    uz: 'Omborda bor',
    en: 'In stock',
    ru: 'V nalichii',
  },
  soldToday: {
    uz: "bugun 19 ta sotildi",
    en: '19 sold today',
    ru: '19 prodano segodnya',
  },
  deliveryTitle: {
    uz: 'Yetkazib berish',
    en: 'Delivery',
    ru: 'Dostavka',
  },
  deliveryText: {
    uz: 'Ertaga olib ketish yoki uyga tez yetkazish mumkin.',
    en: 'Pickup tomorrow or get fast home delivery.',
    ru: 'Mozhno zabrat zavtra ili poluchit bystruyu dostavku.',
  },
  guaranteeTitle: {
    uz: 'Kafolat va qaytarish',
    en: 'Warranty and returns',
    ru: 'Garantiya i vozvrat',
  },
  guaranteeText: {
    uz: 'Original mahsulot, 14 kunlik qaytarish va xavfsiz tolov.',
    en: 'Original product, 14-day return policy, and secure payment.',
    ru: 'Originalnyy tovar, 14-dnevnyy vozvrat i bezopasnaya oplata.',
  },
  featureTitle: {
    uz: 'Nega aynan shu model',
    en: 'Why this model',
    ru: 'Pochemu etot produkt',
  },
  feature1: {
    uz: 'Premium material va yumshoq finish',
    en: 'Premium materials with a soft finish',
    ru: 'Premium materialy i myagkaya otdelka',
  },
  feature2: {
    uz: 'Kundalik foydalanish uchun qulay ergonomika',
    en: 'Comfortable ergonomics for everyday use',
    ru: 'Udobnaya ergonomika dlya kazhdogo dnya',
  },
  feature3: {
    uz: 'Tezkor ulanish va minimal dizayn',
    en: 'Fast connectivity and minimal design',
    ru: 'Bystroe podklyuchenie i minimalnyy dizayn',
  },
  specsTitle: {
    uz: 'Asosiy xususiyatlar',
    en: 'Key specifications',
    ru: 'Klyuchevye kharakteristiki',
  },
  descTitle: {
    uz: 'Mahsulot haqida',
    en: 'About this product',
    ru: 'O produkte',
  },
  recTitle: {
    uz: 'Sizga mos tavsiyalar',
    en: 'Recommended for you',
    ru: 'Rekomenduem vam',
  },
  recSubtitle: {
    uz: 'Uzum uslubidagi ixcham tavsiya bloki',
    en: 'Compact Uzum-style recommendation block',
    ru: 'Kompaktnyy blok rekomendatsiy v stile Uzum',
  },
  moreTitle: {
    uz: 'Yana mahsulotlar',
    en: 'More products',
    ru: 'Eshche tovary',
  },
  moreSubtitle: {
    uz: 'Pastga tushsangiz yana shu uslubdagi tovarlar',
    en: 'More items in the same style below',
    ru: 'Nizhe eshche tovary v tom zhe stile',
  },
  prevProduct: {
    uz: 'Oldingi tovar',
    en: 'Previous product',
    ru: 'Predydushchiy tovar',
  },
  nextProduct: {
    uz: 'Keyingi tovar',
    en: 'Next product',
    ru: 'Sleduyushchiy tovar',
  },
  promoLabel: {
    uz: 'Yangi korinish',
    en: 'New look',
    ru: 'Novyy vid',
  },
  bannerLabel: {
    uz: 'Trend tanlov',
    en: 'Trend pick',
    ru: 'Trend',
  },
  chairPosterTitle: {
    uz: 'Ergonomika va qulaylik',
    en: 'Ergonomics and comfort',
    ru: 'Ergonomika i komfort',
  },
  chairPosterText: {
    uz: 'Premium gaming kreslo, studiya uslubidagi Uzum banner ko‘rinishida.',
    en: 'Premium gaming chair in a clean Uzum-style studio banner layout.',
    ru: 'Premialnoe igrovoe kreslo v chistom studiinom banere v stile Uzum.',
  },
}

function Product({ productId, onNavigate }) {
  const { addToCart, products } = useStore()
  const { language, t } = useLanguage()
  const product = products.find((item) => item.id === productId) ?? products[0]
  const currentIndex = products.findIndex((item) => item.id === product.id)
  const prevProduct = products[(currentIndex - 1 + products.length) % products.length]
  const nextProduct = products[(currentIndex + 1) % products.length]
  const recommendedProducts = products.filter((item) => item.id !== product.id).slice(0, 4)
  const moreProducts = products.filter((item) => item.id !== product.id)
  const installmentPlans = [24, 12, 6]
  const [activePlan, setActivePlan] = useState(24)
  const [activeThumb, setActiveThumb] = useState('front')

  const localizedName = getLocalizedText(product.name, language)
  const localizedCategory = getLocalizedText(product.category, language)
  const localizedDescription = getLocalizedText(product.description, language)
  const isGamingChair = product.category?.en === 'Gaming Chair'

  const monthlyPrice = useMemo(
    () => Math.round(toSomAmount(product.price) / activePlan),
    [activePlan, product.price],
  )

  const specs = [
    ['Brend', 'Online Dokon'],
    ['Kategoriya', localizedCategory],
    ['Model', localizedName],
    ['Kafolat', '12 oy'],
    ['Yetkazish', '24 soat'],
    ['Holat', getLocalizedText(pageCopy.inStock, language)],
  ]
  const galleryItems = [
    { id: 'front', variant: 'front', tone: product.background },
    { id: 'left', variant: 'left', tone: 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)' },
    { id: 'right', variant: 'right', tone: 'linear-gradient(180deg, #f1f5f9 0%, #dbeafe 100%)' },
  ]
  const activeGalleryItem = galleryItems.find((item) => item.id === activeThumb) ?? galleryItems[0]
  const chairFeatures = [
    { icon: 'ER', text: 'Ergonomika va qulaylik' },
    { icon: '135', text: '135 gacha yotqizish imkoniyati' },
    { icon: 'HD', text: 'Bosh uchun yostiqcha' },
    { icon: 'LB', text: 'Belni qo`llab-quvvatlovchi yostiqcha' },
    { icon: 'SE', text: 'Keng va yumshoq o`rindiq' },
  ]

  return (
    <section className="product-page page-enter">
      <div className="product-breadcrumbs">
        <button type="button" onClick={() => onNavigate('home')}>
          {getLocalizedText(pageCopy.breadcrumbsHome, language)}
        </button>
        <span>/</span>
        <span>{getLocalizedText(pageCopy.breadcrumbsCatalog, language)}</span>
        <span>/</span>
        <span>{localizedName}</span>
      </div>

      <div className="product-switcher">
        <button
          type="button"
          className="product-switcher__button"
          onClick={() => onNavigate('product', prevProduct.id)}
        >
          <small>{getLocalizedText(pageCopy.prevProduct, language)}</small>
          <strong>{getLocalizedText(prevProduct.name, language)}</strong>
        </button>

        <button
          type="button"
          className="product-switcher__button product-switcher__button--next"
          onClick={() => onNavigate('product', nextProduct.id)}
        >
          <small>{getLocalizedText(pageCopy.nextProduct, language)}</small>
          <strong>{getLocalizedText(nextProduct.name, language)}</strong>
        </button>
      </div>

      <div className="product-layout">
        <section className="product-gallery-card">
          <div className="product-gallery__thumbs">
            {galleryItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`product-gallery__thumb${item.id === activeThumb ? ' is-active' : ''}`}
                onClick={() => setActiveThumb(item.id)}
              >
                <span className={product.imageSrc ? 'has-photo' : ''}>
                  <ProductVisual
                    product={product}
                    className="product-visual--thumb"
                    variant={item.variant}
                  />
                </span>
              </button>
            ))}
          </div>

          <div className="product-gallery__hero" style={{ background: activeGalleryItem.tone }}>
            <div className={`product-gallery__device${product.imageSrc ? ' has-photo' : ''}`}>
              <ProductVisual
                product={product}
                className="product-visual--hero"
                variant={activeGalleryItem.variant}
              />
            </div>
            <div className="product-gallery__chips">
              {product.colors.map((color) => (
                <span
                  key={`${product.id}-${color}`}
                  className="product-gallery__chip"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </section>

        <aside className="product-sidebar">
          <div className="purchase-card">
            <div className="purchase-card__top">
              <span className="purchase-card__tag">Best price</span>
              <span className="purchase-card__seller">
                {getLocalizedText(pageCopy.seller, language)}
              </span>
            </div>

            <h2>{localizedName}</h2>
            <p className="purchase-card__description">{localizedDescription}</p>

            <div className="purchase-card__meta">
              <span>{getLocalizedText(pageCopy.inStock, language)}</span>
              <span>{getLocalizedText(pageCopy.soldToday, language)}</span>
            </div>

            <div className="purchase-card__price-wrap">
              <strong>{formatSom(product.price)}</strong>
              <span>
                {monthlyPrice.toLocaleString('uz-UZ')} so'm {getLocalizedText(pageCopy.monthly, language)}
              </span>
            </div>

            <div className="purchase-card__plans">
              {installmentPlans.map((plan) => (
                <button
                  key={plan}
                  type="button"
                  className={`purchase-card__plan${
                    plan === activePlan ? ' is-active' : ''
                  }`}
                  onClick={() => setActivePlan(plan)}
                >
                  {plan} oy
                </button>
              ))}
            </div>

            <div className="purchase-card__installment">
              <span>{monthlyPrice.toLocaleString('uz-UZ')} so'm</span>
              <small>x {activePlan}</small>
            </div>

            <div className="purchase-card__actions">
              <button
                type="button"
                className="purchase-card__action purchase-card__action--ghost"
                onClick={() => onNavigate('cart')}
              >
                {getLocalizedText(pageCopy.buyNow, language)}
              </button>
              <button
                type="button"
                className="purchase-card__action purchase-card__action--primary"
                onClick={() => addToCart(product)}
              >
                {t('addToCart')}
              </button>
            </div>
          </div>

          <div className="info-stack">
            <article className="info-card">
              <span className="info-card__icon">24h</span>
              <div>
                <h3>{getLocalizedText(pageCopy.deliveryTitle, language)}</h3>
                <p>{getLocalizedText(pageCopy.deliveryText, language)}</p>
              </div>
            </article>

            <article className="info-card">
              <span className="info-card__icon">OK</span>
              <div>
                <h3>{getLocalizedText(pageCopy.guaranteeTitle, language)}</h3>
                <p>{getLocalizedText(pageCopy.guaranteeText, language)}</p>
              </div>
            </article>
          </div>
        </aside>
      </div>

      {isGamingChair ? (
        <div className="chair-poster">
          <div className="chair-poster__copy">
            <span className="chair-poster__eyebrow">UZUM MARKET STYLE</span>
            <h3>{localizedName}</h3>
            <p>{getLocalizedText(pageCopy.chairPosterText, language)}</p>

            <div className="chair-poster__feature-list">
              {chairFeatures.map((feature) => (
                <div key={feature.text} className="chair-poster__feature">
                  <span>{feature.icon}</span>
                  <strong>{feature.text}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="chair-poster__stage">
            <div className="chair-poster__badge">120kg Maximal Load</div>
            <div className="chair-poster__visual">
              <ProductVisual product={product} className="product-visual--banner" variant="front" />
            </div>
            <div className="chair-poster__callout chair-poster__callout--top">
              {getLocalizedText(pageCopy.chairPosterTitle, language)}
            </div>
            <div className="chair-poster__callout chair-poster__callout--middle">
              135 gacha yotqizish
            </div>
            <div className="chair-poster__callout chair-poster__callout--bottom">
              Bosh va bel yostiqchalari
            </div>
          </div>
        </div>
      ) : (
        <div className="product-banner-grid">
          <article className="product-banner-card">
            <div className="product-banner-card__label">
              {getLocalizedText(pageCopy.promoLabel, language)}
            </div>
            <div className={`product-banner-card__visual${product.imageSrc ? ' has-photo' : ''}`}>
              <ProductVisual product={product} className="product-visual--banner" />
            </div>
            <div className="product-banner-card__bubble">48h</div>
            <div className="product-banner-card__content">
              <h3>{localizedName}</h3>
              <p>{getLocalizedText(pageCopy.feature1, language)}</p>
            </div>
          </article>

          <article className="product-banner-card product-banner-card--alt">
            <div className="product-banner-card__label">
              {getLocalizedText(pageCopy.bannerLabel, language)}
            </div>
            <div className={`product-banner-card__visual${product.imageSrc ? ' has-photo' : ''}`}>
              <ProductVisual product={product} className="product-visual--banner" />
            </div>
            <div className="product-banner-card__bubble">0%</div>
            <div className="product-banner-card__content">
              <h3>{getLocalizedText(pageCopy.featureTitle, language)}</h3>
              <p>{getLocalizedText(pageCopy.feature3, language)}</p>
            </div>
          </article>
        </div>
      )}

      <div className="product-info-grid">
        <section className="product-info-card">
          <div className="section-head">
            <p className="hero__eyebrow">{getLocalizedText(pageCopy.descTitle, language)}</p>
            <h3>{localizedName}</h3>
          </div>
          <p>{localizedDescription}</p>
          <ul className="product-bullets">
            <li>{getLocalizedText(pageCopy.feature1, language)}</li>
            <li>{getLocalizedText(pageCopy.feature2, language)}</li>
            <li>{getLocalizedText(pageCopy.feature3, language)}</li>
          </ul>
        </section>

        <section className="product-info-card">
          <div className="section-head">
            <p className="hero__eyebrow">{getLocalizedText(pageCopy.specsTitle, language)}</p>
            <h3>{localizedCategory}</h3>
          </div>
          <div className="spec-list">
            {specs.map(([label, value]) => (
              <div key={label} className="spec-list__row">
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>


      <section className="recommend-section">
        <div className="section-head">
          <p className="hero__eyebrow">{getLocalizedText(pageCopy.moreSubtitle, language)}</p>
          <h3>{getLocalizedText(pageCopy.moreTitle, language)}</h3>
        </div>

        <div className="products-grid products-grid--detail">
          {moreProducts.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              onViewProduct={(id) => onNavigate('product', id)}
              onAddToCart={addToCart}
            />
          ))}
        </div>
      </section>
    </section>
  )
}

export default Product
