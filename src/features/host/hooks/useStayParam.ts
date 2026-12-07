import { useParams } from 'react-router-dom'

/** 주소의 :stayId를 숫자로. 숫자가 아니면 null */
export function useStayParam() {
  const { stayId } = useParams()
  const id = Number(stayId)
  return Number.isInteger(id) && id > 0 ? id : null
}
