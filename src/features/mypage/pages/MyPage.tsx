import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AsyncView } from '@/common/components/StatusViews'
import { RecentlyViewedPanel } from '@/features/accommodation/public'
import {
  getAccommodationImage,
  ReservationStatusBadge,
  stayText,
  useReservation,
} from '@/features/reservation/public'
import {
  CalendarIcon,
  CircleUserIcon,
  HeadphonesIcon,
  HeartIcon,
  HistoryIcon,
  LogOutIcon,
  TicketIcon,
  UserIcon,
} from '@/features/mypage/components/MyPageIcons'
import { useMyPageSummary } from '@/features/mypage/hooks/useMyPageSummary'
import type { MyPageSummary } from '@/features/mypage/types'
import '@/features/mypage/mypage.css'

/** 왼쪽 메뉴. to가 없는 항목은 아직 화면이 없어서 "준비 중"으로 보여 준다. */
const MENU_ITEMS: { label: string; icon: ReactNode; to?: string }[] = [
  { label: '예약 내역', icon: <CalendarIcon />, to: '/me/reservations' },
  { label: '계정 관리', icon: <UserIcon /> },
  { label: '찜한 숙소', icon: <HeartIcon /> },
  { label: '내 쿠폰', icon: <TicketIcon /> },
  // 헤더 "최근 본 숙소"와 같은 기록(localStorage)·같은 컴포넌트를 쓴다
  { label: '최근 본 숙소', icon: <HistoryIcon />, to: '/me?tab=recent' },
  { label: '고객센터', icon: <HeadphonesIcon /> },
  { label: '로그아웃', icon: <LogOutIcon />, to: '/logout' },
]

const ROLE_LABELS: Record<MyPageSummary['role'], string> = {
  GUEST: '일반 회원',
  HOST: '호스트 회원',
  ADMIN: '관리자',
}

export function MyPage() {
  const summary = useMyPageSummary()
  const [params] = useSearchParams()
  const showRecent = params.get('tab') === 'recent'

  return (
    <main className="mypage">
      <div className="mypage-heading">
        <h2>마이페이지</h2>
        <p className="muted">
          내 예약부터 계정 관리까지, PREEN 이용 정보를 한눈에 확인하세요.
        </p>
      </div>

      <div className="mypage-layout">
        <nav className="mypage-menu" aria-label="마이페이지 메뉴">
          <ul>
            {MENU_ITEMS.map((item) => (
              <li key={item.label}>
                {item.to ? (
                  <Link
                    to={item.to}
                    className="mypage-menu-item"
                    aria-current={
                      showRecent && item.to === '/me?tab=recent'
                        ? 'page'
                        : undefined
                    }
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

        <section className="mypage-content">
          {showRecent ? (
            <div className="mypage-recent">
              <RecentlyViewedPanel />
              <Link className="btn btn-small" to="/me">
                마이페이지 홈으로
              </Link>
            </div>
          ) : (
            <AsyncView
              isPending={summary.isPending}
              isError={summary.isError}
              error={summary.error}
              onRetry={() => void summary.refetch()}
            >
              {summary.data && <SummaryContent summary={summary.data} />}
            </AsyncView>
          )}
        </section>
      </div>
    </main>
  )
}

function SummaryContent({ summary }: { summary: MyPageSummary }) {
  return (
    <>
      <div className="mypage-profile">
        <span className="mypage-avatar">
          <CircleUserIcon />
        </span>
        <div className="mypage-profile-text">
          <p className="mypage-greeting">{summary.name}님, 반가워요.</p>
          <small>
            {summary.email} · {ROLE_LABELS[summary.role]}
          </small>
        </div>
        {/* 계정 관리(Should 02) 화면이 생기면 연결한다 */}
        <button
          type="button"
          className="btn btn-small"
          disabled
          title="준비 중"
        >
          내 정보 수정
        </button>
      </div>

      <dl className="mypage-stats">
        <div>
          <dt>다가오는 예약</dt>
          <dd>{summary.upcomingReservationCount}건</dd>
        </div>
        <div>
          <dt>찜한 숙소</dt>
          <dd>{summary.favoriteCount}곳</dd>
        </div>
        <div>
          <dt>답변 대기 문의</dt>
          <dd className="muted">준비 중</dd>
        </div>
      </dl>

      <div className="mypage-trip-header">
        <h3>다가오는 여행</h3>
        <Link className="btn btn-small" to="/me/reservations">
          예약 내역 전체 보기
        </Link>
      </div>

      {summary.nextReservationId ? (
        <NextTripCard reservationId={summary.nextReservationId} />
      ) : (
        <div className="mypage-trip-empty">
          <p>다가오는 여행이 없어요.</p>
          <Link className="btn btn-small" to="/accommodations">
            숙소 둘러보기
          </Link>
        </div>
      )}
    </>
  )
}

/** 다가오는 예약 1건. 기존 예약 상세 API·컴포넌트를 그대로 사용한다. */
function NextTripCard({ reservationId }: { reservationId: number }) {
  const query = useReservation(reservationId)
  const reservation = query.data

  return (
    <AsyncView
      isPending={query.isPending}
      isError={query.isError}
      error={query.error}
      onRetry={() => void query.refetch()}
    >
      {reservation && (
        <article className="mypage-trip-card">
          <img
            src={getAccommodationImage(reservation.accommodationId)}
            alt={reservation.accommodationName}
          />
          <div className="mypage-trip-info">
            <ReservationStatusBadge reservation={reservation} />
            <h4>{reservation.accommodationName}</h4>
            <small>{stayText(reservation)}</small>
            <Link
              className="btn btn-primary btn-small"
              to={`/me/reservations/${reservation.id}`}
            >
              예약 상세 보기
            </Link>
          </div>
        </article>
      )}
    </AsyncView>
  )
}
