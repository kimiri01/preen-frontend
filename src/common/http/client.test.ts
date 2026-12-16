import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { authSession } from '@/common/auth/accessToken'
import { request } from '@/common/http/client'

const fetchMock = vi.fn<typeof fetch>()
const refreshMock = vi.fn<() => Promise<string>>()
const clearMock = vi.fn()

const OLD_TOKEN = 'test-old-token'
const NEW_TOKEN = 'test-new-token'

function successResponse() {
  return new Response(
    JSON.stringify({
      success: true,
      code: 'OK',
      message: '성공',
      data: { id: 1 },
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    },
  )
}

function errorResponse(status: number, code: string) {
  return new Response(
    JSON.stringify({
      success: false,
      code,
      message: '테스트 오류',
      data: null,
    }),
    {
      status,
      headers: { 'Content-Type': 'application/json' },
    },
  )
}

function authorizationAt(index: number) {
  const options = fetchMock.mock.calls[index]?.[1]
  return new Headers(options?.headers).get('Authorization')
}

function requestMember() {
  return request<{ id: number }>('/api/test/member', {
    method: 'GET',
    auth: true,
  })
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubGlobal('fetch', fetchMock)

  authSession.replaceToken(OLD_TOKEN)

  refreshMock.mockImplementation(async () => {
    authSession.setToken(NEW_TOKEN)
    return NEW_TOKEN
  })

  clearMock.mockImplementation(() => {
    authSession.replaceToken(null)
  })

  authSession.configure(refreshMock, clearMock)
})

afterEach(() => {
  authSession.replaceToken(null)
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('HTTP 인증 및 토큰 갱신', () => {
  it('공개 API 요청에는 Access Token을 포함하지 않는다', async () => {
    fetchMock.mockResolvedValueOnce(successResponse())

    const result = await request('/api/test/public', {
      method: 'GET',
    })

    expect(result).toEqual({ id: 1 })
    expect(authorizationAt(0)).toBeNull()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(refreshMock).not.toHaveBeenCalled()
  })

  it('정상 인증 요청에는 Access Token을 포함한다', async () => {
    fetchMock.mockResolvedValueOnce(successResponse())

    const result = await requestMember()

    expect(result).toEqual({ id: 1 })
    expect(authorizationAt(0)).toBe(`Bearer ${OLD_TOKEN}`)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(refreshMock).not.toHaveBeenCalled()
  })

  it('토큰이 만료되면 갱신 후 새 토큰으로 재요청한다', async () => {
    fetchMock
      .mockResolvedValueOnce(errorResponse(401, 'ACCESS_TOKEN_EXPIRED'))
      .mockResolvedValueOnce(successResponse())

    const result = await requestMember()

    expect(result).toEqual({ id: 1 })
    expect(refreshMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(authorizationAt(0)).toBe(`Bearer ${OLD_TOKEN}`)
    expect(authorizationAt(1)).toBe(`Bearer ${NEW_TOKEN}`)
    expect(authSession.getToken()).toBe(NEW_TOKEN)
  })

  it('토큰 갱신에 실패하면 기존 401 오류를 반환한다', async () => {
    fetchMock.mockResolvedValueOnce(errorResponse(401, 'ACCESS_TOKEN_EXPIRED'))

    refreshMock.mockRejectedValueOnce(new Error('테스트 갱신 실패'))

    await expect(requestMember()).rejects.toMatchObject({
      status: 401,
      code: 'ACCESS_TOKEN_EXPIRED',
    })

    expect(refreshMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('세션이 무효하면 갱신하지 않고 인증 상태를 초기화한다', async () => {
    fetchMock.mockResolvedValueOnce(errorResponse(401, 'SESSION_INVALID'))

    await expect(requestMember()).rejects.toMatchObject({
      status: 401,
      code: 'SESSION_INVALID',
    })

    expect(clearMock).toHaveBeenCalledTimes(1)
    expect(refreshMock).not.toHaveBeenCalled()
    expect(authSession.getToken()).toBeNull()
  })

  it('일반 서버 오류에서는 토큰을 갱신하지 않는다', async () => {
    fetchMock.mockResolvedValueOnce(errorResponse(500, 'INTERNAL_ERROR'))

    await expect(requestMember()).rejects.toMatchObject({
      status: 500,
      code: 'INTERNAL_ERROR',
    })

    expect(refreshMock).not.toHaveBeenCalled()
    expect(clearMock).not.toHaveBeenCalled()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('재요청에서도 토큰이 만료되면 갱신을 반복하지 않는다', async () => {
    fetchMock
      .mockResolvedValueOnce(errorResponse(401, 'ACCESS_TOKEN_EXPIRED'))
      .mockResolvedValueOnce(errorResponse(401, 'ACCESS_TOKEN_EXPIRED'))

    await expect(requestMember()).rejects.toMatchObject({
      status: 401,
      code: 'ACCESS_TOKEN_EXPIRED',
    })

    expect(refreshMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('다른 요청이 이미 갱신한 토큰이 있으면 재사용한다', async () => {
    fetchMock
      .mockImplementationOnce(async () => {
        authSession.setToken(NEW_TOKEN)
        return errorResponse(401, 'ACCESS_TOKEN_EXPIRED')
      })
      .mockResolvedValueOnce(successResponse())

    const result = await requestMember()

    expect(result).toEqual({ id: 1 })
    expect(refreshMock).not.toHaveBeenCalled()
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(authorizationAt(0)).toBe(`Bearer ${OLD_TOKEN}`)
    expect(authorizationAt(1)).toBe(`Bearer ${NEW_TOKEN}`)
  })

  it('이전 세션의 오류가 새로운 로그인 세션을 초기화하지 않는다', async () => {
    fetchMock.mockImplementationOnce(async () => {
      authSession.replaceToken(NEW_TOKEN)
      return errorResponse(401, 'SESSION_INVALID')
    })

    await expect(requestMember()).rejects.toMatchObject({
      status: 401,
      code: 'SESSION_INVALID',
    })

    expect(clearMock).not.toHaveBeenCalled()
    expect(refreshMock).not.toHaveBeenCalled()
    expect(authSession.getToken()).toBe(NEW_TOKEN)
  })

  it('갱신 후 재요청에서 세션이 무효하면 인증 상태를 초기화한다', async () => {
    fetchMock
      .mockResolvedValueOnce(errorResponse(401, 'ACCESS_TOKEN_EXPIRED'))
      .mockResolvedValueOnce(errorResponse(401, 'SESSION_INVALID'))

    await expect(requestMember()).rejects.toMatchObject({
      status: 401,
      code: 'SESSION_INVALID',
    })

    expect(refreshMock).toHaveBeenCalledTimes(1)
    expect(clearMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(authSession.getToken()).toBeNull()
  })

  it('Access Token이 없으면 만료 오류가 발생해도 갱신하지 않는다', async () => {
    authSession.replaceToken(null)

    fetchMock.mockResolvedValueOnce(errorResponse(401, 'ACCESS_TOKEN_EXPIRED'))

    await expect(requestMember()).rejects.toMatchObject({
      status: 401,
      code: 'ACCESS_TOKEN_EXPIRED',
    })

    expect(authorizationAt(0)).toBeNull()
    expect(refreshMock).not.toHaveBeenCalled()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
