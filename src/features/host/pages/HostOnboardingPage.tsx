import type { ReactNode } from 'react'
import {
  Alert,
  Button,
  Card,
  Checkbox,
  ConfigProvider,
  Descriptions,
  Form,
  Input,
} from 'antd'
import { ArrowRight, CircleCheck, Clock3 } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage, isErrorCode } from '@/common/http'
import { formatDateTime } from '@/common/utils/format'
import { useLoginSession } from '@/features/auth/public'
import { hostErrorMessages } from '@/features/host/errorMessages'
import {
  useMyBusiness,
  useRegisterBusiness,
} from '@/features/host/hooks/useHostQueries'
import { HOST_THEME } from '@/features/host/theme'
import type { BusinessResponse } from '@/features/host/types'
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

/**
 * 사업자 신청으로 호스트 시작하기 (사이드바 없는 단독 화면).
 * 신청 → 관리자 심사(PENDING) → 승인되면 다시 로그인해서 HOST 권한을 받는다.
 * 반려되면 사유를 보여 주고 같은 화면에서 다시 신청한다.
 */
export function HostOnboardingPage() {
  const location = useLocation()
  const { member, restoring } = useLoginSession()
  const isNotHost = !!member && member.role !== 'HOST'
  const myBusiness = useMyBusiness(isNotHost)

  // 사업자 신청 API는 로그인이 필요하고, 이미 호스트면 신청할 필요가 없다
  if (restoring) return null
  if (!member)
    return <Navigate to="/login" replace state={{ from: location }} />
  if (member.role === 'HOST') return <Navigate to="/host/dashboard" replace />

  const business = myBusiness.data
  // 신청한 적이 없으면 서버가 BUSINESS_NOT_FOUND를 돌려준다 → 신청 폼을 보여 준다
  const hasNotApplied = isErrorCode(myBusiness.error, 'BUSINESS_NOT_FOUND')

  let content: ReactNode
  if (business?.approvalStatus === 'PENDING') {
    content = <ReviewPendingCard business={business} />
  } else if (business?.approvalStatus === 'APPROVED') {
    content = <ApprovedCard />
  } else if (business?.approvalStatus === 'REJECTED' || hasNotApplied) {
    content = <BusinessForm rejected={business ?? null} />
  } else if (myBusiness.isError) {
    content = (
      <Alert
        type="error"
        showIcon
        title={getErrorMessage(myBusiness.error, hostErrorMessages)}
      />
    )
  } else {
    content = <Card loading />
  }

  return (
    <ConfigProvider theme={HOST_THEME}>
      <main className="host-v2-onboarding">
        <Link to="/" className="host-v2-brand">
          <strong>PREEN</strong>
          <span>HOST CENTER</span>
        </Link>
        <h2 className="host-v2-title">사업자 정보로 호스트를 시작하세요</h2>
        <p className="host-v2-description">
          사업자등록증에 적힌 번호와 상호로 신청하면, 관리자가 확인한 뒤
          호스트가 돼요.
        </p>

        <div className="host-v2-onboarding-grid">
          {content}

          <aside className="host-v2-form-side">
            <Card size="small">
              <p className="host-v2-icon-title">
                <CircleCheck size={16} /> 지금 필요해요
              </p>
              <strong>사업자등록번호 · 상호</strong>
              <p className="host-v2-hint">
                관리자가 사업자 정보를 확인하고, 결과를 메일로 알려 드려요.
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

/**
 * 사업자 신청 폼. 반려된 신청이 있으면 사유를 보여 주고 이전 값을 채워 다시 신청하게 한다.
 * 신청에 성공하면 내 신청 상태 캐시가 PENDING으로 바뀌어 심사 중 화면으로 넘어간다.
 */
function BusinessForm({ rejected }: { rejected: BusinessResponse | null }) {
  const [form] = Form.useForm<FormValues>()
  const register = useRegisterBusiness()

  const submit = (values: FormValues) => {
    register.mutate({
      businessRegistrationNo: values.businessRegistrationNo,
      businessName: values.businessName.trim(),
    })
  }

  return (
    <Card>
      {rejected && (
        <Alert
          type="warning"
          showIcon
          className="host-v2-gap-bottom"
          title="사업자 신청이 반려되었어요"
          description={
            <>
              <p>반려 사유: {rejected.rejectReason ?? '-'}</p>
              <p>내용을 고친 뒤 다시 신청해 주세요.</p>
            </>
          }
        />
      )}
      <Form<FormValues>
        form={form}
        layout="vertical"
        onFinish={submit}
        requiredMark
        initialValues={
          rejected
            ? {
                businessRegistrationNo: formatBusinessNo(
                  rejected.businessRegistrationNo,
                ),
                businessName: rejected.businessName,
              }
            : undefined
        }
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
          {rejected ? '다시 신청하기' : '사업자 등록 신청하기'}
        </Button>
        <p className="host-v2-hint host-v2-gap-top">
          관리자가 확인한 뒤 결과를 메일로 알려 드려요. 숙소는 승인 후 내 숙소 ›
          새 숙소 등록에서 따로 등록해요.
        </p>
      </Form>
    </Card>
  )
}

/** 관리자 심사를 기다리는 중 */
function ReviewPendingCard({ business }: { business: BusinessResponse }) {
  return (
    <Card>
      <p className="host-v2-icon-title">
        <Clock3 size={16} /> 사업자 신청을 심사하고 있어요
      </p>
      <Descriptions bordered column={1} size="small">
        <Descriptions.Item label="상호">
          {business.businessName}
        </Descriptions.Item>
        <Descriptions.Item label="사업자등록번호">
          {formatBusinessNo(business.businessRegistrationNo)}
        </Descriptions.Item>
        <Descriptions.Item label="신청일">
          {formatDateTime(business.createdAt)}
        </Descriptions.Item>
      </Descriptions>
      <p className="host-v2-hint host-v2-gap-top">
        관리자가 확인한 뒤 결과를 메일로 알려 드려요. 승인 메일을 받으면
        로그아웃한 뒤 다시 로그인해 주세요.
      </p>
    </Card>
  )
}

/**
 * 승인됐지만 지금 토큰은 승인 전 역할(GUEST)이다.
 * 다시 로그인하면 HOST 역할이 담긴 토큰을 받아 호스트 센터에 들어갈 수 있다.
 */
function ApprovedCard() {
  const navigate = useNavigate()

  return (
    <Card>
      <p className="host-v2-icon-title">
        <CircleCheck size={16} /> 사업자 등록이 승인되었어요
      </p>
      <p className="host-v2-hint host-v2-gap-bottom">
        호스트 권한을 적용하려면 로그아웃한 뒤 다시 로그인해 주세요.
      </p>
      <Button
        type="primary"
        block
        size="large"
        onClick={() => navigate('/logout')}
      >
        로그아웃하기
      </Button>
    </Card>
  )
}
