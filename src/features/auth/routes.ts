import { lazy } from 'react'
import type { RouteObject } from 'react-router-dom'
import { RequireLogin } from '@/features/auth/components/RequireLogin'

const SignupPage = lazy(() =>
  import('@/features/auth/pages/SignupPage').then((module) => ({
    default: module.SignupPage,
  })),
)

const LoginPage = lazy(() =>
  import('@/features/auth/pages/LoginPage').then((module) => ({
    default: module.LoginPage,
  })),
)

const LogoutPage = lazy(() =>
  import('@/features/auth/pages/LogoutPage').then((module) => ({
    default: module.LogoutPage,
  })),
)

const PasswordResetPage = lazy(() =>
  import('@/features/auth/pages/PasswordResetPage').then((module) => ({
    default: module.PasswordResetPage,
  })),
)

const PasswordResetRequestPage = lazy(() =>
  import('@/features/auth/pages/PasswordResetRequestPage').then((module) => ({
    default: module.PasswordResetRequestPage,
  })),
)

const WithdrawalPage = lazy(() =>
  import('@/features/auth/pages/WithdrawalPage').then((module) => ({
    default: module.WithdrawalPage,
  })),
)

export const authRoutes: RouteObject[] = [
  { path: 'signup', Component: SignupPage },
  { path: 'login', Component: LoginPage },
  { path: 'logout', Component: LogoutPage },
  { path: 'password-reset/request', Component: PasswordResetRequestPage },
  { path: 'password-reset', Component: PasswordResetPage },
  {
    Component: RequireLogin,
    children: [{ path: 'withdrawal', Component: WithdrawalPage }],
  },
]
