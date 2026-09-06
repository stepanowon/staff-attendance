import { useState } from 'react'
import { useAuthStore } from '../store/authStore.js'
import { useLeaveRequestsManage, useApproveLeaveRequest, useRejectLeaveRequest } from '../hooks/useLeaveRequestsManage.js'
import { Button, Badge, Modal, useToast } from '../components/ui/index.js'

const STATUS_LABEL = { pending: '대기중', approved: '승인됨', rejected: '반려됨' }

export default function LeaveRequestsManagePage() {
  const [filter, setFilter] = useState('pending')
  const [target, setTarget] = useState(null) // { item, action: 'approve' | 'reject' }
  const user = useAuthStore((state) => state.user)
  const { data: leaveRequests = [], isLoading } = useLeaveRequestsManage(filter === 'pending' ? 'pending' : undefined)
  const approveMutation = useApproveLeaveRequest()
  const rejectMutation = useRejectLeaveRequest()
  const { showToast } = useToast()

  const isProcessing = approveMutation.isPending || rejectMutation.isPending

  const closeConfirm = () => setTarget(null)

  const handleConfirm = () => {
    if (!target) return
    const mutation = target.action === 'approve' ? approveMutation : rejectMutation
    mutation.mutate(target.item.id, {
      onSuccess: closeConfirm,
      onError: (err) => {
        if (err.response?.status === 409) {
          showToast('이미 처리된 신청입니다', 'error')
        } else {
          showToast(err.response?.data?.message ?? '처리에 실패했습니다', 'error')
        }
        closeConfirm()
      },
    })
  }

  return (
    <main>
      <h1>연차 승인 관리</h1>

      <fieldset className="mb-3">
        <legend className="h6">상태 필터</legend>
        <div className="form-check form-check-inline">
          <input
            type="radio"
            id="filter-pending"
            className="form-check-input"
            name="status-filter"
            checked={filter === 'pending'}
            onChange={() => setFilter('pending')}
          />
          <label className="form-check-label" htmlFor="filter-pending">
            대기중
          </label>
        </div>
        <div className="form-check form-check-inline">
          <input
            type="radio"
            id="filter-all"
            className="form-check-input"
            name="status-filter"
            checked={filter === 'all'}
            onChange={() => setFilter('all')}
          />
          <label className="form-check-label" htmlFor="filter-all">
            전체
          </label>
        </div>
      </fieldset>

      {isLoading && <p>불러오는 중...</p>}
      {!isLoading && leaveRequests.length === 0 && <p>연차 신청 내역이 없습니다</p>}

      <ul className="list-group">
        {leaveRequests.map((item) => {
          const isSelf = item.requesterId === user?.id
          const isPending = item.status === 'pending'
          return (
            <li key={item.id} className="list-group-item">
              <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
                <div>
                  <p className="fw-semibold mb-1">{item.requesterName}</p>
                  <p className="mb-1 text-body-secondary small">
                    {item.startDate} ~ {item.endDate}
                  </p>
                  <p className="mb-1">{item.reason}</p>
                  <Badge status={item.status}>{STATUS_LABEL[item.status]}</Badge>
                  {!isPending && item.processorName && <p className="mb-0 mt-1 small">처리자: {item.processorName}</p>}
                </div>
                {isPending && (
                  <div className="d-flex flex-column align-items-end gap-1">
                    <div className="d-flex gap-2">
                      <Button variant="primary" disabled={isSelf} onClick={() => setTarget({ item, action: 'approve' })}>
                        승인
                      </Button>
                      <Button variant="danger" disabled={isSelf} onClick={() => setTarget({ item, action: 'reject' })}>
                        반려
                      </Button>
                    </div>
                    {isSelf && <p className="text-body-secondary small mb-0">본인이 신청한 연차는 처리할 수 없습니다</p>}
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      <Modal open={!!target} onClose={closeConfirm} title={target?.action === 'approve' ? '연차 승인 확인' : '연차 반려 확인'}>
        {target && (
          <div>
            <p>신청자: {target.item.requesterName}</p>
            <p>
              기간: {target.item.startDate} ~ {target.item.endDate} ({target.item.days}일)
            </p>
            <p>사유: {target.item.reason}</p>
            <p>이 신청을 {target.action === 'approve' ? '승인' : '반려'}하시겠습니까?</p>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={closeConfirm}>
                취소
              </Button>
              <Button variant="primary" onClick={handleConfirm} disabled={isProcessing}>
                {target.action === 'approve' ? '승인 확정' : '반려 확정'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </main>
  )
}
