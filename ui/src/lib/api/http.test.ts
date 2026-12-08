import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { config } from '@/lib/config'
import { useAuthStore } from '@/stores/auth-store'
import { getOne } from './http'

describe('request / proxy-auth network error recovery', () => {
  const reload = vi.fn()

  beforeEach(() => {
    sessionStorage.clear()
    useAuthStore.setState({
      session: {
        token: 't',
        id: '1',
        name: 'n',
        username: 'n',
        isAdmin: false,
        subsonicSalt: '',
        subsonicToken: '',
      },
    })
    vi.stubGlobal('location', { ...window.location, reload })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    delete config.extAuthLogoutURL
    delete config.auth
    reload.mockClear()
  })

  it('rethrows a plain network error when there is no proxy-auth session', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(
      new TypeError('Failed to fetch'),
    )
    await expect(getOne('song', '1')).rejects.toThrow('Failed to fetch')
    expect(reload).not.toHaveBeenCalled()
  })

  it('clears the session and reloads on a network error for a proxy-auth session', async () => {
    config.extAuthLogoutURL = 'https://idp.example.com/logout'
    config.auth = {
      token: 't',
      id: '1',
      name: 'n',
      username: 'n',
      isAdmin: false,
      subsonicSalt: '',
      subsonicToken: '',
    }
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(
      new TypeError('Failed to fetch'),
    )

    const pending = getOne('song', '1')
    await Promise.race([pending, Promise.resolve()])

    expect(reload).toHaveBeenCalledOnce()
    expect(useAuthStore.getState().session).toBeNull()
    expect(sessionStorage.getItem('ext-auth-reload-ts')).not.toBeNull()
  })

  it('does not reload again within the cooldown window', async () => {
    config.extAuthLogoutURL = 'https://idp.example.com/logout'
    config.auth = {
      token: 't',
      id: '1',
      name: 'n',
      username: 'n',
      isAdmin: false,
      subsonicSalt: '',
      subsonicToken: '',
    }
    sessionStorage.setItem('ext-auth-reload-ts', String(Date.now() - 1000))
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(
      new TypeError('Failed to fetch'),
    )

    await expect(getOne('song', '1')).rejects.toThrow('Failed to fetch')
    expect(reload).not.toHaveBeenCalled()
  })
})
