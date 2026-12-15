import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useLoginSession } from '@/features/auth/public'
import {
  CalendarIcon,
  HeadphonesIcon,
  HeartIcon,
  HistoryIcon,
  LogOutIcon,
  UserIcon,
} from '@/features/mypage/components/MyPageIcons'

export type MyPageMenuKey =
  | 'reservations'
  | 'account'
  | 'favorites'
  | 'recent'
  | 'support'
  | 'inquiries'
  | 'logout'
  | 'withdrawal'

/** 마이페이지·계정 관리 왼쪽 메뉴. to가 없는 항목은 아직 화면이 없어 "준비 중"으로 보여 준다. */
const MENU_ITEMS: {
  key: MyPageMenuKey
  label: string
  icon: ReactNode
  to?: string
}[] = [
  {
    key: 'reservations',
    label: '예약 내역',
    icon: <CalendarIcon />,
    to: '/me/reservations',
  },
  {
    key: 'account',
    label: '계정 관리',
    icon: <UserIcon />,
    to: '/me/account',
  },
  {
    key: 'favorites',
    label: '찜한 숙소',
    icon: <HeartIcon />,
    to: '/me/favorites',
  },
  // 헤더 "최근 본 숙소"와 같은 기록(localStorage)·같은 컴포넌트를 쓴다
  {
    key: 'recent',
    label: '최근 본 숙소',
    icon: <HistoryIcon />,
    to: '/me?tab=recent',
  },
  {
    key: 'support',
    label: '고객센터',
    icon: <HeadphonesIcon />,
  },
  {
    key: 'inquiries',
    label: '내 문의 내역',
    icon: <HeadphonesIcon />,
    to: '/me/inquiries',
  },
  {
    key: 'logout',
    label: '로그아웃',
    icon: <LogOutIcon />,
    to: '/logout',
  },
  {
    key: 'withdrawal',
    label: '회원 탈퇴',
    icon: <UserIcon />,
    to: '/withdrawal',
  },
]

export function MyPageMenu({ active }: { active?: MyPageMenuKey }) {
  const { member } = useLoginSession()

  // 내 문의 내역은 게스트 회원에게만 표시한다.
  const visibleMenuItems = MENU_ITEMS.filter(
    (item) => item.key !== 'inquiries' || member?.role === 'GUEST',
  )

  return (
    <nav className="mypage-menu" aria-label="마이페이지 메뉴">
      <ul>
        {visibleMenuItems.map((item) => (
          <li key={item.key}>
            {item.to ? (
              <Link
                to={item.to}
                className="mypage-menu-item"
                aria-current={active === item.key ? 'page' : undefined}
              >
                {item.icon}
                {item.label}
              </Link>
            ) : (
              <span
                className="mypage-menu-item is-disabled"
                aria-disabled="true"
              >
                {item.icon}
                {item.label}
                <small>준비 중</small>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}
