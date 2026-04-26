"use client"

import { useState, useCallback } from "react"
import { GraduationCap, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ProgressBar } from "./progress-bar"
import { StepAccount } from "./step-account"
import { StepProfile } from "./step-profile"
import { StepVerification } from "./step-verification"

interface SignupData {
  username: string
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
  
  const [formData, setFormData] = useState<SignupData>({
    username: "",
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
    // 회원가입 API 호출 시뮬레이션
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setIsLoading(false)
    router.push("/?signup=success")
  }

  const handleSkip = async () => {
    setIsLoading(true)
    // 인증 스킵하고 가입 완료
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsLoading(false)
    router.push("/?signup=success")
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
                  username: formData.username,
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
