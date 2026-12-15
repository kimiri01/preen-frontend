import type { RouteObject } from 'react-router-dom'
import { RequireLogin } from '@/features/auth/public'
import { InquiryCreatePage } from '@/features/inquiry/pages/InquiryCreatePage'

export const inquiryRoutes: RouteObject[] = [
  {
    Component: RequireLogin,
    children: [{ path: 'inquiries/new', Component: InquiryCreatePage }],
  },
]
