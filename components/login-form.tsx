"use client"

import { useState } from "react"
import { Eye, EyeOff, User, Lock, GraduationCap } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { signInUser } from "@/lib/actions/auth"

export function LoginForm() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      const result = await signInUser(email.trim(), password)

      if (!result.success) {
        setError(result.error || "로그인에 실패했습니다")
        setIsLoading(false)
        return
      }

      router.replace("/main")
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "로그인 중 오류가 발생했습니다"
      setError(errorMessage)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-background">
      {/* 로고 섹션 */}
      <div className="mb-10 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <GraduationCap className="w-10 h-10 text-primary" strokeWidth={2.5} />
          <h1 className="text-4xl font-bold tracking-tight text-primary">
            Campy
          </h1>
        </div>
        <p className="text-muted-foreground text-sm">
          캠피스 라이프를 함께하는 나만의 캐릭터
        </p>
      </div>

      {/* 로그인 폼 */}
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}
        {/* 이메일 입력 */}
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <User className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type="email"
            placeholder="이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-card border-2 border-input rounded-2xl 
                       text-foreground placeholder:text-muted-foreground
                       focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20
                       transition-all duration-200"
            required
          />
        </div>

        {/* 비밀번호 입력 */}
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-12 pr-12 py-4 bg-card border-2 border-input rounded-2xl 
                       text-foreground placeholder:text-muted-foreground
                       focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20
                       transition-all duration-200"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-4 flex items-center
                       text-muted-foreground hover:text-primary transition-colors"
            aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Eye className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* 로그인 버튼 */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 bg-primary text-primary-foreground font-semibold text-lg
                     rounded-full shadow-lg shadow-primary/30
                     hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5
                     active:scale-[0.98] active:shadow-md
                     disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0
                     transition-all duration-200"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg
                className="animate-spin h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              로그인 중...
            </span>
          ) : (
            "로그인"
          )}
        </button>
      </form>

      {/* 하단 링크 */}
      <div className="mt-8 flex flex-col items-center gap-4">
        <Link
          href="/find-account"
          className="text-sm text-muted-foreground hover:text-primary 
                     transition-colors duration-200 underline-offset-4 hover:underline"
        >
          ID/PW 찾기
        </Link>

        <div className="flex items-center gap-1 text-sm">
          <span className="text-muted-foreground">
            아직 캠피 회원이 아니신가요?
          </span>
          <Link
            href="/signup"
            className="text-primary font-semibold hover:text-primary/80
                       transition-colors duration-200 underline-offset-4 hover:underline"
          >
            회원가입
          </Link>
        </div>
      </div>

      {/* 데코레이션 요소 */}
      <div className="mt-12 text-xs text-muted-foreground text-center">
        <span>캠피스 라이프의 새로운 시작</span>
      </div>
    </div>
  )
}
