const { NotFoundError, ForbiddenError, ConflictError } = require('../../errors/AppError');

function assertProcessable(record, processorId) {
  if (!record) {
    throw new NotFoundError('LEAVE_REQUEST_NOT_FOUND', '연차 신청을 찾을 수 없습니다');
  }
  if (record.requester_id === processorId) {
    throw new ForbiddenError('SELF_APPROVAL_NOT_ALLOWED', '본인이 신청한 연차는 본인이 처리할 수 없습니다');
  }
}

function createApproveLeaveRequestUsecase({ leaveRequestRepository, leaveBalanceRepository }) {
  return {
    async execute({ id, processorId }) {
      const record = await leaveRequestRepository.findById(id);
      assertProcessable(record, processorId);

      const updated = await leaveRequestRepository.updateStatusIfPending(id, {
        status: 'approved',
        processorId,
        processedAt: new Date().toISOString(),
      });
      if (!updated) {
        throw new ConflictError('LEAVE_REQUEST_ALREADY_PROCESSED', '이미 처리된 신청입니다');
      }

      await leaveBalanceRepository.incrementUsedDays(record.requester_id, record.days);
      console.log(`[approveLeaveRequest] 승인 성공: id=${id}, processorId=${processorId}`);
      return updated;
    },
  };
}

module.exports = { createApproveLeaveRequestUsecase, assertProcessable };
