const priceFormatter = new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON' })
// Without a time zone: the one of the browser.
const dateFormatter = new Intl.DateTimeFormat('ro-RO', { dateStyle: 'long', timeStyle: 'short' })

// Prices are stored in bani: 1 RON = 100 (DATA-8).
export function formatPrice(bani) {
  return priceFormatter.format(bani / 100)
}

export function formatDate(iso) {
  return dateFormatter.format(new Date(iso))
}
