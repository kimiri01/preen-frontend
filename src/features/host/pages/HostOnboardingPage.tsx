import {
  Alert,
  Button,
  Card,
  Checkbox,
  ConfigProvider,
  Form,
  Input,
} from 'antd'
import { ArrowRight, CircleCheck, Clock3 } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { authSession } from '@/common/auth/accessToken'
import { getErrorMessage } from '@/common/http'
import { useLoginSession } from '@/features/auth/public'
import { hostErrorMessages } from '@/features/host/errorMessages'
import { useRegisterBusiness } from '@/features/host/hooks/useHostQueries'
import { HOST_THEME } from '@/features/host/theme'
import {
  formatBusinessNo,
  isValidBusinessNo,
} from '@/features/host/utils/businessNo'
import '@/features/host/host.css'

interface FormValues {
  businessRegistrationNo: string
  businessName: string
  agreed: boolean
}

/** 사업자 등록으로 호스트 시작하기 (사이드바 없는 단독 화면) */
export function HostOnboardingPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { member, restoring } = useLoginSession()
  const [form] = Form.useForm<FormValues>()
  const register = useRegisterBusiness()

  const submit = (values: FormValues) => {
    register.mutate(
      {
        businessRegistrationNo: values.businessRegistrationNo,
        businessName: values.businessName.trim(),
      },
      {
        onSuccess: ({ accessToken }) => {
          // 응답의 HOST 토큰으로 바꿔야 /api/host/** 를 호출할 수 있다 (토큰은 메모리에만 보관)
          authSession.setToken(accessToken)
          navigate('/host/dashboard', { replace: true })
        },
      },
    )
  }

  // 사업자 등록 API는 로그인이 필요하고, 이미 호스트면 등록할 필요가 없다
  if (restoring) return null
  if (!member)
    return <Navigate to="/login" replace state={{ from: location }} />
  if (member.role === 'HOST') return <Navigate to="/host/dashboard" replace />

  return (
    <ConfigProvider theme={HOST_THEME}>
      <main className="host-v2-onboarding">
        <Link to="/" className="host-v2-brand">
          <strong>PREEN</strong>
          <span>HOST CENTER</span>
        </Link>
        <h2 className="host-v2-title">사업자 정보로 호스트를 시작하세요</h2>
        <p className="host-v2-description">
          사업자등록증에 적힌 번호와 상호를 입력하면 바로 호스트가 돼요.
        </p>

        <div className="host-v2-onboarding-grid">
          <Card>
            <Form<FormValues>
              form={form}
              layout="vertical"
              onFinish={submit}
              requiredMark
            >
              <Form.Item
                label="사업자등록번호"
                name="businessRegistrationNo"
                normalize={formatBusinessNo}
                extra="숫자 10자리만 입력하면 하이픈은 자동으로 붙어요."
                rules={[
                  {
                    required: true,
                    message: '사업자등록번호를 입력해 주세요.',
                  },
                  {
                    validator: (_, value: string | undefined) =>
                      !value || isValidBusinessNo(value)
                        ? Promise.resolve()
                        : Promise.reject(
                            new Error('사업자등록번호를 다시 확인해 주세요.'),
                          ),
                  },
                ]}
              >
                <Input placeholder="123-45-67890" inputMode="numeric" />
              </Form.Item>
              <Form.Item
                label="상호"
                name="businessName"
                extra="사업자등록증에 적힌 그대로 입력해 주세요."
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: '상호를 입력해 주세요.',
                  },
                  { max: 100, message: '100자 이내로 입력해 주세요.' },
                ]}
              >
                <Input placeholder="예) 온유스테이" />
              </Form.Item>
              <Form.Item
                name="agreed"
                valuePropName="checked"
                rules={[
                  {
                    validator: (_, checked: boolean) =>
                      checked
                        ? Promise.resolve()
                        : Promise.reject(new Error('동의가 필요해요.')),
                  },
                ]}
              >
                <Checkbox>
                  본인 명의의 사업자이며, 사업자 정보 저장에 동의해요. (필수)
                </Checkbox>
              </Form.Item>

              {register.isError && (
                <Alert
                  type="error"
                  showIcon
                  className="host-v2-gap-bottom"
                  title={getErrorMessage(register.error, hostErrorMessages)}
                />
              )}

              <Button
                type="primary"
                htmlType="submit"
                block
                size="large"
                loading={register.isPending}
                icon={<ArrowRight size={16} />}
                iconPlacement="end"
              >
                호스트 등록 완료하기
              </Button>
              <p className="host-v2-hint host-v2-gap-top">
                등록이 끝나면 호스트 센터로 이동해요. 숙소는 내 숙소 › 새 숙소
                등록에서 따로 등록해요.
              </p>
            </Form>
          </Card>

          <aside className="host-v2-form-side">
            <Card size="small">
              <p className="host-v2-icon-title">
                <CircleCheck size={16} /> 지금 필요해요
              </p>
              <strong>사업자등록번호 · 상호</strong>
              <p className="host-v2-hint">
                번호는 형식과 검증 번호를 확인한 뒤 저장해요.
              </p>
            </Card>
            <Card size="small">
              <p className="host-v2-icon-title">
                <Clock3 size={16} /> 숙소 등록 페이지에서 받아요
              </p>
              <strong>숙소 정보 · 객실 · 환불 규정</strong>
              <p className="host-v2-hint">
                숙소마다 따로 등록하고, 준비가 끝나면 심사를 요청해요.
              </p>
            </Card>
          </aside>
        </div>
      </main>
    </ConfigProvider>
  )
}
