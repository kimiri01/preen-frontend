import type { ReactNode } from 'react'
import {
  MyPageMenu,
  type MyPageMenuKey,
} from '@/features/mypage/components/MyPageMenu'
import '@/features/mypage/mypage.css'

/** 마이페이지 공통 틀: 제목, 왼쪽 메뉴, 오른쪽 본문. 다른 기능의 화면(회원 탈퇴)도 같은 모양으로 보이게 한다. */
export function MyPageLayout({
  active,
  title,
  description,
  children,
}: {
  active: MyPageMenuKey
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <main className="mypage">
      <div className="mypage-heading">
        <h2>{title}</h2>
        <p className="muted">{description}</p>
      </div>
      <div className="mypage-layout">
        <MyPageMenu active={active} />
        <section className="mypage-content">{children}</section>
      </div>
    </main>
  )
}
