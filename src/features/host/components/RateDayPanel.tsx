import { Alert, Button, Form, InputNumber, Select, Tag } from 'antd'
import { getErrorMessage } from '@/common/http'
import { nightsBetween, weekdayOf } from '@/common/utils/date'
import type { InventoryRange } from '@/features/host/components/InventoryEditModal'
import { hostErrorMessages } from '@/features/host/errorMessages'
import { useUpdateInventories } from '@/features/host/hooks/useHostQueries'
import type { InventoryResponse, RoomResponse } from '@/features/host/types'
import { wonFormatter, wonParser } from '@/features/host/utils/stay'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

const dayLabel = (iso: string) =>
  `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8, 10))}일 (${WEEKDAYS[weekdayOf(iso)]})`

interface FormValues {
  price?: number | null
  totalCount?: number | null
  /** keep: 그대로, open: 판매, close: 마감 */
  sale: 'keep' | 'open' | 'close'
}

/**
 * 달력에서 고른 날짜(또는 연속된 기간)의 요금·재고 편집 패널.
 * 하루를 고르면 지금 값을 채워 두고, 기간을 고르면 비운 항목은 그대로 둔다.
 */
export function RateDayPanel({
  room,
  range,
  inventories,
}: {
  room: RoomResponse
  range: InventoryRange
  /** 선택 기간 안에 있는 재고 */
  inventories: InventoryResponse[]
}) {
  const [form] = Form.useForm<FormValues>()
  const update = useUpdateInventories()

  const single = range.startDate === range.endDate
  const days = nightsBetween(range.startDate, range.endDate) + 1
  const current = single ? inventories[0] : undefined
  // 예약·결제 대기로 잡힌 객실보다 총 객실 수를 줄일 수 없다
  const reserved = Math.max(
    0,
    ...inventories.map((item) => item.bookedCount + item.heldCount),
  )

  const totalCount = Form.useWatch('totalCount', form)
  const remaining = Math.max(
    0,
    (totalCount ?? current?.totalCount ?? 0) - reserved,
  )

  const status =
    room.status === 'INACTIVE'
      ? { color: 'default', label: '판매 중지 객실' }
      : !current
        ? undefined
        : current.closed || current.remaining <= 0
          ? { color: 'error', label: '마감' }
          : { color: 'success', label: '판매 중' }

  const submit = (values: FormValues) => {
    update.mutate({
      roomId: range.roomId,
      body: {
        startDate: range.startDate,
        endDate: range.endDate,
        price: values.price ?? undefined,
        totalCount: values.totalCount ?? undefined,
        closed: values.sale === 'keep' ? undefined : values.sale === 'close',
      },
    })
  }

  return (
    <aside className="host-v2-rate-panel">
      <div>
        <h3 className="host-v2-rate-panel-title">
          {single
            ? dayLabel(range.startDate)
            : `${dayLabel(range.startDate)} – ${dayLabel(range.endDate)}`}
        </h3>
        <div className="host-v2-rate-panel-meta">
          {room.name}
          {!single && ` · ${days}일 일괄 적용`}
          {status && (
            <Tag color={status.color} variant="filled">
              {status.label}
            </Tag>
          )}
        </div>
      </div>

      <Form<FormValues>
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={submit}
        onValuesChange={() => update.reset()}
        initialValues={{
          price: current?.price,
          totalCount: current?.totalCount,
          sale: 'keep',
        }}
      >
        <Form.Item
          label="1박 판매 요금"
          name="price"
          extra={single ? undefined : '비우면 날짜별 요금을 그대로 둬요.'}
        >
          <InputNumber<number>
            min={1}
            precision={0}
            suffix="원"
            placeholder={single ? undefined : '그대로'}
            formatter={wonFormatter}
            parser={wonParser}
            className="host-v2-full"
          />
        </Form.Item>
        <Form.Item
          label="총 객실 수"
          name="totalCount"
          extra={single ? undefined : '비우면 날짜별 수량을 그대로 둬요.'}
          rules={[
            {
              type: 'number',
              min: reserved,
              message: `예약된 ${reserved}실보다 적게 설정할 수 없어요.`,
            },
          ]}
        >
          <InputNumber
            min={0}
            max={9999}
            precision={0}
            suffix="실"
            placeholder={single ? undefined : '그대로'}
            className="host-v2-full"
          />
        </Form.Item>

        <dl className="host-v2-rate-panel-facts">
          <div>
            <dt>예약 완료 객실</dt>
            <dd>
              {single ? '' : '최대 '}
              {reserved}실 · 변경 불가
            </dd>
          </div>
          {single && (
            <div>
              <dt>남은 판매 가능 수량</dt>
              <dd>{remaining}실</dd>
            </div>
          )}
        </dl>

        <Form.Item
          label="판매 여부"
          name="sale"
          dependencies={['totalCount', 'price']}
          rules={[
            ({ getFieldValue }) => ({
              validator: (_, sale: FormValues['sale']) =>
                sale !== 'keep' ||
                getFieldValue('totalCount') != null ||
                getFieldValue('price') != null
                  ? Promise.resolve()
                  : Promise.reject(
                      new Error(
                        '요금·객실 수·판매 여부 중 하나 이상 바꿔 주세요.',
                      ),
                    ),
            }),
          ]}
        >
          <Select
            options={[
              { value: 'keep', label: '그대로' },
              { value: 'open', label: '판매' },
              { value: 'close', label: '마감' },
            ]}
          />
        </Form.Item>

        <Button
          color="default"
          variant="solid"
          htmlType="submit"
          loading={update.isPending}
          block
        >
          {single ? '선택 날짜 저장' : `${days}일 일괄 저장`}
        </Button>
      </Form>

      {!current && single && (
        <p className="host-v2-hint">
          재고가 없던 날짜는 수량은 마지막 수량, 요금은 객실 기본가로 만든 뒤
          입력한 값을 적용해요.
        </p>
      )}
      {update.isSuccess && (
        <Alert type="success" showIcon title="저장했어요." />
      )}
      {update.isError && (
        <Alert
          type="error"
          showIcon
          title={getErrorMessage(update.error, hostErrorMessages)}
        />
      )}
    </aside>
  )
}
