import { useEffect, useState } from 'react'

const imageCache = new Map()

async function fetchProductImage(product) {
  const cacheKey = `${product.id}:${product.remoteImageQuery ?? ''}`

  if (imageCache.has(cacheKey)) {
    return imageCache.get(cacheKey)
  }

  const request = fetch('/api/product-images', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      items: [
        {
          id: product.id,
          query: product.remoteImageQuery ?? product.name?.en ?? product.image,
        },
      ],
    }),
  })
    .then((response) => response.json())
    .then((data) => data?.images?.[String(product.id)] ?? '')
    .catch(() => '')

  imageCache.set(cacheKey, request)
  return request
}

function ProductVisual({ product, className = '', variant = 'default' }) {
  const type = product.category?.en?.toLowerCase() ?? ''
  const [remoteSrc, setRemoteSrc] = useState('')

  const baseClassName = `product-visual ${className} product-visual--${variant}`.trim()

  useEffect(() => {
    let isActive = true

    if (!product.remoteImageQuery) {
      return () => {
        isActive = false
      }
    }

    fetchProductImage(product).then((imageUrl) => {
      if (isActive && imageUrl) {
        setRemoteSrc(imageUrl)
      }
    })

    return () => {
      isActive = false
    }
  }, [product])

  const assetSrc = remoteSrc || product.imageSrc

  if (assetSrc) {
    return (
      <div className={`${baseClassName} product-visual--asset`} aria-hidden="true">
        <img src={assetSrc} alt="" />
      </div>
    )
  }

  if (type === 'headphones') {
    return (
      <div className={`${baseClassName} product-visual--headphones`} aria-hidden="true">
        <div className="product-visual__band" />
        <div className="product-visual__cup product-visual__cup--left" />
        <div className="product-visual__cup product-visual__cup--right" />
      </div>
    )
  }

  if (type === 'monitor') {
    return (
      <div className={`${baseClassName} product-visual--monitor`} aria-hidden="true">
        <div className="product-visual__screen">
          <div className="product-visual__screen-glow" />
        </div>
        <div className="product-visual__stand-neck" />
        <div className="product-visual__stand-base" />
      </div>
    )
  }

  if (type === 'pc case') {
    return (
      <div className={`${baseClassName} product-visual--case`} aria-hidden="true">
        <div className="product-visual__tower">
          <span className="product-visual__fan product-visual__fan--top" />
          <span className="product-visual__fan product-visual__fan--mid" />
          <span className="product-visual__fan product-visual__fan--bot" />
        </div>
      </div>
    )
  }

  if (type === 'mouse') {
    return (
      <div className={`${baseClassName} product-visual--mouse`} aria-hidden="true">
        <div className="product-visual__mouse-shell" />
        <div className="product-visual__mouse-line" />
        <div className="product-visual__mouse-wheel" />
      </div>
    )
  }

  if (type === 'keyboard') {
    return (
      <div className={`${baseClassName} product-visual--keyboard`} aria-hidden="true">
        <div className="product-visual__keyboard-body">
          {Array.from({ length: 12 }).map((_, index) => (
            <span key={index} className="product-visual__key" />
          ))}
        </div>
      </div>
    )
  }

  if (type === 'ssd') {
    return (
      <div className={`${baseClassName} product-visual--ssd`} aria-hidden="true">
        <div className="product-visual__ssd-board">
          <span className="product-visual__ssd-chip product-visual__ssd-chip--large" />
          <span className="product-visual__ssd-chip" />
          <span className="product-visual__ssd-chip product-visual__ssd-chip--small" />
        </div>
      </div>
    )
  }

  if (type === 'graphics card') {
    return (
      <div className={`${baseClassName} product-visual--gpu`} aria-hidden="true">
        <div className="product-visual__gpu-body">
          <span className="product-visual__gpu-fan" />
          <span className="product-visual__gpu-fan" />
          <span className="product-visual__gpu-port" />
        </div>
      </div>
    )
  }

  if (type === 'gaming chair') {
    return (
      <div className={`${baseClassName} product-visual--chair`} aria-hidden="true">
        <div className="product-visual__chair-back" />
        <div className="product-visual__chair-seat" />
        <div className="product-visual__chair-arm product-visual__chair-arm--left" />
        <div className="product-visual__chair-arm product-visual__chair-arm--right" />
        <div className="product-visual__chair-stem" />
        <div className="product-visual__chair-base" />
        <div className="product-visual__chair-wheel product-visual__chair-wheel--left" />
        <div className="product-visual__chair-wheel product-visual__chair-wheel--right" />
        <div className="product-visual__chair-badge">120kg</div>
      </div>
    )
  }

  return <div className={`${baseClassName} product-visual--fallback`}>{product.image}</div>
}

export default ProductVisual
