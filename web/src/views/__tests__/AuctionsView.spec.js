import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RouterView } from 'vue-router'

import vuetify from '@/plugins/vuetify'
import router from '@/router'
import { getAuctions, getCategories } from '@/services/api'
import { formatDate } from '@/utils/format'

vi.mock('@/services/api')

const EMPTY = 'Nu există licitații active.'

const watchAuction = {
  id: 'a1',
  title: 'Ceas de buzunar',
  imageUrl: null,
  categoryId: 'ceasuri',
  categoryName: 'Ceasuri',
  currentPrice: 123450,
  bidCount: 3,
  endsAt: '2027-01-15T16:30:00.000Z',
}
const bookAuction = {
  ...watchAuction,
  id: 'a2',
  title: 'Atlas',
  categoryId: 'carti',
  categoryName: 'Cărți',
}

let wrapper

async function openPage(path) {
  await router.push(path)
  wrapper = mount(RouterView, { global: { plugins: [router, vuetify] } })
  await flushPromises()
}

function cardTitles() {
  return wrapper.findAll('.v-card-title').map((title) => title.text())
}

function currentFilters() {
  return wrapper.findAll('nav a[aria-current="page"]').map((link) => link.text())
}

function findMoreButton() {
  return wrapper.findAll('button').find((button) => button.text() === 'Încarcă mai multe')
}

describe('AuctionsView', () => {
  beforeEach(() => {
    getCategories.mockResolvedValue([
      { id: 'carti', name: 'Cărți' },
      { id: 'ceasuri', name: 'Ceasuri' },
    ])
    getAuctions.mockResolvedValue({ auctions: [watchAuction], nextCursor: null })
  })

  afterEach(() => {
    wrapper.unmount()
    vi.resetAllMocks()
  })

  it('shows that it is loading, then a card that links to each auction', async () => {
    let answer
    getAuctions.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)))
    await openPage('/auctions')
    expect(wrapper.text()).toContain('Se încarcă licitațiile…')

    answer({ auctions: [watchAuction], nextCursor: null })
    await flushPromises()
    expect(wrapper.text()).not.toContain('Se încarcă')
    const card = wrapper.get('a[href="/auctions/a1"]').text()
    expect(card).toContain('Ceas de buzunar')
    expect(card).toContain('Ceasuri')
    expect(card).toContain('1.234,50\u00a0RON')
    expect(card).toContain('Oferte: 3')
    expect(card).toContain(`Se încheie: ${formatDate(watchAuction.endsAt)}`)
    expect(card).toContain('Fără imagine')
  })

  it('takes the category from the address and changes it with the filter', async () => {
    await openPage('/auctions?category=ceasuri')
    expect(getAuctions).toHaveBeenLastCalledWith({ categoryId: 'ceasuri', cursor: undefined })
    expect(currentFilters()).toEqual(['Ceasuri'])

    getAuctions.mockResolvedValue({ auctions: [bookAuction], nextCursor: null })
    await wrapper.get('nav a[href="/auctions?category=carti"]').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.fullPath).toBe('/auctions?category=carti')
    expect(getAuctions).toHaveBeenLastCalledWith({ categoryId: 'carti', cursor: undefined })
    expect(currentFilters()).toEqual(['Cărți'])
    expect(cardTitles()).toEqual(['Atlas'])
  })

  it('adds the next page below the current one until the last page', async () => {
    getAuctions.mockResolvedValueOnce({ auctions: [watchAuction], nextCursor: 'a1' })
    getAuctions.mockResolvedValueOnce({ auctions: [bookAuction], nextCursor: null })
    await openPage('/auctions')

    await findMoreButton().trigger('click')
    await flushPromises()

    expect(getAuctions).toHaveBeenLastCalledWith({ categoryId: '', cursor: 'a1' })
    expect(cardTitles()).toEqual(['Ceas de buzunar', 'Atlas'])
    expect(findMoreButton()).toBeUndefined()
  })

  it('says that there are no active auctions', async () => {
    getAuctions.mockResolvedValue({ auctions: [], nextCursor: null })
    await openPage('/auctions')

    expect(wrapper.text()).toContain(EMPTY)
  })

  it('shows the error message, without the empty text, when the API does not answer', async () => {
    getAuctions.mockRejectedValue(new Error('Serverul nu răspunde.'))
    await openPage('/auctions')

    expect(wrapper.text()).toContain('Serverul nu răspunde.')
    expect(wrapper.text()).not.toContain(EMPTY)
  })

  it('ignores a late answer for the previous category', async () => {
    let answerWatches
    getAuctions.mockReturnValueOnce(new Promise((resolve) => (answerWatches = resolve)))
    await openPage('/auctions?category=ceasuri')

    getAuctions.mockResolvedValueOnce({ auctions: [bookAuction], nextCursor: null })
    await router.push('/auctions?category=carti')
    await flushPromises()
    answerWatches({ auctions: [watchAuction], nextCursor: 'a1' })
    await flushPromises()

    expect(cardTitles()).toEqual(['Atlas'])
    expect(findMoreButton()).toBeUndefined()
  })
})
