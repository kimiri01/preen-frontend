import { Alert, Button, Form, Input, InputNumber, Space } from 'antd'
import { Plus, Trash2 } from 'lucide-react'
import { getErrorMessage } from '@/common/http'
import { hostErrorMessages } from '@/features/host/errorMessages'
import { useUpdateRefundPolicy } from '@/features/host/hooks/useHostQueries'
import type { RefundPolicyResponse } from '@/features/host/types'

interface FormValues {
  policyText?: string
  /** 화면에서는 %로 받는다 (API는 0~1) */
  rules: { daysBefore: number; percent: number }[]
}

const DEFAULT_RULES: FormValues['rules'] = [
  { daysBefore: 7, percent: 100 },
  { daysBefore: 3, percent: 50 },
  { daysBefore: 0, percent: 0 },
]

/** 환불 규정 수정. 저장할 때마다 새 버전이 만들어지고 기존 예약은 옛 버전을 따른다 */
export function RefundPolicyForm({
  accommodationId,
  policy,
  disabled,
}: {
  accommodationId: number
  policy: RefundPolicyResponse | null
  disabled?: boolean
}) {
  const [form] = Form.useForm<FormValues>()
  const save = useUpdateRefundPolicy(accommodationId)

  const initialValues: FormValues = {
    policyText: policy?.policyText ?? undefined,
    rules: policy
      ? policy.rules.map((rule) => ({
          daysBefore: rule.daysBefore,
          percent: Math.round(rule.refundRate * 100),
        }))
      : DEFAULT_RULES,
  }

  const submit = (values: FormValues) => {
    save.mutate({
      policyText: values.policyText?.trim() || undefined,
      rules: values.rules.map((rule) => ({
        daysBefore: rule.daysBefore,
        refundRate: Math.round(rule.percent) / 100,
      })),
    })
  }

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={initialValues}
      onFinish={submit}
      disabled={disabled}
    >
      <Form.List
        name="rules"
        rules={[
          {
            validator: async (_, rules: FormValues['rules'] | undefined) => {
              if (!rules || rules.length === 0)
                throw new Error('환불 규칙을 1개 이상 넣어 주세요.')
              const days = rules.map((rule) => rule?.daysBefore)
              if (new Set(days).size !== days.length)
                throw new Error('같은 일수의 규칙이 중복되었어요.')
            },
          },
        ]}
      >
        {(fields, { add, remove }, { errors }) => (
          <>
            {fields.map((field) => (
              <Space
                key={field.key}
                align="baseline"
                wrap
                className="host-v2-refund-row"
              >
                <span>체크인</span>
                <Form.Item
                  name={[field.name, 'daysBefore']}
                  rules={[{ required: true, message: '일수를 입력해 주세요.' }]}
                >
                  <InputNumber
                    min={0}
                    precision={0}
                    className="host-v2-refund-input"
                  />
                </Form.Item>
                <span>일 전까지</span>
                <Form.Item
                  name={[field.name, 'percent']}
                  rules={[{ required: true, message: '비율을 입력해 주세요.' }]}
                >
                  <InputNumber
                    min={0}
                    max={100}
                    precision={0}
                    className="host-v2-refund-input"
                  />
                </Form.Item>
                <span>% 환불</span>
                <Button
                  type="text"
                  aria-label="규칙 삭제"
                  icon={<Trash2 size={16} />}
                  onClick={() => remove(field.name)}
                />
              </Space>
            ))}
            {fields.length < 20 && (
              <Button
                type="dashed"
                icon={<Plus size={16} />}
                onClick={() => add({ daysBefore: 0, percent: 0 })}
              >
                규칙 추가
              </Button>
            )}
            <Form.ErrorList errors={errors} />
          </>
        )}
      </Form.List>

      <Form.Item
        label="안내 문구 (선택)"
        name="policyText"
        className="host-v2-gap-top"
        rules={[{ max: 5000, message: '5000자 이내로 입력해 주세요.' }]}
      >
        <Input.TextArea rows={3} placeholder="게스트에게 보여 줄 환불 안내" />
      </Form.Item>

      {save.isError && (
        <Alert
          type="error"
          showIcon
          title={getErrorMessage(save.error, hostErrorMessages)}
        />
      )}
      {save.isSuccess && (
        <Alert
          type="success"
          showIcon
          title={`환불 규정을 저장했어요 (${save.data.version}). 기존 예약은 예약할 때의 규정을 따라요.`}
        />
      )}

      <div className="host-v2-form-actions">
        <Button type="primary" htmlType="submit" loading={save.isPending}>
          환불 규정 저장
        </Button>
      </div>
    </Form>
  )
}
