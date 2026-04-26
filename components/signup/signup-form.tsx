"use client"

import { useState, useCallback } from "react"
import { GraduationCap, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { signUpUser } from "@/lib/actions/auth"
import { ProgressBar } from "./progress-bar"
import { StepAccount } from "./step-account"
import { StepProfile } from "./step-profile"
import { StepVerification } from "./step-verification"

interface SignupData {
  email: string
  password: string
  confirmPassword: string
  nickname: string
  selectedCharacter: number
  department: string
  grade: string
  studentIdImage: File | null
}

const STEP_LABELS = ["계정 생성", "프로필 설정", "학교 인증"]

export function SignupForm() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [slideDirection, setSlideDirection] = useState<"left" | "right">("left")
  const [error, setError] = useState<string>("")
  
  const [formData, setFormData] = useState<SignupData>({
    email: "",
    password: "",
    confirmPassword: "",
    nickname: "",
    selectedCharacter: 0,
    department: "",
    grade: "",
    studentIdImage: null,
  })

  const updateFormData = useCallback((data: Partial<SignupData>) => {
    setFormData((prev) => ({ ...prev, ...data }))
  }, [])

  const handleNext = () => {
    setSlideDirection("left")
    setCurrentStep((prev) => Math.min(prev + 1, 3))
  }

  const handleBack = () => {
    setSlideDirection("right")
    setCurrentStep((prev) => Math.max(prev - 1, 1))
  }

  const handleComplete = async () => {
    setIsLoading(true)
    setError("")
    
    try {
      const result = await signUpUser({
        email: formData.email,
        password: formData.password,
        nickname: formData.nickname,
        selectedCharacter: formData.selectedCharacter,
        department: formData.department,
        grade: formData.grade,
        studentIdImage: formData.studentIdImage,
      })

      if (!result.success) {
        setError(result.error || "회원가입에 실패했습니다")
        setIsLoading(false)
        return
      }

      // 회원가입 성공
      router.push("/?signup=success")
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다"
      setError(errorMessage)
      setIsLoading(false)
    }
  }

  const handleSkip = async () => {
    setIsLoading(true)
    setError("")
    
    try {
      // 학교 인증 스킵하고 가입 완료
      const result = await signUpUser({
        email: formData.email,
        password: formData.password,
        nickname: formData.nickname,
        selectedCharacter: formData.selectedCharacter,
        department: "", // 인증 스킵
        grade: "",
        studentIdImage: null,
      })

      if (!result.success) {
        setError(result.error || "회원가입에 실패했습니다")
        setIsLoading(false)
        return
      }

      // 회원가입 성공
      router.push("/?signup=success")
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다"
      setError(errorMessage)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* 상단 헤더 */}
      <header className="px-4 py-4 flex items-center justify-between">
        <Link
          href="/"
          className="w-10 h-10 rounded-full flex items-center justify-center
                    text-muted-foreground hover:text-foreground hover:bg-muted
                    transition-all duration-200">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-1.5">
          <GraduationCap className="w-6 h-6 text-primary" />
          <span className="text-lg font-bold text-primary">Campy</span>
        </div>
        <div className="w-10" /> {/* 균형을 위한 빈 공간 */}
      </header>

      {/* 메인 컨텐츠 */}
      <main className="flex-1 flex flex-col px-6 py-4">
        {/* 프로그레스 바 */}
        <ProgressBar
          currentStep={currentStep}
          totalSteps={3}
          labels={STEP_LABELS}
        />

        {/* 스텝 컨텐츠 (슬라이드 애니메이션) */}
        <div className="flex-1 flex items-start justify-center pt-4 overflow-hidden">
          {error && (
            <div className="absolute top-20 left-6 right-6 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm z-10">
              {error}
            </div>
          )}
          <div
            className={`
              w-full max-w-sm transition-all duration-300 ease-out
              ${slideDirection === "left" ? "animate-slide-in-left" : "animate-slide-in-right"}
            `}
            key={currentStep}
          >
            {currentStep === 1 && (
              <StepAccount
                data={{
                  email: formData.email,
                  password: formData.password,
                  confirmPassword: formData.confirmPassword,
                }}
                onUpdate={updateFormData}
                onNext={handleNext}
              />
            )}
            {currentStep === 2 && (
              <StepProfile
                data={{
                  nickname: formData.nickname,
                  selectedCharacter: formData.selectedCharacter,
                }}
                onUpdate={updateFormData}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}
            {currentStep === 3 && (
              <StepVerification
                data={{
                  department: formData.department,
                  grade: formData.grade,
                  studentIdImage: formData.studentIdImage,
                }}
                onUpdate={updateFormData}
                onComplete={handleComplete}
                onSkip={handleSkip}
                onBack={handleBack}
                isLoading={isLoading}
              />
            )}
          </div>
        </div>
      </main>

      {/* 푸터 */}
      <footer className="px-6 py-4 text-center">
        <p className="text-xs text-muted-foreground">
          가입 시{" "}
          <Link href="/terms" className="text-primary hover:underline underline-offset-2">
            이용약관
          </Link>
          {" "}및{" "}
          <Link href="/privacy" className="text-primary hover:underline underline-offset-2">
            개인정보처리방침
          </Link>
          에 동의합니다
        </p>
      </footer>
    </div>
  )
}
