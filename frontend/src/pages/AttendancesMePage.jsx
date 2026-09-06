import { useState } from 'react'
import { Badge } from '../components/ui/index.js'
import { useMyAttendancesList, useMyLeaveRequestsByMonth } from '../hooks/useMyAttendances.js'

function currentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function formatTime(dateTime) {
  if (!dateTime) return '--:--'
  return new Date(dateTime).toTimeString().slice(0, 5)
}

export default function AttendancesMePage() {
  const [month, setMonth] = useState(currentMonth())
  const { data: attendances = [] } = useMyAttendancesList(month)
  const { data: leaveRequests = [] } = useMyLeaveRequestsByMonth(month)

  const approvedLeaves = leaveRequests.filter((item) => item.status === 'approved')

  return (
    <main>
      <h1>내 근태 현황</h1>

      <div className="mb-3" style={{ maxWidth: 220 }}>
        <label className="form-label">조회 월</label>
        <input type="month" className="form-control" value={month} onChange={(e) => setMonth(e.target.value)} />
      </div>

      <h2>출퇴근 기록</h2>
      {attendances.length === 0 ? (
        <p>조회된 근태 기록이 없습니다</p>
      ) : (
        <table className="table table-striped align-middle">
          <thead>
            <tr>
              <th>날짜</th>
              <th>체크인</th>
              <th>체크아웃</th>
              <th>상태</th>
            </tr>
          </thead>
          <tbody>
            {attendances.map((item) => (
              <tr key={item.id}>
                <td>{item.workDate}</td>
                <td>{formatTime(item.checkInAt)}</td>
                <td>{formatTime(item.checkOutAt)}</td>
                <td>
                  {item.checkOutAt ? (
                    <Badge status="approved">정상</Badge>
                  ) : (
                    <Badge status="warning">미완료</Badge>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>연차 사용 내역</h2>
      <table className="table table-striped align-middle">
        <thead>
          <tr>
            <th>기간</th>
            <th>사용일수</th>
            <th>상태</th>
          </tr>
        </thead>
        <tbody>
          {approvedLeaves.map((item) => (
            <tr key={item.id}>
              <td>{item.startDate} ~ {item.endDate}</td>
              <td>{item.days}일</td>
              <td>
                <Badge status="approved">승인됨</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}
