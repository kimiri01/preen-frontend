import { MyPageMenu } from '@/features/mypage/components/MyPageMenu'
import { MyInquiryList } from '@/features/inquiry/public'
import '@/features/mypage/mypage.css'

export function MyInquiriesPage() {
  return (
    <main className="mypage">
      <div className="mypage-heading">
        <h2>내 문의 내역</h2>
        <p className="muted">작성한 문의와 답변 상태를 확인하세요.</p>
      </div>

      <div className="mypage-layout">
        <MyPageMenu active="inquiries" />

        <section className="mypage-content">
          <MyInquiryList />
        </section>
      </div>
    </main>
  )
}
