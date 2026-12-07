import { Alert, Form, Modal } from 'antd'
import { getErrorMessage } from '@/common/http'
import { EMPTY_ROOM, RoomFields } from '@/features/host/components/RoomFields'
import { hostErrorMessages } from '@/features/host/errorMessages'
import { useSaveRoom } from '@/features/host/hooks/useHostQueries'
import type { RoomRequest, RoomResponse } from '@/features/host/types'

/** 객실 추가(room 없음)·수정(room 있음) 모달 */
export function RoomFormModal({
  open,
  accommodationId,
  room,
  onClose,
}: {
  open: boolean
  accommodationId: number
  room: RoomResponse | null
  onClose: () => void
}) {
  const [form] = Form.useForm<RoomRequest>()
  const save = useSaveRoom(accommodationId)

  const submit = async () => {
    // 입력 오류는 각 칸 아래에 표시되므로 여기서는 멈추기만 한다
    const body = await form.validateFields().catch(() => null)
    if (!body) return
    save.mutate(
      { roomId: room?.id, body },
      {
        onSuccess: () => {
          form.resetFields()
          onClose()
        },
      },
    )
  }

  return (
    <Modal
      open={open}
      title={room ? '객실 수정' : '객실 추가'}
      okText={room ? '저장' : '추가'}
      cancelText="취소"
      onOk={() => void submit()}
      onCancel={onClose}
      confirmLoading={save.isPending}
      destroyOnHidden
      afterOpenChange={(visible) => {
        if (visible) save.reset()
      }}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={room ?? EMPTY_ROOM}
        preserve={false}
      >
        <RoomFields />
      </Form>
      {!room && (
        <Alert
          type="info"
          showIcon
          title="여기서 추가한 객실은 판매 중지 상태로 만들어져요."
        />
      )}
      {save.isError && (
        <Alert
          type="error"
          showIcon
          className="host-v2-gap-top"
          title={getErrorMessage(save.error, hostErrorMessages)}
        />
      )}
    </Modal>
  )
}
