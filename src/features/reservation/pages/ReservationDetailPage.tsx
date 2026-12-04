import { Link, useParams } from 'react-router-dom'
import { QueryPage } from '@/common/components/QueryPage'
import { EmptyState } from '@/common/components/StatusViews'
import { CompletedReservationDetailView } from '@/features/reservation/components/CompletedReservationDetailView'
import { ReservationDetailView } from '@/features/reservation/components/ReservationDetailView'
import { reservationErrorMessages } from '@/features/reservation/errorMessages'
import { useReservation } from '@/features/reservation/hooks/useReservations'
import '@/features/reservation/reservation.css'

const reservationNotFound = (
  <EmptyState
    title="예약을 찾을 수 없습니다"
    action={
      <Link className="btn" to="/me/reservations">
        내 예약 목록
      </Link>
    }
  />
)

/** 예약 상세 본문. 마이페이지 "예약 내역" 화면 안에 들어가서 <main>과 제목 없이 그린다. (제목은 마이페이지가 그린다) */
export function MyReservationDetail() {
  const params = useParams()
  const id = Number(params.id)
  const valid = Number.isInteger(id) && id > 0
  const query = useReservation(valid ? id : undefined)
  const { refetch } = query

  // 주소 id 오류는 QueryPage 전에 거른다. (비활성 query는 계속 로딩 상태)
  if (!valid) return reservationNotFound

  return (
    <QueryPage
      query={query}
      errorMessages={reservationErrorMessages}
      // 로딩·오류 화면도 마이페이지 본문 안에 그린다 (기본 틀 <main className="narrow">를 쓰지 않음)
      frame={(content) => content}
      notFound={reservationNotFound}
    >
      {(reservation) =>
        reservation.status === 'COMPLETED' ? (
          <CompletedReservationDetailView reservation={reservation} />
        ) : (
          // refetch는 TanStack이 주는 안정된 함수를 그대로 넘긴다. (새 함수로 감싸면 useEffect가 매 렌더 다시 돈다)
          <ReservationDetailView reservation={reservation} refetch={refetch} />
        )
      }
    </QueryPage>
  )
}
