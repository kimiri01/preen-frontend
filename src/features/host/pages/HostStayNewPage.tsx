import { Alert, Button, Card, Form, Progress } from 'antd'
import {
  ArrowRight,
  CircleCheck,
  CircleDashed,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { getErrorMessage } from '@/common/http'
import {
  AccommodationAmenityFields,
  AccommodationBasicFields,
  AccommodationPhotoFields,
  EMPTY_ACCOMMODATION,
  toRequest,
} from '@/features/host/components/AccommodationFields'
import type { AccommodationFormValues } from '@/features/host/components/AccommodationFields'
import {
  HostPageHeader,
  HostSectionTitle,
} from '@/features/host/components/HostPageHeader'
import { EMPTY_ROOM, RoomFields } from '@/features/host/components/RoomFields'
import { hostErrorMessages } from '@/features/host/errorMessages'
import { useCreateAccommodation } from '@/features/host/hooks/useHostQueries'
import type { RoomRequest } from '@/features/host/types'

type NewStayValues = AccommodationFormValues & { rooms: RoomRequest[] }

export function HostStayNewPage() {
  const navigate = useNavigate()
  const [form] = Form.useForm<NewStayValues>()
  const create = useCreateAccommodation()
  const values = Form.useWatch([], form) as Partial<NewStayValues> | undefined

  // 오른쪽 체크리스트: 필수 입력이 채워졌는지만 본다 (서버 검증은 저장할 때)
  const checks = [
    {
      label: '숙소 기본 정보',
      done: Boolean(
        values?.name?.trim() &&
        values.categoryId &&
        values.regionId &&
        values.address?.trim() &&
        values.checkInTime &&
        values.checkOutTime,
      ),
    },
    { label: '숙소 사진 1장 이상', done: (values?.imageUrls?.length ?? 0) > 0 },
    { label: '숙소 소개', done: Boolean(values?.description?.trim()) },
    {
      label: `객실 1개 이상 (${values?.rooms?.length ?? 0}개)`,
      done: Boolean(values?.rooms?.some((room) => room?.name?.trim())),
    },
  ]
  const percent = Math.round(
    (checks.filter((check) => check.done).length / checks.length) * 100,
  )

  const submit = (formValues: NewStayValues) => {
    const base = toRequest(formValues)
    create.mutate(
      {
        ...base,
        name: base.name ?? '',
        address: base.address ?? '',
        regionId: formValues.regionId,
        categoryId: formValues.categoryId,
        checkInTime: base.checkInTime ?? '',
        checkOutTime: base.checkOutTime ?? '',
        rooms: formValues.rooms.map((room) => ({
          ...room,
          name: room.name.trim(),
          imageUrls: room.imageUrls ?? [],
        })),
      },
      // 등록하면 작성 중(DRAFT) 숙소가 된다. 환불 규정과 심사 요청은 정보 수정 화면에서 이어서 한다
      { onSuccess: (stay) => navigate(`/host/stays/${stay.id}/edit`) },
    )
  }

  return (
    <div className="host-v2-page">
      <HostPageHeader
        crumbs={[
          { label: '내 숙소', to: '/host/stays' },
          { label: '숙소 등록' },
        ]}
        title="새 숙소 등록"
        description="입점 심사에 필요한 정보를 입력해 주세요. 등록하면 작성 중 상태로 저장되고, 환불 규정을 정한 뒤 심사를 요청할 수 있어요."
      />

      <Form<NewStayValues>
        form={form}
        layout="vertical"
        initialValues={{ ...EMPTY_ACCOMMODATION, rooms: [EMPTY_ROOM] }}
        onFinish={submit}
        scrollToFirstError
        className="host-v2-form-grid"
      >
        <div className="host-v2-form-main">
          <Card title={<HostSectionTitle no="01" title="숙소 기본 정보" />}>
            <p className="host-v2-hint">
              게스트 검색과 숙소 상세 페이지에 그대로 보여지는 정보예요.
            </p>
            <AccommodationBasicFields />
          </Card>

          <Card title={<HostSectionTitle no="02" title="사진·소개·편의시설" />}>
            <AccommodationPhotoFields />
            <AccommodationAmenityFields />
          </Card>

          <Card title={<HostSectionTitle no="03" title="객실" />}>
            <p className="host-v2-hint">
              객실을 1개 이상 등록해야 해요. 여기서 함께 등록한 객실은 바로 판매
              중 상태가 돼요.
            </p>
            <Form.List
              name="rooms"
              rules={[
                {
                  validator: async (_, rooms: RoomRequest[] | undefined) => {
                    if (!rooms || rooms.length === 0)
                      throw new Error('객실을 1개 이상 추가해 주세요.')
                  },
                },
              ]}
            >
              {(fields, { add, remove }, { errors }) => (
                <>
                  {fields.map((field, index) => (
                    <Card
                      key={field.key}
                      type="inner"
                      size="small"
                      className="host-v2-room-card"
                      title={`객실 ${index + 1}`}
                      extra={
                        fields.length > 1 && (
                          <Button
                            type="text"
                            icon={<Trash2 size={16} />}
                            onClick={() => remove(field.name)}
                          >
                            삭제
                          </Button>
                        )
                      }
                    >
                      <RoomFields prefix={[field.name]} listName="rooms" />
                    </Card>
                  ))}
                  <Button
                    type="dashed"
                    block
                    icon={<Plus size={16} />}
                    onClick={() => add(EMPTY_ROOM)}
                  >
                    객실 추가
                  </Button>
                  <Form.ErrorList errors={errors} />
                </>
              )}
            </Form.List>
          </Card>

          {create.isError && (
            <Alert
              type="error"
              showIcon
              title={getErrorMessage(create.error, hostErrorMessages)}
            />
          )}

          <div className="host-v2-form-actions">
            <Button onClick={() => navigate('/host/stays')}>취소</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={create.isPending}
              icon={<ArrowRight size={16} />}
              iconPlacement="end"
            >
              숙소 등록하기
            </Button>
          </div>
        </div>

        <aside className="host-v2-form-side">
          <Card size="small" title="작성 진행률">
            <Progress percent={percent} />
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
          </Card>
          <Card
            size="small"
            title={
              <span className="host-v2-icon-title">
                <ShieldCheck size={16} /> 심사는 이렇게 진행돼요
              </span>
            }
          >
            <ol className="host-v2-steps">
              <li>숙소를 등록하면 작성 중 상태로 저장돼요.</li>
              <li>정보 수정 화면에서 환불 규정을 정해요.</li>
              <li>
                판매 중 객실과 환불 규정이 있으면 심사를 요청할 수 있어요.
              </li>
              <li>
                승인되면 게스트 검색에 공개되고, 반려되면 고친 뒤 다시 요청해요.
              </li>
            </ol>
          </Card>
        </aside>
      </Form>
    </div>
  )
}
