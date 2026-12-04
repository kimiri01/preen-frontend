import { Button, Card, Statistic } from 'antd'
import { Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AsyncView, EmptyState } from '@/common/components/StatusViews'
import { HostPageHeader } from '@/features/host/components/HostPageHeader'
import { hostErrorMessages } from '@/features/host/errorMessages'
import { useHostAccommodations } from '@/features/host/hooks/useHostQueries'
import type { ListingStatus } from '@/features/host/types'
import { LISTING_TAG } from '@/features/host/utils/stay'

/** 대시보드 전용 API가 없어 내 숙소 목록으로 상태별 현황만 보여 준다 */
export function HostDashboardPage() {
  const navigate = useNavigate()
  const query = useHostAccommodations()
  const stays = query.data ?? []
  const countOf = (status: ListingStatus) =>
    stays.filter((stay) => stay.listingStatus === status).length
  // 바로 손봐야 하는 숙소 (작성 중·반려)
  const todo = stays.filter(
    (stay) =>
      stay.listingStatus === 'DRAFT' || stay.listingStatus === 'REJECTED',
  )

  return (
    <div className="host-v2-page">
      <HostPageHeader
        title="대시보드"
        description="내 숙소의 공개 상태를 한눈에 확인하세요."
        extra={
          <Button
            color="default"
            variant="solid"
            icon={<Plus size={16} />}
            onClick={() => navigate('/host/stays/new')}
          >
            새 숙소 등록
          </Button>
        }
      />

      <AsyncView
        isPending={query.isPending}
        isError={query.isError}
        error={query.error}
        errorMessages={hostErrorMessages}
        onRetry={() => void query.refetch()}
        isEmpty={stays.length === 0}
        empty={
          <EmptyState
            title="아직 등록된 숙소가 없어요"
            description="첫 숙소를 등록하면 객실·요금·예약 메뉴를 쓸 수 있어요."
          />
        }
      >
        <div className="host-v2-stat-grid">
          <Card size="small">
            <Statistic title="전체 숙소" value={stays.length} suffix="곳" />
          </Card>
          {(['LISTED', 'PENDING', 'DRAFT', 'REJECTED', 'HIDDEN'] as const).map(
            (status) => (
              <Card size="small" key={status}>
                <Statistic
                  title={LISTING_TAG[status].label}
                  value={countOf(status)}
                  suffix="곳"
                />
              </Card>
            ),
          )}
        </div>

        {todo.length > 0 && (
          <Card size="small" title="손봐야 할 숙소" className="host-v2-gap-top">
            <ul className="host-v2-todo">
              {todo.map((stay) => (
                <li key={stay.id}>
                  <span>
                    <strong>{stay.name}</strong> ·{' '}
                    {LISTING_TAG[stay.listingStatus].summary}
                  </span>
                  <Button
                    size="small"
                    onClick={() => navigate(`/host/stays/${stay.id}/edit`)}
                  >
                    {stay.listingStatus === 'REJECTED'
                      ? '수정 후 재심사'
                      : '이어서 작성'}
                  </Button>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </AsyncView>
    </div>
  )
}
