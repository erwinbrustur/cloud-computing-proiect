import { afterEach, describe, expect, it, vi } from 'vitest'

import { getAuctions, getHealth } from '../api'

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

describe('getAuctions', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('sends the category and the cursor, and leaves out empty values', async () => {
    const fetch = vi.fn(async () => Response.json({ auctions: [], nextCursor: null }))
    vi.stubGlobal('fetch', fetch)

    await getAuctions({ categoryId: 'ceasuri', cursor: 'a12' })
    await getAuctions({ categoryId: '', cursor: undefined })

    expect(fetch).toHaveBeenNthCalledWith(1, '/api/auctions?categoryId=ceasuri&cursor=a12')
    expect(fetch).toHaveBeenNthCalledWith(2, '/api/auctions?')
  })
})
