import { useState } from 'react'
import { Alert, Upload } from 'antd'
import type { UploadFile, UploadProps } from 'antd'
import { ImagePlus } from 'lucide-react'
import { getErrorMessage } from '@/common/http'
import { hostErrorMessages } from '@/features/host/errorMessages'
import { useUploadImage } from '@/features/host/hooks/useHostQueries'

const MAX_IMAGES = 20

/**
 * 사진 URL 배열을 값으로 갖는 Form 컨트롤.
 * 고른 파일은 바로 /api/images로 올리고 돌려받은 URL만 값에 넣는다. 첫 번째 사진이 대표 사진.
 */
export function ImageUploadField({
  value = [],
  onChange,
  disabled,
}: {
  value?: string[]
  onChange?: (urls: string[]) => void
  disabled?: boolean
}) {
  const upload = useUploadImage()
  const [uploading, setUploading] = useState(0)

  const fileList: UploadFile[] = value.map((url, index) => ({
    uid: url,
    name: index === 0 ? '대표 사진' : `사진 ${index + 1}`,
    status: 'done',
    url,
  }))

  const uploadImage = async (file: File) => {
    setUploading((count) => count + 1)
    try {
      const { url } = await upload.mutateAsync(file)
      onChange?.([...value, url])
    } catch {
      // 오류 문구는 아래 Alert가 upload.error로 보여 준다
    } finally {
      setUploading((count) => count - 1)
    }
  }

  // antd는 반환값을 쓰지 않으므로 업로드 Promise는 기다리지 않고 넘긴다
  const customRequest: UploadProps['customRequest'] = ({ file }) => {
    if (!(file instanceof File)) return
    void uploadImage(file)
  }

  return (
    <>
      <Upload
        listType="picture-card"
        accept="image/jpeg,image/png,image/gif,image/webp"
        fileList={fileList}
        customRequest={customRequest}
        // 동시에 여러 장을 올리면 먼저 끝난 결과를 덮어쓸 수 있어 한 장씩 올린다
        disabled={disabled || uploading > 0}
        onRemove={(file) => {
          onChange?.(value.filter((url) => url !== file.url))
        }}
      >
        {value.length + uploading < MAX_IMAGES && (
          <div className="host-v2-upload-button">
            <ImagePlus size={20} />
            {uploading > 0 ? '올리는 중' : '사진 추가'}
          </div>
        )}
      </Upload>
      {upload.isError && (
        <Alert
          type="error"
          showIcon
          title={getErrorMessage(upload.error, hostErrorMessages)}
        />
      )}
    </>
  )
}
