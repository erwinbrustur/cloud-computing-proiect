import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import vuetify from '@/plugins/vuetify'
import router from '@/router'
import { getAuctions, getCategories } from '@/services/api'
import App from '../App.vue'

vi.mock('@/services/api')

let wrapper

async function openApp(path) {
  await router.push(path)
  wrapper = mount(App, { global: { plugins: [router, vuetify] } })
  await flushPromises()
}

function useNarrowWindow() {
  // jsdom always answers for a 1024 px screen; Vuetify asks again on every resize.
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  window.dispatchEvent(new Event('resize'))
}

describe('App', () => {
  beforeEach(() => {
    getCategories.mockResolvedValue([])
    getAuctions.mockResolvedValue({ auctions: [], nextCursor: null })
  })

  afterEach(() => {
    wrapper.unmount()
    // The tests share one Vuetify instance: make it read the real window size again.
    vi.unstubAllGlobals()
    window.dispatchEvent(new Event('resize'))
  })

  it('shows the app name and the navigation links in the bar', async () => {
    await openApp('/')

    expect(wrapper.get('header').text()).toContain('Licitații live')
    const links = wrapper.findAll('header nav a')
    expect(links.map((link) => [link.text(), link.attributes('href')])).toEqual([
      ['Acasă', '/'],
      ['Licitații', '/auctions'],
      ['Adaugă licitație', '/auctions/new'],
      ['Autentificare', '/login'],
    ])
  })

  it('opens the page of a clicked link and marks only that link as active', async () => {
    await openApp('/')

    await wrapper.get('header a[href="/auctions"]').trigger('click')
    await flushPromises()

    expect(wrapper.get('main h1').text()).toBe('Licitații')
    const activeLinks = wrapper.findAll('header a[aria-current="page"]')
    expect(activeLinks.map((link) => link.text())).toEqual(['Licitații'])
  })

  it('moves the links to a menu in a narrow window', async () => {
    useNarrowWindow()
    await openApp('/')
    const drawer = wrapper.get('.v-navigation-drawer')

    expect(wrapper.find('header a').exists()).toBe(false)
    expect(drawer.classes()).not.toContain('v-navigation-drawer--active')

    await wrapper.get('button[aria-label="Meniu"]').trigger('click')
    expect(drawer.classes()).toContain('v-navigation-drawer--active')

    await drawer.get('a[href="/login"]').trigger('click')
    await flushPromises()
    expect(wrapper.get('main h1').text()).toBe('Autentificare')
    expect(drawer.classes()).not.toContain('v-navigation-drawer--active')
  })

  it.each([
    ['/auctions/a1', 'Licitație'],
    ['/auctions/new', 'Adaugă licitație'],
    ['/login', 'Autentificare'],
  ])('shows a placeholder page at %s', async (path, title) => {
    await openApp(path)

    expect(wrapper.get('main h1').text()).toBe(title)
    expect(wrapper.get('main').text()).toContain('În curând')
  })

  it('shows the "not found" page at an unknown address', async () => {
    await openApp('/missing')

    expect(wrapper.get('main h1').text()).toBe('Pagina nu există')
    expect(wrapper.get('main a[href="/"]').text()).toBe('Acasă')
  })
})
