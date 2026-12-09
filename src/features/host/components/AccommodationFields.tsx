import { Alert, Checkbox, Col, Form, Input, Radio, Row, Select } from 'antd'
import { getErrorMessage } from '@/common/http'
import { useCategories, useRegions } from '@/features/accommodation/public'
import { ImageUploadField } from '@/features/host/components/ImageUploadField'
import { useAmenities } from '@/features/host/hooks/useHostQueries'
import type {
  AccommodationUpdateRequest,
  HostAccommodationDetail,
} from '@/features/host/types'
import { toServerTime, toTimeInput } from '@/features/host/utils/stay'

/** 화면 입력값. 시간은 입력창 형식("15:00")으로 들고 있다가 보낼 때 바꾼다 */
export interface AccommodationFormValues {
  name: string
  categoryId: number
  regionId: number
  address: string
  checkInTime: string
  checkOutTime: string
  description?: string
  imageUrls: string[]
  amenityIds: number[]
}

export const EMPTY_ACCOMMODATION: Partial<AccommodationFormValues> = {
  checkInTime: '15:00',
  checkOutTime: '11:00',
  imageUrls: [],
  amenityIds: [],
}

export function toFormValues(
  stay: HostAccommodationDetail,
): AccommodationFormValues {
  return {
    name: stay.name,
    categoryId: stay.categoryId,
    regionId: stay.regionId,
    address: stay.address,
    checkInTime: toTimeInput(stay.checkInTime),
    checkOutTime: toTimeInput(stay.checkOutTime),
    description: stay.description ?? undefined,
    imageUrls: stay.imageUrls,
    amenityIds: stay.amenities.map((amenity) => amenity.id),
  }
}

export function toRequest(
  values: AccommodationFormValues,
): AccommodationUpdateRequest {
  return {
    name: values.name.trim(),
    categoryId: values.categoryId,
    regionId: values.regionId,
    address: values.address.trim(),
    checkInTime: toServerTime(values.checkInTime),
    checkOutTime: toServerTime(values.checkOutTime),
    description: values.description?.trim() ?? '',
    imageUrls: values.imageUrls ?? [],
    amenityIds: values.amenityIds ?? [],
  }
}

/** 기본 정보(01)와 사진·소개(02) 입력 칸 */
export function AccommodationBasicFields() {
  const categories = useCategories()
  const regions = useRegions()
  const regionList = regions.data ?? []

  // 하위 지역은 "부모 지역 하위 지역"으로 보여 줘서 같은 이름을 구분한다
  const regionOptions = regionList.map((region) => {
    const parent = regionList.find((item) => item.id === region.parentId)
    return {
      value: region.id,
      label: parent ? `${parent.name} ${region.name}` : region.name,
    }
  })

  return (
    <>
      <Form.Item
        label="숙소명"
        name="name"
        rules={[
          {
            required: true,
            whitespace: true,
            message: '숙소명을 입력해 주세요.',
          },
          { max: 100, message: '100자 이내로 입력해 주세요.' },
        ]}
        extra="지점명까지 포함해 주세요."
      >
        <Input placeholder="예) 온유 스테이 서귀포" showCount maxLength={100} />
      </Form.Item>

      <Form.Item
        label="숙소 유형"
        name="categoryId"
        rules={[{ required: true, message: '숙소 유형을 골라 주세요.' }]}
      >
        <Radio.Group
          optionType="button"
          options={(categories.data ?? []).map((category) => ({
            value: category.id,
            label: category.name,
          }))}
          disabled={categories.isPending}
        />
      </Form.Item>

      <Row gutter={12}>
        <Col xs={24} md={10}>
          <Form.Item
            label="지역"
            name="regionId"
            rules={[{ required: true, message: '지역을 골라 주세요.' }]}
          >
            <Select
              showSearch={{ optionFilterProp: 'label' }}
              placeholder="지역 선택"
              loading={regions.isPending}
              options={regionOptions}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={14}>
          <Form.Item
            label="주소"
            name="address"
            rules={[
              {
                required: true,
                whitespace: true,
                message: '주소를 입력해 주세요.',
              },
              { max: 255, message: '255자 이내로 입력해 주세요.' },
            ]}
          >
            <Input placeholder="도로명 주소와 상세 주소" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={12}>
        <Col span={12}>
          <Form.Item
            label="체크인"
            name="checkInTime"
            rules={[
              { required: true, message: '체크인 시간을 입력해 주세요.' },
            ]}
          >
            <Input type="time" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="체크아웃"
            name="checkOutTime"
            rules={[
              { required: true, message: '체크아웃 시간을 입력해 주세요.' },
            ]}
          >
            <Input type="time" />
          </Form.Item>
        </Col>
      </Row>
    </>
  )
}

export function AccommodationPhotoFields() {
  return (
    <>
      <Form.Item
        label="숙소 사진"
        name="imageUrls"
        extra="첫 번째 사진이 대표 사진이에요. 최대 20장, 5MB 이하 이미지."
      >
        <ImageUploadField />
      </Form.Item>
      <Form.Item
        label="숙소 소개"
        name="description"
        rules={[{ max: 5000, message: '5000자 이내로 입력해 주세요.' }]}
      >
        <Input.TextArea
          rows={5}
          showCount
          maxLength={5000}
          placeholder="게스트에게 숙소의 분위기와 특징을 소개해 주세요."
        />
      </Form.Item>
    </>
  )
}

/** 편의시설 선택 칸. 고른 편의시설 id 목록을 amenityIds로 보낸다 */
export function AccommodationAmenityFields() {
  const amenities = useAmenities()

  return (
    <Form.Item
      label="편의시설"
      name="amenityIds"
      extra="숙소에서 이용할 수 있는 편의시설을 모두 골라 주세요."
    >
      {amenities.isError ? (
        <Alert
          type="error"
          title={`편의시설 목록을 불러오지 못했어요. ${getErrorMessage(amenities.error)}`}
        />
      ) : (
        <Checkbox.Group
          options={(amenities.data ?? []).map((amenity) => ({
            value: amenity.id,
            label: amenity.name,
          }))}
          disabled={amenities.isPending}
        />
      )}
    </Form.Item>
  )
}
