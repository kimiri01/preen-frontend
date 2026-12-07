import { MyPageMenu } from '@/features/mypage/components/MyPageMenu'
import { MyReservationList } from '@/features/reservation/public'
import '@/features/mypage/mypage.css'

/** 마이페이지 "예약 내역". 왼쪽 마이페이지 메뉴와 내 예약 목록을 함께 보여 준다. */
export function MyReservationsPage() {
  return (
    <main className="mypage">
      <div className="mypage-heading">
        <h2>내 예약</h2>
        <p className="muted">숙소명·숙박 일정·예약 상태를 확인하세요.</p>
      </div>

      <div className="mypage-layout">
        <MyPageMenu active="reservations" />

        <section className="mypage-content">
          <MyReservationList />
        </section>
      </div>
    </main>
  )
}
