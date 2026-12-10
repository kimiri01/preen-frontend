import { Layout, Menu, Space } from 'antd'
import type { MenuProps } from 'antd'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ForbiddenView } from '@/common/components/Screens'
import { useLoginSession } from '@/features/auth/public'

const { Header, Sider, Content } = Layout

const MENU_ITEMS: MenuProps['items'] = [
  { key: '/admin/accommodations', label: '숙소 검수' },
  { key: '/admin/host-businesses', label: '사업자 심사' },
  { key: '/admin/reviews', label: '리뷰 관리' },
]

/** 관리자 화면 틀: 위쪽 바 + 왼쪽 메뉴 + 본문. ADMIN이 아니면 권한 없음 화면을 보여 준다. */
export function AdminLayout() {
  const { member } = useLoginSession()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  if (member?.role !== 'ADMIN') return <ForbiddenView />

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Link to="/" style={{ color: '#fff', fontWeight: 700 }}>
          PREEN ADMIN
        </Link>
        <Space style={{ color: '#fff' }}>
          {member.name}
          <Link to="/logout">로그아웃</Link>
        </Space>
      </Header>
      <Layout>
        <Sider width={220} theme="light">
          <Menu
            mode="inline"
            items={MENU_ITEMS}
            selectedKeys={[pathname]}
            onClick={({ key }) => navigate(key)}
            style={{ height: '100%' }}
          />
        </Sider>
        <Content style={{ padding: 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
