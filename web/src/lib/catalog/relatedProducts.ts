function stableHash(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 16777619)
  }
  return hash >>> 0
}

export function deterministicProductOrder<T extends { id: string }>(products: T[], productId: string): T[] {
  return [...products].sort((left, right) => {
    const leftHash = stableHash(`${productId}:${left.id}`)
    const rightHash = stableHash(`${productId}:${right.id}`)
    return leftHash - rightHash || left.id.localeCompare(right.id)
  })
}

const buenosAiresDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Argentina/Buenos_Aires',
})

export function dailyProductOrder<T extends { id: string }>(products: T[], date = new Date()): T[] {
  return deterministicProductOrder(products, buenosAiresDay.format(date))
}
