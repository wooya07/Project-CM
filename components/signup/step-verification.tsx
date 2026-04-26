"use client"

import { useState, useRef } from "react"
import { Upload, X, ImageIcon, CheckCircle2, BookOpen, GraduationCap } from "lucide-react"

interface StepVerificationProps {
  data: {
    department: string
    grade: string
    studentIdImage: File | null
  }
  onUpdate: (data: Partial<StepVerificationProps["data"]>) => void
  onComplete: () => void
  onSkip: () => void
  onBack: () => void
  isLoading: boolean
}

const GRADES = ["1학년", "2학년", "3학년", "4학년", "5학년 이상", "대학원생"]

export function StepVerification({ data, onUpdate, onComplete, onSkip, onBack, isLoading }: StepVerificationProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onUpdate({ studentIdImage: file })
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }
  }

  const handleRemoveImage = () => {
    onUpdate({ studentIdImage: null })
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <div className="space-y-5">
      <div className="text-center mb-4">
        <h2 className="text-xl font-bold text-foreground mb-1">학교 인증</h2>
        <p className="text-sm text-muted-foreground">대학생 전용 혜택을 받으려면 인증해주세요</p>
      </div>

      {/* 학과 입력 */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-medium text-foreground pl-1">
          <BookOpen className="w-4 h-4 text-primary" />
          학과
        </label>
        <div className="relative group">
          <input
            type="text"
            placeholder="예: 컴퓨터공학과"
            value={data.department}
            onChange={(e) => onUpdate({ department: e.target.value })}
            className="w-full px-4 py-3.5 bg-card border-2 border-input rounded-2xl 
                       text-foreground placeholder:text-muted-foreground
                       focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20
                       transition-all duration-200"
          />
        </div>
      </div>

      {/* 학년 선택 */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-medium text-foreground pl-1">
          <GraduationCap className="w-4 h-4 text-primary" />
          학년
        </label>
        <div className="grid grid-cols-3 gap-2">
          {GRADES.map((grade) => (
            <button
              key={grade}
              type="button"
              onClick={() => onUpdate({ grade })}
              className={`
                py-2.5 px-3 rounded-xl text-sm font-medium
                border-2 transition-all duration-200
                ${data.grade === grade
                  ? "bg-primary text-primary-foreground border-primary shadow-md"
                  : "bg-card border-input text-foreground hover:border-primary/50 hover:bg-primary/5"
                }
              `}
            >
              {grade}
            </button>
          ))}
        </div>
      </div>

      {/* 학생증 업로드 */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-medium text-foreground pl-1">
          <ImageIcon className="w-4 h-4 text-primary" />
          학생증으로 인증하기
        </label>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {!previewUrl ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-8 border-2 border-dashed border-input rounded-2xl
                       flex flex-col items-center gap-2 bg-muted/30
                       hover:border-primary/50 hover:bg-primary/5
                       transition-all duration-200"
          >
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <Upload className="w-5 h-5 text-primary" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">학생증 이미지 업로드</p>
              <p className="text-xs text-muted-foreground mt-0.5">JPG, PNG 파일 지원</p>
            </div>
          </button>
        ) : (
          <div className="relative rounded-2xl overflow-hidden border-2 border-primary">
            <img
              src={previewUrl}
              alt="학생증 미리보기"
              className="w-full h-36 object-cover"
            />
            <button
              type="button"
              onClick={handleRemoveImage}
              className="absolute top-2 right-2 w-7 h-7 bg-foreground/80 text-background
                         rounded-full flex items-center justify-center
                         hover:bg-foreground transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <div className="absolute bottom-0 left-0 right-0 bg-primary/90 text-primary-foreground py-1.5 px-3 text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              이미지 업로드 완료
            </div>
          </div>
        )}
        
        <p className="text-xs text-muted-foreground text-center">
          업로드 후 관리자 승인까지 1~2일 소요됩니다
        </p>
      </div>

      {/* 버튼 그룹 */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={onBack}
          disabled={isLoading}
          className="flex-1 py-3.5 bg-muted text-foreground font-semibold
                     rounded-full border-2 border-input
                     hover:bg-muted/80 hover:border-primary/30
                     active:scale-[0.98]
                     disabled:opacity-50 disabled:cursor-not-allowed
                     transition-all duration-200"
        >
          이전
        </button>
        <button
          onClick={onComplete}
          disabled={isLoading}
          className="flex-1 py-3.5 bg-primary text-primary-foreground font-semibold
                     rounded-full shadow-lg shadow-primary/30
                     hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5
                     active:scale-[0.98] active:shadow-md
                     disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0
                     transition-all duration-200"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              처리중...
            </span>
          ) : (
            "가입 완료"
          )}
        </button>
      </div>

      {/* 나중에 인증하기 */}
      <button
        onClick={onSkip}
        disabled={isLoading}
        className="w-full py-2 text-sm text-muted-foreground
                   hover:text-primary underline-offset-4 hover:underline
                   disabled:opacity-50 disabled:cursor-not-allowed
                   transition-colors"
      >
        나중에 인증하기
      </button>
    </div>
  )
}
