import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { Avatar, ConfigProvider, Layout, Menu, Select, Tag } from 'antd'
import type { MenuProps } from 'antd'
import {
  ArrowRight,
  BedDouble,
  Bell,
  Building,
  CalendarDays,
  Check,
  ChevronsUpDown,
  ClipboardList,
  House,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  Ticket,
  Wallet,
} from 'lucide-react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ForbiddenView } from '@/common/components/Screens'
import { useLoginSession } from '@/features/auth/public'
import { useHostAccommodations } from '@/features/host/hooks/useHostQueries'
import { useStayParam } from '@/features/host/hooks/useStayParam'
import { HOST_THEME } from '@/features/host/theme'
import type { HostAccommodationSummary } from '@/features/host/types'
import {
  LAST_STAY_STORAGE_KEY,
  LISTING_TAG,
  formatStayCode,
} from '@/features/host/utils/stay'
import '@/features/host/host.css'

const { Header, Sider, Content } = Layout

/** 계정 단위 메뉴 (숙소와 상관없이 항상 같은 주소) */
const ACCOUNT_MENU = [
  {
    key: '/host/dashboard',
    icon: <LayoutDashboard size={18} />,
    label: '대시보드',
  },
  { key: '/host/stays', icon: <Building size={18} />, label: '내 숙소' },
  { key: '/host/settlement', icon: <Wallet size={18} />, label: '정산' },
  {
    key: '/host/inquiries',
    icon: <MessageSquare size={18} />,
    label: '고객 문의',
  },
  { key: '/host/coupons', icon: <Ticket size={18} />, label: '할인 쿠폰' },
]

/** 숙소 단위 메뉴 (/host/stays/:stayId/<section>) */
const STAY_MENU = [
  { section: 'rooms', icon: <BedDouble size={18} />, label: '객실' },
  { section: 'rates', icon: <CalendarDays size={18} />, label: '요금 및 재고' },
  {
    section: 'reservations',
    icon: <ClipboardList size={18} />,
    label: '예약 관리',
  },
]

type StayOption = {
  value: number
  label: ReactNode
  stay: HostAccommodationSummary
}

function readLastStayId() {
  const saved = Number(localStorage.getItem(LAST_STAY_STORAGE_KEY))
  return Number.isInteger(saved) && saved > 0 ? saved : null
}

export function HostLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { member } = useLoginSession()
  const staysQuery = useHostAccommodations()
  const stays = staysQuery.data ?? []

  const routeStayId = useStayParam()
  const section = routeStayId ? pathname.split('/')[4] : undefined
  const lastStayId = readLastStayId()
  // 주소의 숙소 → 마지막으로 본 숙소 → 첫 숙소 순서로 고른다
  const currentStayId =
    routeStayId ??
    (stays.some((s) => s.id === lastStayId) ? lastStayId : stays[0]?.id) ??
    null
  const currentStay = stays.find((s) => s.id === currentStayId)

  // 목록을 받아 왔는데 주소의 숙소가 없으면 다른 호스트의 숙소다
  const forbidden = routeStayId !== null && staysQuery.isSuccess && !currentStay

  useEffect(() => {
    if (routeStayId) {
      localStorage.setItem(LAST_STAY_STORAGE_KEY, String(routeStayId))
    }
  }, [routeStayId])

  // 숙소를 바꿔도 보던 메뉴는 그대로 두고 숙소만 바꾼다
  const changeStay = (nextId: number) => {
    void navigate(`/host/stays/${nextId}/${section ?? 'rooms'}`)
  }

  const accountItems: MenuProps['items'] = [
    { type: 'group', label: '내 운영 공간', children: ACCOUNT_MENU },
  ]
  const stayItems: MenuProps['items'] = STAY_MENU.map((item) => ({
    key: `/host/stays/${currentStayId}/${item.section}`,
    icon: item.icon,
    label: item.label,
    disabled: currentStayId === null,
  }))

  // '내 숙소'는 목록·등록·정보 수정에서만 선택하고, 객실·요금·예약에서는 숙소별 메뉴를 선택한다
  const isStayMenu = STAY_MENU.some((item) => item.section === section)
  const selectedKeys = [
    ...ACCOUNT_MENU.filter((item) =>
      item.key === '/host/stays'
        ? pathname.startsWith(item.key) && !isStayMenu
        : pathname.startsWith(item.key),
    ).map((item) => item.key),
    ...(isStayMenu ? [pathname.split('/').slice(0, 5).join('/')] : []),
  ]

  const memberName = member?.name ?? '호스트'

  return (
    <ConfigProvider theme={HOST_THEME}>
      <Layout className="host-v2">
        <Header className="host-v2-header">
          <Link to="/" className="host-v2-brand">
            <strong>PREEN</strong>
            <span>HOST CENTER</span>
          </Link>
          <div className="host-v2-user">
            <Bell size={19} aria-label="알림" />
            <span>{memberName}</span>
            <Link to="/logout" className="host-v2-logout">
              <LogOut size={18} />
              로그아웃
            </Link>
          </div>
        </Header>

        <Layout hasSider>
          <Sider width={256} className="host-v2-sider">
            <div className="host-v2-sider-inner">
              <div className="host-v2-profile">
                <Avatar size={38} className="host-v2-avatar">
                  {memberName.charAt(0)}
                </Avatar>
                <div className="host-v2-profile-name">{memberName} 님</div>
              </div>

              <Menu
                mode="inline"
                items={accountItems}
                selectedKeys={selectedKeys}
                onClick={({ key }) => void navigate(key)}
              />

              <section className="host-v2-stay-group">
                <div className="host-v2-group-label">숙소별 관리</div>

                {staysQuery.isSuccess && stays.length === 0 ? (
                  <div className="host-v2-stay-empty">
                    <div className="host-v2-stay-box is-muted">
                      등록된 숙소 없음
                      <ChevronsUpDown size={16} />
                    </div>
                    <p>먼저 숙소를 등록하세요</p>
                    <Link to="/host/stays/new">
                      숙소 등록하기 <ArrowRight size={14} />
                    </Link>
                  </div>
                ) : stays.length === 1 ? (
                  // 숙소가 하나면 고를 것이 없으므로 드롭다운 대신 이름만 보여 준다
                  <div className="host-v2-stay-box">
                    <House size={16} className="host-v2-stay-icon" />
                    <span className="host-v2-stay-name">{stays[0].name}</span>
                  </div>
                ) : (
                  <Select<number, StayOption>
                    className="host-v2-stay-select"
                    value={currentStayId ?? undefined}
                    loading={staysQuery.isPending}
                    placeholder="숙소를 선택하세요"
                    onChange={changeStay}
                    suffix={<ChevronsUpDown size={16} />}
                    menuItemSelectedIcon={<Check size={16} />}
                    popupMatchSelectWidth={248}
                    options={stays.map((stay) => ({
                      value: stay.id,
                      stay,
                      label: (
                        <span className="host-v2-stay-label">
                          <House size={16} className="host-v2-stay-icon" />
                          <span className="host-v2-stay-name">{stay.name}</span>
                        </span>
                      ),
                    }))}
                    optionRender={({ data }) => (
                      <div className="host-v2-stay-option">
                        <div className="host-v2-stay-name">
                          {data.stay.name}
                        </div>
                        <StayMeta stay={data.stay} />
                      </div>
                    )}
                    popupRender={(menu) => (
                      <>
                        <div className="host-v2-stay-popup-title">
                          내 숙소 {stays.length}곳
                        </div>
                        {menu}
                        <Link to="/host/stays/new" className="host-v2-stay-new">
                          <Plus size={15} />새 숙소 등록
                        </Link>
                      </>
                    )}
                  />
                )}

                {currentStay && <StayMeta stay={currentStay} />}

                <Menu
                  mode="inline"
                  items={stayItems}
                  selectedKeys={selectedKeys}
                  onClick={({ key }) => void navigate(key)}
                  className="host-v2-stay-menu"
                />
              </section>

              <div className="host-v2-scope">
                <Lock size={14} />
                본인 소유 숙소만 표시
              </div>
            </div>
          </Sider>

          <Content className="host-v2-content">
            {forbidden ? <ForbiddenView /> : <Outlet />}
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  )
}

/** 숙소 번호 · 공개 상태 배지 */
function StayMeta({ stay }: { stay: HostAccommodationSummary }) {
  const tag = LISTING_TAG[stay.listingStatus]
  return (
    <div className="host-v2-stay-meta">
      <span>{formatStayCode(stay.id)}</span>
      <span>·</span>
      <Tag color={tag.color} variant="filled">
        {tag.label}
      </Tag>
    </div>
  )
}
