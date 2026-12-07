import { Alert, Button, Card, Form, Popconfirm, Tag } from 'antd'
import {
  BedDouble,
  CircleCheck,
  CircleDashed,
  EyeOff,
  Send,
  Eye,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { NotFoundView } from '@/common/components/Screens'
import { QueryPage } from '@/common/components/QueryPage'
import { getErrorMessage } from '@/common/http'
import {
  AccommodationAmenityFields,
  AccommodationBasicFields,
  AccommodationPhotoFields,
  toFormValues,
  toRequest,
} from '@/features/host/components/AccommodationFields'
import type { AccommodationFormValues } from '@/features/host/components/AccommodationFields'
import {
  HostPageHeader,
  HostSectionTitle,
} from '@/features/host/components/HostPageHeader'
import { RefundPolicyForm } from '@/features/host/components/RefundPolicyForm'
import { hostErrorMessages } from '@/features/host/errorMessages'
import {
  useHostAccommodation,
  useListingAction,
  useUpdateAccommodation,
} from '@/features/host/hooks/useHostQueries'
import { useStayParam } from '@/features/host/hooks/useStayParam'
import type { HostAccommodationDetail } from '@/features/host/types'
import { LISTING_TAG, formatStayCode } from '@/features/host/utils/stay'

export function HostStayEditPage() {
  const stayId = useStayParam()
  const query = useHostAccommodation(stayId)

  if (stayId === null) return <NotFoundView />
  return (
    <QueryPage
      query={query}
      errorMessages={hostErrorMessages}
      frame={(content) => content}
      notFound={<NotFoundView title="숙소를 찾을 수 없습니다" />}
    >
      {(stay) => <EditView key={stay.id} stay={stay} />}
    </QueryPage>
  )
}

function EditView({ stay }: { stay: HostAccommodationDetail }) {
  const navigate = useNavigate()
  const [form] = Form.useForm<AccommodationFormValues>()
  const update = useUpdateAccommodation(stay.id)

  const rejected = stay.listingStatus === 'REJECTED'
  // 심사·정지 중에는 결과가 나올 때까지 고치지 않는다
  const locked =
    stay.listingStatus === 'PENDING' || stay.listingStatus === 'SUSPENDED'

  const hasActiveRoom = stay.rooms.some((room) => room.status === 'ACTIVE')
  const hasRefundPolicy = stay.refundPolicy !== null
  const checks = [
    { label: '숙소 기본 정보·사진', done: true },
    {
      label: `판매 중 객실 1개 이상 (${stay.rooms.filter((room) => room.status === 'ACTIVE').length}개)`,
      done: hasActiveRoom,
    },
    { label: '환불 규정', done: hasRefundPolicy },
  ]

  return (
    <div className="host-v2-page">
      <HostPageHeader
        crumbs={[
          { label: '내 숙소', to: '/host/stays' },
          { label: stay.name },
          { label: '숙소 정보 수정' },
        ]}
        title={
          rejected ? '반려 사유를 고치고 재심사를 요청하세요' : '숙소 정보 수정'
        }
        description={
          rejected
            ? '반려된 숙소는 모든 항목을 고칠 수 있어요. 재심사를 요청하면 고친 내용 전체를 다시 확인해요.'
            : '고칠 항목을 바꾸고 섹션별로 저장하세요. 저장하면 바로 반영돼요.'
        }
        extra={
          <Button
            icon={<BedDouble size={16} />}
            onClick={() => navigate(`/host/stays/${stay.id}/rooms`)}
          >
            객실 관리
          </Button>
        }
      />

      <ListingStatusCard stay={stay} ready={hasActiveRoom && hasRefundPolicy} />

      <div className="host-v2-form-grid">
        <div className="host-v2-form-main">
          <Form<AccommodationFormValues>
            form={form}
            layout="vertical"
            initialValues={toFormValues(stay)}
            onFinish={(values) => update.mutate(toRequest(values))}
            disabled={locked}
            scrollToFirstError
          >
            <Card title={<HostSectionTitle no="01" title="숙소 기본 정보" />}>
              <AccommodationBasicFields />
            </Card>
            <Card
              title={<HostSectionTitle no="02" title="사진·소개·편의시설" />}
              className="host-v2-gap-top"
            >
              <AccommodationPhotoFields />
              <AccommodationAmenityFields />
            </Card>

            {update.isError && (
              <Alert
                type="error"
                showIcon
                className="host-v2-gap-top"
                title={getErrorMessage(update.error, hostErrorMessages)}
              />
            )}
            {update.isSuccess && (
              <Alert
                type="success"
                showIcon
                className="host-v2-gap-top"
                title="숙소 정보를 저장했어요."
              />
            )}
            <div className="host-v2-form-actions">
              <Button onClick={() => form.resetFields()}>되돌리기</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={update.isPending}
              >
                숙소 정보 저장
              </Button>
            </div>
          </Form>

          <Card
            title={<HostSectionTitle no="03" title="취소·환불 규정" />}
            extra={
              stay.refundPolicy && (
                <span className="host-v2-muted">
                  현재 {stay.refundPolicy.version}
                </span>
              )
            }
          >
            <p className="host-v2-hint">
              저장할 때마다 새 버전이 만들어지고, 이미 받은 예약은 예약할 때의
              규정을 따라요.
            </p>
            <RefundPolicyForm
              accommodationId={stay.id}
              policy={stay.refundPolicy}
              disabled={locked}
            />
          </Card>
        </div>

        <aside className="host-v2-form-side">
          <Card size="small" title="공개 준비">
            <ul className="host-v2-checklist">
              {checks.map((check) => (
                <li
                  key={check.label}
                  className={check.done ? 'is-done' : undefined}
                >
                  {check.done ? (
                    <CircleCheck size={16} />
                  ) : (
                    <CircleDashed size={16} />
                  )}
                  {check.label}
                </li>
              ))}
            </ul>
            {!hasActiveRoom && (
              <p className="host-v2-hint">
                객실 메뉴에서 추가한 객실은 판매 중지 상태로 만들어져요. 숙소를
                등록할 때 함께 넣은 객실이 판매 중 객실이에요.
              </p>
            )}
          </Card>
          {locked && (
            <Card size="small" title="지금은 수정할 수 없어요">
              <p className="host-v2-hint">
                {stay.listingStatus === 'PENDING'
                  ? '심사 결과가 나올 때까지 편집이 잠겨요.'
                  : '판매 정지 중에는 편집이 잠겨요. 정지가 풀리면 숨김 상태로 돌아가요.'}
              </p>
            </Card>
          )}
        </aside>
      </div>
    </div>
  )
}

/** 지금 공개 상태와 그 상태에서 할 수 있는 전환 버튼 */
function ListingStatusCard({
  stay,
  ready,
}: {
  stay: HostAccommodationDetail
  ready: boolean
}) {
  const action = useListingAction(stay.id)
  const tag = LISTING_TAG[stay.listingStatus]

  let button = null
  switch (stay.listingStatus) {
    case 'DRAFT':
    case 'REJECTED':
      button = (
        <Button
          type="primary"
          icon={<Send size={16} />}
          disabled={!ready}
          loading={action.isPending}
          onClick={() => action.mutate('review-request')}
        >
          {stay.listingStatus === 'REJECTED'
            ? '재심사 요청하기'
            : '심사 요청하기'}
        </Button>
      )
      break
    case 'LISTED':
      button = (
        <Popconfirm
          title="숙소를 숨길까요?"
          description="숨기면 게스트 검색에 보이지 않아요. 언제든 다시 공개할 수 있어요."
          okText="숨기기"
          cancelText="취소"
          onConfirm={() => action.mutate('hide')}
        >
          <Button icon={<EyeOff size={16} />} loading={action.isPending}>
            숨기기
          </Button>
        </Popconfirm>
      )
      break
    case 'HIDDEN':
      button = (
        <Button
          type="primary"
          icon={<Eye size={16} />}
          loading={action.isPending}
          onClick={() => action.mutate('show')}
        >
          다시 공개
        </Button>
      )
      break
  }

  return (
    <Card size="small" className="host-v2-status-card">
      <div className="host-v2-status-row">
        <div>
          <div className="host-v2-status-title">
            <Tag color={tag.color} variant="filled">
              {tag.label}
            </Tag>
            <strong>{stay.name}</strong>
            <span className="host-v2-muted">{formatStayCode(stay.id)}</span>
          </div>
          <p className="host-v2-muted">
            {tag.summary}
            {(stay.listingStatus === 'DRAFT' ||
              stay.listingStatus === 'REJECTED') &&
              !ready &&
              ' · 판매 중 객실과 환불 규정이 있어야 심사를 요청할 수 있어요.'}
          </p>
        </div>
        {button}
      </div>
      {stay.statusReason && (
        <Alert
          type="error"
          showIcon
          title={`${stay.listingStatus === 'SUSPENDED' ? '정지' : '반려'} 사유`}
          description={stay.statusReason}
        />
      )}
      {action.isError && (
        <Alert
          type="error"
          showIcon
          title={getErrorMessage(action.error, hostErrorMessages)}
        />
      )}
      {action.isSuccess && (
        <Alert
          type="success"
          showIcon
          title={`${LISTING_TAG[action.data.listingStatus].label} 상태로 바뀌었어요.`}
        />
      )}
    </Card>
  )
}
