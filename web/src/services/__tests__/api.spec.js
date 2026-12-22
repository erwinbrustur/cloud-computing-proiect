import { afterEach, describe, expect, it, vi } from 'vitest'

import { getHealth } from '../api'

const GENERAL_ERROR = 'Serverul nu răspunde. Încearcă din nou mai târziu.'

describe('getHealth', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('rejects with the message of an error response', async () => {
    const response = Response.json({ error: 'Ruta nu există' }, { status: 404 })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response))

    await expect(getHealth()).rejects.toThrow('Ruta nu există')
  })

  it('rejects with the general message when there is no connection', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(getHealth()).rejects.toThrow(GENERAL_ERROR)
  })

  it('rejects with the general message when the response is not JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 502 })))

    await expect(getHealth()).rejects.toThrow(GENERAL_ERROR)
  })
})
