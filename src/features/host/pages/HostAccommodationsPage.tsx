import { useMemo, useState } from 'react'
import { Button, Input, Select, Tag } from 'antd'
import { Plus, Search } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AsyncView, EmptyState } from '@/common/components/StatusViews'
import { HostPageHeader } from '@/features/host/components/HostPageHeader'
import { hostErrorMessages } from '@/features/host/errorMessages'
import { useHostAccommodations } from '@/features/host/hooks/useHostQueries'
import type {
  HostAccommodationSummary,
  ListingStatus,
} from '@/features/host/types'
import {
  HOST_PLACEHOLDER_IMAGE,
  LISTING_TAG,
  formatStayCode,
} from '@/features/host/utils/stay'

type StatusFilter = 'ALL' | ListingStatus
type Sort = 'LATEST' | 'NAME'

export function HostAccommodationsPage() {
  const navigate = useNavigate()
  const query = useHostAccommodations()
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<StatusFilter>('ALL')
  const [sort, setSort] = useState<Sort>('LATEST')

  const stays = useMemo(() => query.data ?? [], [query.data])

  // 숙소명·주소·지역·숙소 번호로 찾고, 서버 순서(최근 등록순) 또는 이름순으로 보여 준다
  const visible = useMemo(() => {
    const word = keyword.trim().toLowerCase()
    const matched = stays.filter((stay) => {
      const text = [
        stay.name,
        stay.address,
        stay.regionName,
        stay.categoryName,
        formatStayCode(stay.id),
      ]
        .join(' ')
        .toLowerCase()
      return (
        (!word || text.includes(word)) &&
        (status === 'ALL' || stay.listingStatus === status)
      )
    })
    return sort === 'NAME'
      ? [...matched].sort((a, b) => a.name.localeCompare(b.name, 'ko'))
      : matched
  }, [stays, keyword, status, sort])

  return (
    <div className="host-v2-page">
      <HostPageHeader
        crumbs={[{ label: '내 숙소' }]}
        title={
          <>
            내 숙소 목록{' '}
            {query.isSuccess && (
              <span className="host-v2-count">{stays.length}</span>
            )}
          </>
        }
        description="등록한 숙소를 한눈에 확인하고, 숙소를 골라 수정·객실·요금으로 이어서 관리하세요."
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

      {stays.length > 0 && (
        <div className="host-v2-toolbar">
          <Input
            allowClear
            prefix={<Search size={16} />}
            placeholder="숙소명, 위치, 숙소 번호로 검색"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            className="host-v2-search"
          />
          <Select<StatusFilter>
            value={status}
            onChange={setStatus}
            prefix="상태"
            className="host-v2-filter-select"
            options={[
              { value: 'ALL', label: '전체' },
              ...(Object.keys(LISTING_TAG) as ListingStatus[]).map((value) => ({
                value,
                label: LISTING_TAG[value].label,
              })),
            ]}
          />
          <Select<Sort>
            value={sort}
            onChange={setSort}
            prefix="정렬"
            className="host-v2-filter-select"
            options={[
              { value: 'LATEST', label: '최신 등록순' },
              { value: 'NAME', label: '이름순' },
            ]}
          />
        </div>
      )}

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
            action={
              <Link className="btn btn-primary" to="/host/stays/new">
                숙소 등록 시작하기
              </Link>
            }
          />
        }
      >
        {visible.length === 0 ? (
          <EmptyState title="검색 조건에 맞는 숙소가 없어요" />
        ) : (
          <ul className="host-v2-stay-list">
            {visible.map((stay) => (
              <StayCard key={stay.id} stay={stay} />
            ))}
          </ul>
        )}
      </AsyncView>
    </div>
  )
}

function StayCard({ stay }: { stay: HostAccommodationSummary }) {
  const navigate = useNavigate()
  const tag = LISTING_TAG[stay.listingStatus]
  const needsFix = stay.listingStatus === 'REJECTED'
  // 작성 중·숨김 숙소는 공개(심사)에 무엇이 모자란지 알려 준다
  const missing = [
    stay.activeRoomCount === 0 && '판매 중 객실',
    !stay.hasRefundPolicy && '환불 규정',
  ].filter(Boolean)

  return (
    <li className="host-v2-stay-card">
      <img
        src={stay.thumbnailUrl || HOST_PLACEHOLDER_IMAGE}
        alt=""
        className="host-v2-stay-card-photo"
        loading="lazy"
      />
      <div className="host-v2-stay-card-body">
        <div className="host-v2-stay-card-title">
          <strong>{stay.name}</strong>
          <Tag color={tag.color} variant="filled">
            {tag.label}
          </Tag>
        </div>
        <p>
          {formatStayCode(stay.id)} · {stay.address} · {stay.categoryName}
        </p>
        <p className="host-v2-muted">
          객실 {stay.roomCount} (판매 중 {stay.activeRoomCount}) · {tag.summary}
        </p>
        {(stay.listingStatus === 'DRAFT' || needsFix) && missing.length > 0 && (
          <p className="host-v2-warn">
            심사를 요청하려면 {missing.join('·')} 등록이 필요해요.
          </p>
        )}
      </div>
      <div className="host-v2-stay-card-actions">
        <Button onClick={() => navigate(`/host/stays/${stay.id}/edit`)}>
          {needsFix ? '수정 후 재심사' : '수정'}
        </Button>
        <Button onClick={() => navigate(`/host/stays/${stay.id}/rooms`)}>
          객실 관리
        </Button>
      </div>
    </li>
  )
}
