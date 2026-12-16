// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const STORAGE_KEY = 'preen:recently-viewed'

const mocks = vi.hoisted(() => ({
  useLoginSession: vi.fn(),
  fetchMyRecentAccommodations: vi.fn(),
  fetchRecentAccommodations: vi.fn(),
  saveMyRecentlyViewed: vi.fn(),
}))

vi.mock('@/features/auth/public', () => ({
  useLoginSession: mocks.useLoginSession,
}))

vi.mock('@/features/accommodation/api/accommodationApi', () => ({
  fetchMyRecentAccommodations: mocks.fetchMyRecentAccommodations,
  fetchRecentAccommodations: mocks.fetchRecentAccommodations,
  saveMyRecentlyViewed: mocks.saveMyRecentlyViewed,
}))

let queryClient: QueryClient

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

async function renderRecentHook() {
  const { useAddRecentlyViewed, useRecentlyViewedIds } =
    await import('@/features/accommodation/hooks/useRecentlyViewed')

  return renderHook(
    () => ({
      add: useAddRecentlyViewed(),
      ids: useRecentlyViewedIds(),
    }),
    { wrapper: Wrapper },
  )
}

beforeEach(() => {
  vi.resetModules()
  vi.resetAllMocks()
  localStorage.clear()

  mocks.useLoginSession.mockReturnValue({
    restoring: false,
    member: null,
  })

  mocks.fetchMyRecentAccommodations.mockResolvedValue([])
  mocks.fetchRecentAccommodations.mockResolvedValue([])
  mocks.saveMyRecentlyViewed.mockResolvedValue(undefined)

  queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
})

afterEach(() => {
  cleanup()
  queryClient.clear()
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('최근 본 숙소', () => {
  it('저장 기록이 없으면 빈 배열을 반환한다', async () => {
    const { result } = await renderRecentHook()

    expect(result.current.ids).toEqual([])
  })

  it('처음 방문한 숙소를 저장한다', async () => {
    const { result } = await renderRecentHook()

    act(() => {
      result.current.add(1)
    })

    expect(result.current.ids).toEqual([1])
    expect(localStorage.getItem(STORAGE_KEY)).toBe('[1]')
  })

  it('가장 최근에 방문한 숙소를 맨 앞에 저장한다', async () => {
    const { result } = await renderRecentHook()

    act(() => {
      result.current.add(1)
      result.current.add(2)
      result.current.add(3)
    })

    expect(result.current.ids).toEqual([3, 2, 1])
  })

  it('같은 숙소를 재방문하면 중복 없이 맨 앞으로 이동한다', async () => {
    const { result } = await renderRecentHook()

    act(() => {
      result.current.add(1)
      result.current.add(2)
      result.current.add(3)
      result.current.add(1)
    })

    expect(result.current.ids).toEqual([1, 3, 2])
  })

  it('최근 본 숙소를 최대 10개까지만 저장한다', async () => {
    const { result } = await renderRecentHook()

    act(() => {
      for (let id = 1; id <= 11; id += 1) {
        result.current.add(id)
      }
    })

    expect(result.current.ids).toHaveLength(10)
    expect(result.current.ids).toEqual([11, 10, 9, 8, 7, 6, 5, 4, 3, 2])
  })

  it('잘못된 JSON 저장 데이터는 빈 배열로 처리한다', async () => {
    localStorage.setItem(STORAGE_KEY, 'invalid-json')

    const { result } = await renderRecentHook()

    expect(result.current.ids).toEqual([])
  })

  it('저장 데이터에서 정수가 아닌 값을 제외한다', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([1, '2', null, 3.5, 4]))

    const { result } = await renderRecentHook()

    expect(result.current.ids).toEqual([1, 4])
  })

  it('로그인 상태를 확인하는 중에는 숙소를 저장하지 않는다', async () => {
    mocks.useLoginSession.mockReturnValue({
      restoring: true,
      member: null,
    })

    const { result } = await renderRecentHook()

    act(() => {
      result.current.add(1)
    })

    expect(result.current.ids).toEqual([])
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    expect(mocks.saveMyRecentlyViewed).not.toHaveBeenCalled()
  })

  it('로그인 회원은 서버 저장 함수를 호출한다', async () => {
    mocks.useLoginSession.mockReturnValue({
      restoring: false,
      member: { userId: 1, role: 'GUEST' },
    })

    const { result } = await renderRecentHook()

    act(() => {
      result.current.add(1)
    })

    await waitFor(() => {
      expect(mocks.saveMyRecentlyViewed).toHaveBeenCalledTimes(1)
      expect(mocks.saveMyRecentlyViewed.mock.calls[0]?.[0]).toBe(1)
    })

    expect(result.current.ids).toEqual([])
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('비회원은 서버를 호출하지 않고 브라우저에 저장한다', async () => {
    const { result } = await renderRecentHook()

    act(() => {
      result.current.add(5)
    })

    expect(result.current.ids).toEqual([5])
    expect(localStorage.getItem(STORAGE_KEY)).toBe('[5]')
    expect(mocks.saveMyRecentlyViewed).not.toHaveBeenCalled()
  })
})
