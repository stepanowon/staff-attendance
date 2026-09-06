import { useState } from 'react'
import { Button, Card, Input, Modal, Badge, useToast } from '../components/ui/index.js'
import { useUsers, useCreateManager } from '../hooks/useUsers.js'

const INITIAL_FORM = {
  email: '',
  name: '',
  employeeNo: '',
  hireDate: '',
  password: '',
}

const STATUS_LABEL = { active: '활성', inactive: '비활성' }

export default function UsersPage() {
  const { data: users = [] } = useUsers()
  const { mutate, isPending } = useCreateManager()
  const { showToast } = useToast()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(INITIAL_FORM)
  const [employeeNoError, setEmployeeNoError] = useState('')

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (field === 'employeeNo') setEmployeeNoError('')
  }

  const closeModal = () => {
    setOpen(false)
    setForm(INITIAL_FORM)
    setEmployeeNoError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    mutate(form, {
      onSuccess: (data) => {
        if (import.meta.env.DEV) console.log('[users] manager created', data.id)
        showToast('관리자 계정이 생성되었습니다', 'success')
        closeModal()
      },
      onError: (err) => {
        if (err.response?.data?.code === 'DUPLICATE_EMPLOYEE_NO') {
          setEmployeeNoError(err.response.data.message)
          return
        }
        showToast(err.response?.data?.message ?? '생성에 실패했습니다', 'error')
      },
    })
  }

  return (
    <main>
      <h1 className="mb-3">사용자 관리</h1>
      <Button onClick={() => setOpen(true)}>관리자 계정 생성</Button>

      <div className="mt-3">
        <Card>
          <table className="table table-striped align-middle mb-0">
            <thead>
              <tr>
                <th>사번</th>
                <th>이름</th>
                <th>역할</th>
                <th>입사일</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.employeeNo}</td>
                  <td>{user.name}</td>
                  <td>
                    <Badge status={user.role}>{user.role === 'manager' ? '관리자' : '직원'}</Badge>
                  </td>
                  <td>{user.hireDate}</td>
                  <td>
                    <Badge status={user.status}>{STATUS_LABEL[user.status] ?? user.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <Modal open={open} onClose={closeModal} title="관리자 계정 생성">
        <form onSubmit={handleSubmit}>
          <Input label="이메일" type="email" value={form.email} onChange={handleChange('email')} />
          <Input label="이름" value={form.name} onChange={handleChange('name')} />
          <Input
            label="사번"
            value={form.employeeNo}
            onChange={handleChange('employeeNo')}
            error={employeeNoError}
          />
          <Input label="입사일" type="date" value={form.hireDate} onChange={handleChange('hireDate')} />
          <Input
            label="초기 비밀번호"
            type="password"
            value={form.password}
            onChange={handleChange('password')}
          />
          <div className="d-flex justify-content-end gap-2">
            <Button type="button" variant="secondary" onClick={closeModal}>
              취소
            </Button>
            <Button type="submit" disabled={isPending}>
              생성
            </Button>
          </div>
        </form>
      </Modal>
    </main>
  )
}
