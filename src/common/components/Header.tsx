import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/** 헤더 메뉴를 눌렀을 때 펼쳐질 패널 내용 (App에서 넣어 줌) */
export interface HeaderMenuPanels {
  /** "전체 카테고리"를 눌렀을 때 */
  category?: ReactNode
  /** "최근 본 숙소"를 눌렀을 때 */
  recent?: ReactNode
}

type MenuKey = keyof HeaderMenuPanels

interface HeaderProps {
  menuPanels?: HeaderMenuPanels
  memberName: string | null
  isHost: boolean
  restoring: boolean
}

const MENU_PANEL_ID = 'header-menu-panel'

export function Header({
  menuPanels = {},
  memberName,
  isHost,
  restoring,
}: HeaderProps) {
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null)
  const [panelLeft, setPanelLeft] = useState(0)
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (openMenu === null) return
    const handlePointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setOpenMenu(null)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [openMenu])

  // 같은 버튼을 다시 누르면 닫고, 다른 버튼을 누르면 그 메뉴로 바꿉니다.
  const toggleMenu = (menu: MenuKey, button: HTMLButtonElement) => {
    setPanelLeft(button.offsetLeft)
    setOpenMenu((current) => (current === menu ? null : menu))
  }

  const openPanel = openMenu === null ? null : menuPanels[openMenu]

  return (
    <header>
      <h1>
        <Link
          to="/"
          className="header-logo"
          aria-label="PREEN 홈으로"
          onClick={() => setOpenMenu(null)}
        >
          PREEN
        </Link>
      </h1>
      <nav aria-label="주 메뉴" ref={navRef}>
        <button
          type="button"
          aria-expanded={openMenu === 'category'}
          aria-controls={MENU_PANEL_ID}
          onClick={(event) => toggleMenu('category', event.currentTarget)}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-layout-grid"
            aria-hidden="true"
          >
            <rect width="7" height="7" x="3" y="3" rx="1"></rect>
            <rect width="7" height="7" x="14" y="3" rx="1"></rect>
            <rect width="7" height="7" x="14" y="14" rx="1"></rect>
            <rect width="7" height="7" x="3" y="14" rx="1"></rect>
          </svg>
          전체 카테고리
        </button>
        <button
          type="button"
          aria-expanded={openMenu === 'recent'}
          aria-controls={MENU_PANEL_ID}
          onClick={(event) => toggleMenu('recent', event.currentTarget)}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-history"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
            <path d="M3 3v5h5"></path>
            <path d="M12 7v5l4 2"></path>
          </svg>
          최근 본 숙소
        </button>
        {/* [kny] 마이페이지 "찜한 숙소"로 이동. 비로그인이면 RequireLogin이 로그인 화면으로 보낸다 */}
        <Link to="/me/favorites">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-heart"
            aria-hidden="true"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
          </svg>
          찜
        </Link>
        {memberName !== null ? (
          <>
            <Link to="/me">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-user"
                aria-hidden="true"
              >
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              마이페이지
            </Link>
            {isHost && (
              <Link to="/host/dashboard">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-house-cog"
                  aria-hidden="true"
                >
                  <path d="M10.584 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .709-1.527l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10.001v.583"></path>
                  <path d="M14 12h-4a1 1 0 0 0-1 1v8"></path>
                  <path d="m14.305 19.53.923-.382"></path>
                  <path d="m15.229 16.852-.924-.383"></path>
                  <path d="m16.852 15.228-.383-.923"></path>
                  <path d="m16.852 20.773-.383.924"></path>
                  <path d="m19.148 15.228.383-.923"></path>
                  <path d="m19.53 21.697-.382-.924"></path>
                  <path d="m20.773 16.852.922-.383"></path>
                  <path d="m20.773 19.148.922.383"></path>
                  <circle cx="18" cy="18" r="3"></circle>
                </svg>
                숙소 관리
              </Link>
            )}
            <Link to="/logout">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-log-out"
                aria-hidden="true"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" x2="9" y1="12" y2="12"></line>
              </svg>
              로그아웃
            </Link>
          </>
        ) : !restoring ? (
          <>
            <Link to="/login">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-log-in"
                aria-hidden="true"
              >
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                <polyline points="10 17 15 12 10 7"></polyline>
                <line x1="15" x2="3" y1="12" y2="12"></line>
              </svg>
              로그인
            </Link>
            <Link to="/signup">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-user-plus"
                aria-hidden="true"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <line x1="19" x2="19" y1="8" y2="14"></line>
                <line x1="22" x2="16" y1="11" y2="11"></line>
              </svg>
              회원가입
            </Link>
          </>
        ) : null}
        {openPanel && (
          <div
            id={MENU_PANEL_ID}
            className="header-menu-panel"
            style={{ left: panelLeft }}
            onClick={(event) => {
              if ((event.target as HTMLElement).closest('a')) setOpenMenu(null)
            }}
          >
            {openPanel}
          </div>
        )}
      </nav>
    </header>
  )
}
