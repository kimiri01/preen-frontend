export { AccommodationSection } from '@/features/accommodation/components/AccommodationSection'

export { estimateExtraPersonFee } from '@/features/accommodation/utils/estimateExtraPersonFee'
export { CategoryBar } from '@/features/accommodation/components/CategoryBar'
export { CategoryMenuPanel } from '@/features/accommodation/components/CategoryMenuPanel'
export { SearchBar } from '@/features/accommodation/components/SearchBar'
export { useFilterIds } from '@/features/accommodation/hooks/useFilterIds'
export { RecentlyViewedPanel } from '@/features/accommodation/components/RecentlyViewedPanel'
export { useAccommodationFilter } from '@/features/accommodation/hooks/useAccommodationFilter'
export { accommodationRoutes } from '@/features/accommodation/routes'
export { accommodationListPath } from '@/features/accommodation/hooks/useSearchConditions'
export type {
  Accommodation,
  AccommodationFilter,
  RefundRule,
  RefundPolicy,
} from '@/features/accommodation/types'


export { accommodationDetailPath } from '@/features/accommodation/hooks/useSearchConditions'
export { useAccommodationDetail } from '@/features/accommodation/hooks/useAccommodationDetail'
export { useCategories } from '@/features/accommodation/hooks/useCategories'
export { useRegions } from '@/features/accommodation/hooks/useRegions'

export { RefundPolicyTable } from '@/features/accommodation/components/RefundPolicyTable'
export { useRoomAvailability } from '@/features/accommodation/hooks/useRoomAvailability'

export { accommodationKeys } from '@/features/accommodation/queryKeys'
export {
  getImageSrc,
  handleImageError,
} from '@/features/accommodation/utils/imageFallback'

// [kny] 찜 기능(features/favorite)과 마이페이지 "찜한 숙소"에서 쓰기 위해 공개
export { AccommodationCard } from '@/features/accommodation/components/AccommodationCard'
export { toAccommodation } from '@/features/accommodation/api/accommodationApi'
export {
  FavoriteBindingContext,
  useFavoriteBinding,
} from '@/features/accommodation/favoriteBinding'
export type {
  AccommodationSummaryResponse,
  FavoriteBinding,
} from '@/features/accommodation/types'

