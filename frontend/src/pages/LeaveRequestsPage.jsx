import { useState } from 'react'
import { Button, Card, Badge, useToast } from '../components/ui/index.js'
import { useMyLeaveBalance, useMyLeaveRequestsList, useCreateLeaveRequest } from '../hooks/useMyLeaveRequests.js'

const STATUS_LABEL = { pending: '대기중', approved: '승인됨', rejected: '반려됨' }

function calcDays(startDate, endDate) {
  if (!startDate || !endDate) return 0
  const diff = (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24) + 1
  return diff > 0 ? diff : 0
}

export default function LeaveRequestsPage() {
  const { showToast } = useToast()
  const { data: balance } = useMyLeaveBalance()
  const { data: leaveRequests = [] } = useMyLeaveRequestsList()
  const createLeaveRequest = useCreateLeaveRequest()

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [reason, setReason] = useState('')

  const invalidRange = startDate && endDate && startDate > endDate
  const days = calcDays(startDate, endDate)

  function handleSubmit(e) {
    e.preventDefault()
    if (invalidRange) return

    createLeaveRequest.mutate(
      { startDate, endDate, reason },
      {
        onSuccess: () => {
          showToast('연차 신청이 접수되었습니다')
          setStartDate('')
          setEndDate('')
          setReason('')
        },
      },
    )
  }

  const submitError = createLeaveRequest.isError
    ? createLeaveRequest.error?.response?.data?.message || '연차 신청에 실패했습니다'
    : null

  return (
    <main>
      <h1>연차 신청</h1>
      <p>잔여 연차: {balance?.remainingDays ?? '-'}일</p>

      <Card>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">시작일</label>
            <input
              type="date"
              className="form-control"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">종료일</label>
            <input
              type="date"
              className="form-control"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </div>

          {invalidRange && (
            <div className="alert alert-danger" role="alert">
              ⚠ 시작일은 종료일보다 늦을 수 없습니다
            </div>
          )}

          <p>신청 일수: {days}일</p>

          <div className="mb-3">
            <label className="form-label">사유</label>
            <textarea
              className="form-control"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>

          {submitError && (
            <div className="alert alert-danger" role="alert">
              ⚠ {submitError}
            </div>
          )}

          <p className="alert alert-light border small">※ 잔여 연차일수 내에서만 신청할 수 있습니다</p>

          <Button type="submit" disabled={invalidRange} loading={createLeaveRequest.isPending}>
            신청
          </Button>
        </form>
      </Card>

      <h2>내 연차 신청 내역</h2>
      <table className="table table-striped align-middle">
        <thead>
          <tr>
            <th>기간</th>
            <th>사유</th>
            <th>상태</th>
          </tr>
        </thead>
        <tbody>
          {leaveRequests.map((item) => (
            <tr key={item.id}>
              <td>{item.startDate} ~ {item.endDate}</td>
              <td>{item.reason}</td>
              <td>
                <Badge status={item.status}>{STATUS_LABEL[item.status] ?? item.status}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}
