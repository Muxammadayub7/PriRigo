import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useStore } from '../context/StoreContext'
import { formatSom } from '../utils/currency'

const menuItems = ['Dashboard', 'Products', 'Orders', 'Users', 'Settings']
const today = new Date()
const monthFormatter = new Intl.DateTimeFormat('en', { month: 'short' })

const initialForm = {
  nameUz: '',
  nameEn: '',
  price: '',
  description: '',
  categoryUz: '',
  categoryEn: '',
  imageSrc: '',
}

const orderAnalytics = [
  { id: 'PR-1201', customer: 'Azizbek M.', price: 349, date: '2026-03-05', status: 'Paid' },
  { id: 'PR-1202', customer: 'Madina R.', price: 154, date: '2026-03-11', status: 'Packed' },
  { id: 'PR-1203', customer: 'Javohir K.', price: 699, date: '2026-03-23', status: 'Delivered' },
  { id: 'PR-1188', customer: 'Dilshod A.', price: 420, date: '2026-02-17', status: 'Delivered' },
  { id: 'PR-1124', customer: 'Malika N.', price: 238, date: '2026-01-29', status: 'Delivered' },
]

const expenseAnalytics = [
  { id: 'EX-201', amount: 120, date: '2026-03-03', category: 'Marketing' },
  { id: 'EX-202', amount: 84, date: '2026-03-10', category: 'Logistics' },
  { id: 'EX-203', amount: 56, date: '2026-03-18', category: 'Packaging' },
  { id: 'EX-204', amount: 140, date: '2026-02-08', category: 'Suppliers' },
  { id: 'EX-205', amount: 72, date: '2026-01-16', category: 'Operations' },
]

function getLastSixMonths(baseDate) {
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(baseDate.getFullYear(), baseDate.getMonth() - (5 - index), 1)
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
      label: monthFormatter.format(date),
      year: date.getFullYear(),
      month: date.getMonth(),
    }
  })
}

function CurrencyTooltip({ active, payload, label }) {
  if (!active || !payload?.length) {
    return null
  }

  return (
    <div className="admin-chart-tooltip">
      <strong>{label}</strong>
      {payload.map((entry) => (
        <span key={entry.dataKey}>
          {entry.name}: {formatSom(entry.value)}
        </span>
      ))}
    </div>
  )
}

function Admin({ onNavigate }) {
  const { products, addProduct, updateProduct, deleteProduct, resetProducts } = useStore()
  const [activeMenu, setActiveMenu] = useState('Dashboard')
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [productQuery, setProductQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [previewProduct, setPreviewProduct] = useState(null)
  const [selectedProductIds, setSelectedProductIds] = useState([])

  const analytics = useMemo(() => {
    const isCurrentMonth = (value) => {
      const date = new Date(value)
      return (
        date.getFullYear() === today.getFullYear() &&
        date.getMonth() === today.getMonth()
      )
    }

    const isCurrentYear = (value) => new Date(value).getFullYear() === today.getFullYear()

    const monthlyRevenue = orderAnalytics
      .filter((order) => isCurrentMonth(order.date))
      .reduce((total, order) => total + order.price, 0)

    const yearlyRevenue = orderAnalytics
      .filter((order) => isCurrentYear(order.date))
      .reduce((total, order) => total + order.price, 0)

    const monthlyExpenses = expenseAnalytics
      .filter((expense) => isCurrentMonth(expense.date))
      .reduce((total, expense) => total + expense.amount, 0)

    const yearlyExpenses = expenseAnalytics
      .filter((expense) => isCurrentYear(expense.date))
      .reduce((total, expense) => total + expense.amount, 0)

    const monthlyProfit = monthlyRevenue - monthlyExpenses
    const yearlyProfit = yearlyRevenue - yearlyExpenses
    const lastSixMonths = getLastSixMonths(today)
    const revenueSeries = lastSixMonths.map((month) => {
      const total = orderAnalytics
        .filter((order) => {
          const date = new Date(order.date)
          return date.getFullYear() === month.year && date.getMonth() === month.month
        })
        .reduce((sum, order) => sum + order.price, 0)

      return { month: month.label, revenue: total }
    })

    const expenseCategorySeries = expenseAnalytics.reduce((groups, expense) => {
      const date = new Date(expense.date)

      if (date.getFullYear() !== today.getFullYear()) {
        return groups
      }

      const existingCategory = groups.find((item) => item.category === expense.category)

      if (existingCategory) {
        existingCategory.amount += expense.amount
        return groups
      }

      groups.push({ category: expense.category, amount: expense.amount })
      return groups
    }, [])

    return {
      cards: [
        { label: 'Monthly revenue', value: formatSom(monthlyRevenue) },
        { label: 'Yearly revenue', value: formatSom(yearlyRevenue) },
        { label: 'Monthly expenses', value: formatSom(monthlyExpenses) },
        { label: 'Yearly expenses', value: formatSom(yearlyExpenses) },
        { label: 'Net profit', value: formatSom(monthlyProfit), note: 'Current month' },
      ],
      monthlyRevenue,
      yearlyRevenue,
      monthlyExpenses,
      yearlyExpenses,
      monthlyProfit,
      yearlyProfit,
      revenueSeries,
      expenseCategorySeries,
    }
  }, [])

  const stats = useMemo(() => {
    const lowStockCount = products.filter((item) => item.price < 100).length

    return [
      ...analytics.cards,
      { label: 'Products', value: `${products.length}` },
      { label: 'Low stock', value: `${lowStockCount}` },
    ]
  }, [analytics.cards, products])

  const orders = useMemo(
    () =>
      orderAnalytics.map((order) => ({
        ...order,
        total: formatSom(order.price),
      })),
    [],
  )

  const users = useMemo(
    () => [
      { name: 'Akmal T.', role: 'Admin', email: 'akmal@prorig.uz' },
      { name: 'Sardor U.', role: 'Manager', email: 'sardor@prorig.uz' },
      { name: 'Malika N.', role: 'Support', email: 'malika@prorig.uz' },
    ],
    [],
  )

  const productCategories = useMemo(
    () => ['All', ...new Set(products.map((product) => product.category?.en ?? product.category?.uz ?? 'Other'))],
    [products],
  )

  const filteredProducts = useMemo(() => {
    const normalizedQuery = productQuery.trim().toLowerCase()

    return products.filter((product) => {
      const matchesCategory =
        categoryFilter === 'All' || (product.category?.en ?? product.category?.uz) === categoryFilter
      const matchesQuery = [product.name?.en, product.name?.uz, product.category?.en, product.category?.uz]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery)

      return matchesCategory && matchesQuery
    })
  }, [categoryFilter, productQuery, products])

  const statusClassName = (status) => {
    switch (status) {
      case 'Paid':
        return 'is-paid'
      case 'Packed':
        return 'is-packed'
      case 'Delivered':
        return 'is-delivered'
      default:
        return ''
    }
  }

  const handleInputChange = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const resetForm = () => {
    setForm(initialForm)
    setEditingId(null)
  }

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      handleInputChange('imageSrc', String(reader.result ?? ''))
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const payload = {
      name: {
        uz: form.nameUz.trim(),
        en: form.nameEn.trim() || form.nameUz.trim(),
        ru: form.nameEn.trim() || form.nameUz.trim(),
      },
      category: {
        uz: form.categoryUz.trim() || 'Aksessuar',
        en: form.categoryEn.trim() || 'Accessories',
        ru: form.categoryEn.trim() || 'Accessories',
      },
      price: Number(form.price || 0),
      description: {
        uz: form.description.trim(),
        en: form.description.trim(),
        ru: form.description.trim(),
      },
      imageSrc: form.imageSrc,
      remoteImageQuery: form.nameEn.trim() || form.nameUz.trim(),
      image: (form.nameEn || form.nameUz || 'PR').slice(0, 2).toUpperCase(),
    }

    if (editingId) {
      updateProduct(editingId, payload)
    } else {
      addProduct(payload)
    }

    resetForm()
    setActiveMenu('Products')
  }

  const startEdit = (product) => {
    setEditingId(product.id)
    setForm({
      nameUz: product.name?.uz ?? '',
      nameEn: product.name?.en ?? '',
      price: String(product.price ?? ''),
      description: product.description?.uz ?? '',
      categoryUz: product.category?.uz ?? '',
      categoryEn: product.category?.en ?? '',
      imageSrc: product.imageSrc ?? '',
    })
    setActiveMenu('Products')
  }

  const toggleSelectedProduct = (productId) => {
    setSelectedProductIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    )
  }

  const bulkDeleteSelected = () => {
    selectedProductIds.forEach((productId) => deleteProduct(productId))
    setSelectedProductIds([])
  }

  return (
    <section className="admin-page">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span>PR</span>
          <div>
            <strong>ProRig Admin</strong>
            <small>Control center</small>
          </div>
        </div>

        <nav className="admin-menu">
          {menuItems.map((item) => (
            <button
              key={item}
              type="button"
              className={`admin-menu__item${activeMenu === item ? ' is-active' : ''}`}
              onClick={() => setActiveMenu(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <button type="button" className="admin-back" onClick={() => onNavigate('home')}>
          Back to store
        </button>
      </aside>

      <div className="admin-content">
        <header className="admin-header">
          <div>
            <p>Admin panel</p>
            <h1>{activeMenu}</h1>
          </div>
          <button type="button" className="admin-reset" onClick={resetProducts}>
            Reset products
          </button>
        </header>

        {activeMenu === 'Dashboard' ? (
          <div className="admin-dashboard">
            <div className="admin-stats">
              {stats.map((stat) => (
                <article key={stat.label} className="admin-stat">
                  <small>{stat.label}</small>
                  <strong>{stat.value}</strong>
                  {stat.note ? <span>{stat.note}</span> : null}
                </article>
              ))}
            </div>

            <div className="admin-panels">
              <section className="admin-panel admin-panel--chart">
                <div className="admin-panel__head">
                  <h2>Monthly revenue</h2>
                  <span>Last 6 months</span>
                </div>
                <div className="admin-chart">
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={analytics.revenueSeries}>
                      <CartesianGrid stroke="rgba(148, 163, 184, 0.14)" vertical={false} />
                      <XAxis dataKey="month" stroke="#94a3b8" tickLine={false} axisLine={false} />
                      <YAxis
                        stroke="#94a3b8"
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `${value}k`}
                      />
                      <Tooltip content={<CurrencyTooltip />} />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        name="Revenue"
                        stroke="#8b5cf6"
                        strokeWidth={3}
                        dot={{ r: 4, fill: '#c4b5fd', stroke: '#8b5cf6', strokeWidth: 2 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="admin-panel">
                <h2>Recent orders</h2>
                <div className="admin-list">
                  {orders.map((order) => (
                    <div key={order.id} className="admin-list__row">
                      <div>
                        <strong>{order.id}</strong>
                        <p>{order.customer}</p>
                      </div>
                      <div>
                        <strong>{order.total}</strong>
                        <p>{order.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="admin-panel admin-panel--chart">
                <div className="admin-panel__head">
                  <h2>Expenses by category</h2>
                  <span>Current year</span>
                </div>
                <div className="admin-chart">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={analytics.expenseCategorySeries}>
                      <CartesianGrid stroke="rgba(148, 163, 184, 0.14)" vertical={false} />
                      <XAxis dataKey="category" stroke="#94a3b8" tickLine={false} axisLine={false} />
                      <YAxis
                        stroke="#94a3b8"
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `${value}k`}
                      />
                      <Tooltip content={<CurrencyTooltip />} />
                      <Bar dataKey="amount" name="Expenses" radius={[10, 10, 0, 0]}>
                        {analytics.expenseCategorySeries.map((entry, index) => (
                          <Cell
                            key={entry.category}
                            fill={['#8b5cf6', '#22c55e', '#38bdf8', '#f59e0b', '#ef4444'][index % 5]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="admin-panel">
                <h2>Quick overview</h2>
                <div className="admin-summary">
                  <div>
                    <span>Monthly revenue</span>
                    <strong>{formatSom(analytics.monthlyRevenue)}</strong>
                  </div>
                  <div>
                    <span>Yearly expenses</span>
                    <strong>{formatSom(analytics.yearlyExpenses)}</strong>
                  </div>
                  <div>
                    <span>Net profit</span>
                    <strong>{formatSom(analytics.monthlyProfit)}</strong>
                  </div>
                  <div>
                    <span>Yearly profit</span>
                    <strong>{formatSom(analytics.yearlyProfit)}</strong>
                  </div>
                </div>
              </section>
            </div>
          </div>
        ) : null}

        {activeMenu === 'Products' ? (
          <div className="admin-products">
            <section className="admin-panel">
              <div className="admin-panel__head">
                <h2>Product list</h2>
                <div className="admin-panel__actions">
                  <span>{filteredProducts.length} items</span>
                  {selectedProductIds.length ? (
                    <button type="button" className="admin-link" onClick={bulkDeleteSelected}>
                      Delete selected ({selectedProductIds.length})
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="admin-toolbar">
                <input
                  type="text"
                  placeholder="Search product..."
                  value={productQuery}
                  onChange={(event) => setProductQuery(event.target.value)}
                />

                <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                  {productCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-table">
                <div className="admin-table__head">
                  <span>Select</span>
                  <span>Image</span>
                  <span>Name</span>
                  <span>Price</span>
                  <span>Actions</span>
                </div>

                {filteredProducts.map((product) => (
                  <div key={product.id} className="admin-table__row">
                    <label className="admin-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedProductIds.includes(product.id)}
                        onChange={() => toggleSelectedProduct(product.id)}
                      />
                    </label>
                    <div className="admin-table__image">
                      {product.imageSrc ? <img src={product.imageSrc} alt="" /> : <span>{product.image}</span>}
                    </div>
                    <div>
                      <strong>{product.name?.en ?? product.name?.uz}</strong>
                      <p>{product.category?.en ?? product.category?.uz}</p>
                    </div>
                    <div>{formatSom(product.price)}</div>
                    <div className="admin-actions">
                      <button type="button" onClick={() => setPreviewProduct(product)}>
                        Preview
                      </button>
                      <button type="button" onClick={() => startEdit(product)}>
                        Edit
                      </button>
                      <button type="button" onClick={() => deleteProduct(product.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="admin-panel admin-panel--form">
              <div className="admin-panel__head">
                <h2>{editingId ? 'Edit product' : 'Add product'}</h2>
                {editingId ? (
                  <button type="button" className="admin-link" onClick={resetForm}>
                    Cancel edit
                  </button>
                ) : null}
              </div>

              <form className="admin-form" onSubmit={handleSubmit}>
                <label>
                  <span>Name (UZ)</span>
                  <input value={form.nameUz} onChange={(event) => handleInputChange('nameUz', event.target.value)} />
                </label>

                <label>
                  <span>Name (EN)</span>
                  <input value={form.nameEn} onChange={(event) => handleInputChange('nameEn', event.target.value)} />
                </label>

                <label>
                  <span>Price</span>
                  <input
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(event) => handleInputChange('price', event.target.value)}
                  />
                </label>

                <label>
                  <span>Category (UZ)</span>
                  <input
                    value={form.categoryUz}
                    onChange={(event) => handleInputChange('categoryUz', event.target.value)}
                  />
                </label>

                <label>
                  <span>Category (EN)</span>
                  <input
                    value={form.categoryEn}
                    onChange={(event) => handleInputChange('categoryEn', event.target.value)}
                  />
                </label>

                <label>
                  <span>Image upload</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} />
                </label>

                {form.imageSrc ? (
                  <div className="admin-form__preview">
                    <span>Image preview</span>
                    <div className="admin-form__preview-card">
                      <img src={form.imageSrc} alt="" />
                    </div>
                  </div>
                ) : null}

                <label className="admin-form__full">
                  <span>Description</span>
                  <textarea
                    rows="4"
                    value={form.description}
                    onChange={(event) => handleInputChange('description', event.target.value)}
                  />
                </label>

                <button type="submit" className="admin-submit">
                  {editingId ? 'Save changes' : 'Add product'}
                </button>
              </form>
            </section>
          </div>
        ) : null}

        {activeMenu === 'Orders' ? (
          <section className="admin-panel">
            <h2>Orders</h2>
            <div className="admin-list">
              {orders.map((order) => (
                <div key={order.id} className="admin-list__row">
                  <div>
                    <strong>{order.id}</strong>
                    <p>{order.customer}</p>
                  </div>
                  <div>
                    <strong>{order.total}</strong>
                    <p className={`admin-status ${statusClassName(order.status)}`}>{order.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {activeMenu === 'Users' ? (
          <section className="admin-panel">
            <h2>Users</h2>
            <div className="admin-list">
              {users.map((user) => (
                <div key={user.email} className="admin-list__row">
                  <div>
                    <strong>{user.name}</strong>
                    <p>{user.email}</p>
                  </div>
                  <div>
                    <strong>{user.role}</strong>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {activeMenu === 'Settings' ? (
          <section className="admin-panel">
            <h2>Settings</h2>
            <div className="admin-summary">
              <div>
                <span>Theme</span>
                <strong>Dark</strong>
              </div>
              <div>
                <span>Catalog sync</span>
                <strong>Frontend only</strong>
              </div>
              <div>
                <span>Storage</span>
                <strong>localStorage</strong>
              </div>
            </div>
          </section>
        ) : null}
      </div>

      {previewProduct ? (
        <div className="admin-modal" onClick={() => setPreviewProduct(null)}>
          <div className="admin-modal__card" onClick={(event) => event.stopPropagation()}>
            <div className="admin-modal__head">
              <div>
                <p>Product preview</p>
                <h2>{previewProduct.name?.en ?? previewProduct.name?.uz}</h2>
              </div>
              <button type="button" className="admin-link" onClick={() => setPreviewProduct(null)}>
                Close
              </button>
            </div>

            <div className="admin-modal__body">
              <div className="admin-modal__image">
                {previewProduct.imageSrc ? (
                  <img src={previewProduct.imageSrc} alt="" />
                ) : (
                  <span>{previewProduct.image}</span>
                )}
              </div>

              <div className="admin-summary">
                <div>
                  <span>Category</span>
                  <strong>{previewProduct.category?.en ?? previewProduct.category?.uz}</strong>
                </div>
                <div>
                  <span>Price</span>
                  <strong>{formatSom(previewProduct.price)}</strong>
                </div>
                <div>
                  <span>Description</span>
                  <strong>{previewProduct.description?.en ?? previewProduct.description?.uz}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}

export default Admin
