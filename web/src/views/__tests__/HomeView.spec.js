import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import vuetify from '@/plugins/vuetify'
import { getHealth } from '@/services/api'
import HomeView from '../HomeView.vue'

vi.mock('@/services/api')

function mountHome() {
  return mount(HomeView, { global: { plugins: [vuetify] } })
}

describe('HomeView', () => {
  it('shows that it is loading, then that the API is connected', async () => {
    getHealth.mockResolvedValue({ status: 'ok' })
    const wrapper = mountHome()
    expect(wrapper.text()).toContain('Se verifică conexiunea cu serverul…')

    await flushPromises()
    expect(wrapper.text()).toContain('Serverul este conectat.')
    expect(wrapper.text()).not.toContain('Se verifică')
  })

  it('shows the error message when the API does not answer', async () => {
    getHealth.mockRejectedValue(new Error('Serverul nu răspunde.'))
    const wrapper = mountHome()

    await flushPromises()
    expect(wrapper.text()).toContain('Serverul nu răspunde.')
  })
})
