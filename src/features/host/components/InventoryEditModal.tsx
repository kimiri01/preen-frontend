import { Alert, Col, Form, Input, InputNumber, Modal, Row, Select } from 'antd'
import { getErrorMessage } from '@/common/http'
import { todayKst } from '@/common/utils/date'
import { hostErrorMessages } from '@/features/host/errorMessages'
import { useUpdateInventories } from '@/features/host/hooks/useHostQueries'
import type { RoomResponse } from '@/features/host/types'
import { wonFormatter, wonParser } from '@/features/host/utils/stay'

export interface InventoryRange {
  roomId: number
  startDate: string
  endDate: string
}

interface FormValues extends InventoryRange {
  totalCount?: number
  price?: number
  /** keep: 그대로, open: 판매, close: 마감 */
  sale: 'keep' | 'open' | 'close'
}

/** 선택한 기간 전체에 같은 수량·요금·판매 여부를 넣는다. 비운 항목은 그대로 둔다 */
export function InventoryEditModal({
  open,
  rooms,
  range,
  onClose,
}: {
  open: boolean
  rooms: RoomResponse[]
  range: InventoryRange | null
  onClose: () => void
}) {
  const [form] = Form.useForm<FormValues>()
  const update = useUpdateInventories()
  const today = todayKst()

  const submit = async () => {
    const values = await form.validateFields().catch(() => null)
    if (!values) return
    update.mutate(
      {
        roomId: values.roomId,
        body: {
          startDate: values.startDate,
          endDate: values.endDate,
          totalCount: values.totalCount ?? undefined,
          price: values.price ?? undefined,
          closed: values.sale === 'keep' ? undefined : values.sale === 'close',
        },
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Modal
      open={open}
      title="선택 기간 일괄 수정"
      okText="적용"
      cancelText="취소"
      onOk={() => void submit()}
      onCancel={onClose}
      confirmLoading={update.isPending}
      destroyOnHidden
      afterOpenChange={(visible) => {
        if (visible) update.reset()
      }}
    >
      <Form<FormValues>
        form={form}
        layout="vertical"
        preserve={false}
        initialValues={{
          roomId: range?.roomId ?? rooms[0]?.id,
          startDate: range?.startDate ?? today,
          endDate: range?.endDate ?? today,
          sale: 'keep',
        }}
      >
        <Form.Item
          label="객실"
          name="roomId"
          rules={[{ required: true, message: '객실을 골라 주세요.' }]}
        >
          <Select
            options={rooms.map((room) => ({
              value: room.id,
              label: room.name,
            }))}
          />
        </Form.Item>
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              label="시작일"
              name="startDate"
              rules={[
                { required: true, message: '시작일을 입력해 주세요.' },
                {
                  validator: (_, value: string) =>
                    !value || value >= today
                      ? Promise.resolve()
                      : Promise.reject(new Error('오늘부터 수정할 수 있어요.')),
                },
              ]}
            >
              <Input type="date" min={today} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="종료일"
              name="endDate"
              dependencies={['startDate']}
              rules={[
                { required: true, message: '종료일을 입력해 주세요.' },
                ({ getFieldValue }) => ({
                  validator: (_, value: string) =>
                    !value || value >= getFieldValue('startDate')
                      ? Promise.resolve()
                      : Promise.reject(new Error('시작일 이후로 골라 주세요.')),
                }),
              ]}
            >
              <Input type="date" min={today} />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              label="판매 수량"
              name="totalCount"
              extra="비우면 그대로"
            >
              <InputNumber
                min={0}
                max={9999}
                precision={0}
                suffix="실"
                className="host-v2-full"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="1박 요금" name="price" extra="비우면 그대로">
              <InputNumber<number>
                min={1}
                precision={0}
                suffix="원"
                formatter={wonFormatter}
                parser={wonParser}
                className="host-v2-full"
              />
            </Form.Item>
          </Col>
        </Row>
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
                        '수량·요금·판매 여부 중 하나 이상 바꿔 주세요.',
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
      </Form>
      <p className="host-v2-hint">
        재고가 없던 날짜는 수량은 마지막 수량, 요금은 객실 기본가로 만든 뒤
        입력한 값을 적용해요.
      </p>
      {update.isError && (
        <Alert
          type="error"
          showIcon
          title={getErrorMessage(update.error, hostErrorMessages)}
        />
      )}
    </Modal>
  )
}
