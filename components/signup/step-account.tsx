"use client"

import { useState } from "react"
import { User, Lock, Eye, EyeOff, AlertCircle, Check } from "lucide-react"

interface StepAccountProps {
  data: {
    username: string
    password: string
    confirmPassword: string
  }
  onUpdate: (data: Partial<StepAccountProps["data"]>) => void
  onNext: () => void
}

export function StepAccount({ data, onUpdate, onNext }: StepAccountProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateUsername = (username: string) => {
    const regex = /^[a-zA-Z0-9_]{4,20}$/
    return regex.test(username)
  }

  const validatePassword = (password: string) => {
    return password.length >= 8
  }

  const handleNext = () => {
    const newErrors: Record<string, string> = {}
    console.log("Validating data:", data)

    if (!data.username) {
      newErrors.username = "아이디를 입력해주세요"
    } else if (!validateUsername(data.username)) {
      newErrors.username = "아이디는 4-20자의 영문, 숫자, 밑줄만 가능합니다"
    }

    if (!data.password) {
      newErrors.password = "비밀번호를 입력해주세요"
    } else if (!validatePassword(data.password)) {
      newErrors.password = "비밀번호는 8자 이상이어야 합니다"
    }

    if (!data.confirmPassword) {
      newErrors.confirmPassword = "비밀번호 확인을 입력해주세요"
    } else if (data.password !== data.confirmPassword) {
      newErrors.confirmPassword = "비밀번호가 일치하지 않습니다"
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length === 0) {
      onNext()
    }
  }

  const passwordChecks = [
    { label: "8자 이상", valid: data.password.length >= 8 },
    { label: "비밀번호 일치", valid: data.password === data.confirmPassword && data.confirmPassword.length > 0 },
  ]

  return (
    <div className="space-y-5">
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-foreground mb-1">계정 생성</h2>
        <p className="text-sm text-muted-foreground">캠피에서 사용할 계정 정보를 입력해주세요</p>
      </div>

      {/* 아이디 입력 */}
      <div className="space-y-2">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <User className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type="text"
            placeholder="아이디 (4-20자, 영문/숫자/밑줄)"
            value={data.username}
            onChange={(e) => {
              onUpdate({ username: e.target.value })
              if (errors.username) setErrors({ ...errors, username: "" })
            }}
            className={`
              w-full pl-12 pr-4 py-4 bg-card border-2 rounded-2xl 
              text-foreground placeholder:text-muted-foreground
              focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20
              transition-all duration-200
              ${errors.username ? "border-red-400" : "border-input"}
            `}
          />
        </div>
        {errors.username && (
          <p className="flex items-center gap-1 text-xs text-red-500 pl-1">
            <AlertCircle className="w-3 h-3" />
            {errors.username}
          </p>
        )}
      </div>

      {/* 비밀번호 입력 */}
      <div className="space-y-2">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="비밀번호 (8자 이상)"
            value={data.password}
            onChange={(e) => {
              onUpdate({ password: e.target.value })
              if (errors.password) setErrors({ ...errors, password: "" })
            }}
            className={`
              w-full pl-12 pr-12 py-4 bg-card border-2 rounded-2xl 
              text-foreground placeholder:text-muted-foreground
              focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20
              transition-all duration-200
              ${errors.password ? "border-red-400" : "border-input"}
            `}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-muted-foreground hover:text-primary transition-colors"
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
        {errors.password && (
          <p className="flex items-center gap-1 text-xs text-red-500 pl-1">
            <AlertCircle className="w-3 h-3" />
            {errors.password}
          </p>
        )}
      </div>

      {/* 비밀번호 확인 */}
      <div className="space-y-2">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type={showConfirmPassword ? "text" : "password"}
            placeholder="비밀번호 확인"
            value={data.confirmPassword}
            onChange={(e) => {
              onUpdate({ confirmPassword: e.target.value })
              if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: "" })
            }}
            className={`
              w-full pl-12 pr-12 py-4 bg-card border-2 rounded-2xl 
              text-foreground placeholder:text-muted-foreground
              focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20
              transition-all duration-200
              ${errors.confirmPassword ? "border-red-400" : "border-input"}
            `}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-muted-foreground hover:text-primary transition-colors"
          >
            {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="flex items-center gap-1 text-xs text-red-500 pl-1">
            <AlertCircle className="w-3 h-3" />
            {errors.confirmPassword}
          </p>
        )}
      </div>

      {/* 비밀번호 체크 리스트 */}
      <div className="flex gap-4 px-1">
        {passwordChecks.map((check, index) => (
          <div key={index} className="flex items-center gap-1.5 text-xs">
            <div
              className={`
                w-4 h-4 rounded-full flex items-center justify-center transition-colors
                ${check.valid ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}
              `}
            >
              <Check className="w-2.5 h-2.5" strokeWidth={3} />
            </div>
            <span className={check.valid ? "text-foreground" : "text-muted-foreground"}>
              {check.label}
            </span>
          </div>
        ))}
      </div>

      {/* 다음 버튼 */}
      <button
        onClick={handleNext}
        className="w-full py-4 mt-4 bg-primary text-primary-foreground font-semibold text-lg
                  rounded-full shadow-lg shadow-primary/30
                  hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5
                  active:scale-[0.98] active:shadow-md
                  transition-all duration-200">
        다음
      </button>
    </div>
  )
}
