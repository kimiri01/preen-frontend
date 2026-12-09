import type { ReactNode } from 'react'
import { FavoriteBindingContext } from '@/features/accommodation/public'
import { useFavoriteBindingValue } from '@/features/favorite/hooks/useFavorites'

/**
 * 숙소 카드의 하트(메인·검색 목록·찜한 숙소)가 서버 찜과 연결되도록 찜 상태를 넣어 줍니다.
 * App.tsx에서 화면 전체를 감쌉니다.
 */
export function FavoriteBindingProvider({ children }: { children: ReactNode }) {
  const binding = useFavoriteBindingValue()
  return (
    <FavoriteBindingContext.Provider value={binding}>
      {children}
    </FavoriteBindingContext.Provider>
  )
}
