import { Card, Button, useToast } from '../components/ui/index.js'
import { useAttendanceToday } from '../hooks/useAttendanceToday.js'

function formatTime(iso) {
  if (!iso) return '--:--'
  const d = new Date(iso)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function todayLabel() {
  const days = ['일', '월', '화', '수', '목', '금', '토']
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d} (${days[now.getDay()]})`
}

export default function DashboardPage() {
  const { showToast } = useToast()
  const { todayRecord, workedDays, remainingDays, checkIn, checkOut } = useAttendanceToday()

  const checkedIn = Boolean(todayRecord?.checkInAt)
  const checkedOut = Boolean(todayRecord?.checkOutAt)

  const handleError = (err) => {
    showToast(err.response?.data?.message ?? '요청에 실패했습니다', 'error')
  }

  return (
    <main>
      <h1>대시보드</h1>
      <p className="text-body-secondary">{todayLabel()}</p>

      <div className="mb-3">
        <Card title="오늘의 근태">
          <p className="mb-1">체크인 시각 {formatTime(todayRecord?.checkInAt)}</p>
          <p className="mb-3">체크아웃 시각 {formatTime(todayRecord?.checkOutAt)}</p>
          <div className="d-flex gap-2">
            <Button onClick={() => checkIn(undefined, { onError: handleError })} disabled={checkedIn}>
              {checkedIn ? `체크인 완료(${formatTime(todayRecord.checkInAt)})` : '출근 체크인'}
            </Button>
            <Button onClick={() => checkOut(undefined, { onError: handleError })} disabled={!checkedIn || checkedOut}>
              {checkedOut ? `체크아웃 완료(${formatTime(todayRecord.checkOutAt)})` : '퇴근 체크아웃'}
            </Button>
          </div>
        </Card>
      </div>

      <Card title="이번 달 요약">
        <p className="mb-1">출근일수: {workedDays}일</p>
        <p className="mb-0">잔여 연차: {remainingDays ?? 0}일</p>
      </Card>
    </main>
  )
}
