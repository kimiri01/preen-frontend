import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  refresh: vi.fn(),
  me: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  clearQueryCache: vi.fn(),
}))

vi.mock('@/features/auth/api/login', () => ({
  loginApi: {
    refresh: mocks.refresh,
    me: mocks.me,
    login: mocks.login,
    logout: mocks.logout,
  },
}))

vi.mock('@/common/query/queryClient', () => ({
  queryClient: {
    clear: mocks.clearQueryCache,
  },
}))

function createTestToken(sid: string, value: string) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = btoa(JSON.stringify({ sid, value }))

  return `${header}.${payload}.test-signature`
}

const OLD_TOKEN = createTestToken('session-1', 'old')
const NEW_TOKEN = createTestToken('session-1', 'new')
const OTHER_TOKEN = createTestToken('session-2', 'other')

async function loadSession() {
  const { authSession } = await import('@/common/auth/accessToken')

  await import('@/features/auth/hooks/useLoginSession')

  authSession.replaceToken(OLD_TOKEN)

  return authSession
}

beforeEach(() => {
  vi.resetModules()
  vi.resetAllMocks()

  vi.stubGlobal(
    'fetch',
    vi.fn().mockRejectedValue(new Error('실제 네트워크 요청 금지')),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('로그인 세션 토큰 갱신', () => {
  it('갱신에 성공하면 새로운 Access Token을 저장한다', async () => {
    const authSession = await loadSession()

    mocks.refresh.mockResolvedValueOnce({
      accessToken: NEW_TOKEN,
    })

    const result = await authSession.refresh()

    expect(result).toBe(NEW_TOKEN)
    expect(authSession.getToken()).toBe(NEW_TOKEN)
    expect(mocks.refresh).toHaveBeenCalledTimes(1)
  })

  it('같은 세션의 토큰 갱신은 인증 버전을 변경하지 않는다', async () => {
    const authSession = await loadSession()
    const version = authSession.getVersion()

    mocks.refresh.mockResolvedValueOnce({
      accessToken: NEW_TOKEN,
    })

    await authSession.refresh()

    expect(authSession.getVersion()).toBe(version)
    expect(authSession.getToken()).toBe(NEW_TOKEN)
  })

  it('동시에 갱신을 요청하면 하나의 갱신 요청을 공유한다', async () => {
    const authSession = await loadSession()

    mocks.refresh.mockResolvedValueOnce({
      accessToken: NEW_TOKEN,
    })

    const first = authSession.refresh()
    const second = authSession.refresh()
    const third = authSession.refresh()

    expect(first).toBe(second)
    expect(second).toBe(third)

    const results = await Promise.all([first, second, third])

    expect(results).toEqual([NEW_TOKEN, NEW_TOKEN, NEW_TOKEN])

    expect(mocks.refresh).toHaveBeenCalledTimes(1)
    expect(authSession.getToken()).toBe(NEW_TOKEN)
  })

  it('이전 갱신이 완료되면 다음 갱신 요청을 실행할 수 있다', async () => {
    const authSession = await loadSession()

    const latestToken = createTestToken('session-1', 'latest')

    mocks.refresh
      .mockResolvedValueOnce({ accessToken: NEW_TOKEN })
      .mockResolvedValueOnce({ accessToken: latestToken })

    await authSession.refresh()
    await authSession.refresh()

    expect(mocks.refresh).toHaveBeenCalledTimes(2)
    expect(authSession.getToken()).toBe(latestToken)
  })

  it('토큰 갱신에 실패하면 기존 인증 상태를 초기화한다', async () => {
    const authSession = await loadSession()
    const version = authSession.getVersion()

    mocks.refresh.mockRejectedValueOnce(new Error('테스트 갱신 실패'))

    await expect(authSession.refresh()).rejects.toThrow('테스트 갱신 실패')

    expect(authSession.getToken()).toBeNull()
    expect(authSession.getVersion()).toBe(version + 1)
  })

  it('다른 세션의 토큰이 발급되면 인증 상태를 초기화한다', async () => {
    const authSession = await loadSession()

    mocks.refresh.mockResolvedValueOnce({
      accessToken: OTHER_TOKEN,
    })

    await expect(authSession.refresh()).rejects.toThrow(
      '로그인 상태가 바뀌었습니다.',
    )

    expect(authSession.getToken()).toBeNull()
  })

  it('갱신 도중 로그인 상태가 바뀌면 이전 갱신 결과를 적용하지 않는다', async () => {
    const authSession = await loadSession()

    mocks.refresh.mockImplementationOnce(async () => {
      authSession.replaceToken(OTHER_TOKEN)

      return { accessToken: NEW_TOKEN }
    })

    await expect(authSession.refresh()).rejects.toThrow(
      '로그인 상태가 바뀌었습니다.',
    )

    expect(authSession.getToken()).toBe(OTHER_TOKEN)
  })

  it('이전 세션의 갱신 실패가 새로운 로그인 상태를 초기화하지 않는다', async () => {
    const authSession = await loadSession()

    mocks.refresh.mockImplementationOnce(async () => {
      authSession.replaceToken(OTHER_TOKEN)

      throw new Error('이전 세션 갱신 실패')
    })

    await expect(authSession.refresh()).rejects.toThrow('이전 세션 갱신 실패')

    expect(authSession.getToken()).toBe(OTHER_TOKEN)
  })
})
