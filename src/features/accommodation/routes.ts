import { lazy } from 'react'
import type { RouteObject } from 'react-router-dom'

const AccommodationDetailPage = lazy(() =>
  import('@/features/accommodation/pages/AccommodationDetailPage').then(
    (module) => ({
      default: module.AccommodationDetailPage,
    }),
  ),
)

const AccommodationListPage = lazy(() =>
  import('@/features/accommodation/pages/AccommodationListPage').then(
    (module) => ({
      default: module.AccommodationListPage,
    }),
  ),
)

/** 숙소 검색 목록. 조건은 URL 쿼리 스트링(?categoryId=&regionId=&keyword=…)으로 받는다. */
export const accommodationRoutes: RouteObject[] = [
  { path: 'accommodations', Component: AccommodationListPage },
  // [kny] 숙소 상세. accommodationDetailPath(id)가 만드는 주소와 같다.
  {
    path: 'accommodations/:accommodationId',
    Component: AccommodationDetailPage,
  },
]
