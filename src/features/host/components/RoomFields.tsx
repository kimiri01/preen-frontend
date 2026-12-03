import { Col, Form, Input, InputNumber, Row } from 'antd'
import { ImageUploadField } from '@/features/host/components/ImageUploadField'
import type { RoomRequest } from '@/features/host/types'
import { wonFormatter, wonParser } from '@/features/host/utils/stay'

type Prefix = (string | number)[]

export const EMPTY_ROOM: RoomRequest = {
  name: '',
  capacity: 2,
  maxCapacity: 2,
  extraPersonFee: 0,
  nightlyPrice: 100000,
  imageUrls: [],
}

/**
 * 객실 입력 칸 묶음. 숙소 등록(Form.List 안)과 객실 모달에서 같이 쓴다.
 * prefix: Form.List 안이면 [field.name], 모달이면 []
 */
export function RoomFields({
  prefix = [],
  listName,
}: {
  prefix?: Prefix
  listName?: string
}) {
  const name = (field: keyof RoomRequest) => [...prefix, field]
  // getFieldValue 와 dependencieds는 폼 전체 기준 경로가 List이름까지 붙여야 한다.
  const fullName = (field: keyof RoomRequest) =>
    listName ? [listName, ...name(field)] : name(field)

  return (
    <>
      <Form.Item
        label="객실명"
        name={name('name')}
        rules={[
          {
            required: true,
            whitespace: true,
            message: '객실명을 입력해 주세요.',
          },
          { max: 100, message: '100자 이내로 입력해 주세요.' },
        ]}
      >
        <Input placeholder="예) 오션뷰 독채" />
      </Form.Item>

      <Row gutter={12}>
        <Col span={12}>
          <Form.Item
            label="기준 인원"
            name={name('capacity')}
            rules={[{ required: true, message: '기준 인원을 입력해 주세요.' }]}
          >
            <InputNumber
              min={1}
              precision={0}
              suffix="명"
              className="host-v2-full"
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="최대 인원"
            name={name('maxCapacity')}
            dependencies={[fullName('capacity')]}
            rules={[
              { required: true, message: '최대 인원을 입력해 주세요.' },
              ({ getFieldValue }) => ({
                validator: (_, value: number | null | undefined) =>
                  value == null || value >= getFieldValue(fullName('capacity'))
                    ? Promise.resolve()
                    : Promise.reject(new Error('기준 인원 이상이어야 해요.')),
              }),
            ]}
          >
            <InputNumber
              min={1}
              precision={0}
              suffix="명"
              className="host-v2-full"
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={12}>
        <Col span={12}>
          <Form.Item
            label="기본 요금 (1박)"
            name={name('nightlyPrice')}
            rules={[{ required: true, message: '기본 요금을 입력해 주세요.' }]}
          >
            <InputNumber
              min={1}
              precision={0}
              suffix="원"
              formatter={wonFormatter}
              parser={wonParser}
              className="host-v2-full"
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="인원 추가 요금 (1인·1박)"
            name={name('extraPersonFee')}
            rules={[{ required: true, message: '추가 요금을 입력해 주세요.' }]}
          >
            <InputNumber
              min={0}
              precision={0}
              suffix="원"
              formatter={wonFormatter}
              parser={wonParser}
              className="host-v2-full"
            />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item label="객실 사진" name={name('imageUrls')}>
        <ImageUploadField />
      </Form.Item>
    </>
  )
}
