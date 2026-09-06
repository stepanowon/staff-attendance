import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getMe } from '../api/users.js'
import { Card, Button, Input, useToast } from '../components/ui/index.js'
import { useChangePassword } from '../hooks/useChangePassword.js'

export default function MePage() {
  const { data: me } = useQuery({ queryKey: ['users', 'me'], queryFn: getMe })
  const { showToast } = useToast()
  const { mutate, isPending } = useChangePassword()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  const resetForm = () => {
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (newPassword !== confirmPassword) {
      setError('새 비밀번호가 일치하지 않습니다')
      return
    }

    mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          showToast('비밀번호가 변경되었습니다')
          resetForm()
        },
        onError: (err) => {
          if (err.response?.data?.code === 'INVALID_CURRENT_PASSWORD') {
            setError('현재 비밀번호가 일치하지 않습니다')
            return
          }
          setError(err.response?.data?.message ?? '비밀번호 변경에 실패했습니다')
        },
      },
    )
  }

  return (
    <main>
      <h1>내 정보</h1>
      <div className="mb-3">
        <Card>
          <p className="mb-1">이름 {me?.name}</p>
          <p className="mb-1">이메일 {me?.email}</p>
          <p className="mb-1">사번 {me?.employeeNo}</p>
          <p className="mb-1">입사일 {me?.hireDate}</p>
          <p className="mb-0">역할 {me?.role}</p>
        </Card>
      </div>

      <Card title="비밀번호 변경">
        <form onSubmit={handleSubmit}>
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
          <Input
            label="현재 비밀번호"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Input
            label="새 비밀번호"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Input
            label="새 비밀번호 확인"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <Button type="submit" disabled={isPending}>
            변경
          </Button>
        </form>
      </Card>
    </main>
  )
}
