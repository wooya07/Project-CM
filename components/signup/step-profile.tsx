"use client"

import { useState } from "react"
import { User, AlertCircle, Sparkles } from "lucide-react"

interface StepProfileProps {
  data: {
    nickname: string
    selectedCharacter: number
  }
  onUpdate: (data: Partial<StepProfileProps["data"]>) => void
  onNext: () => void
  onBack: () => void
}

const characters = [
  { id: 1, name: "달팽이", emoji: "🐌", color: "bg-amber-100" },
  { id: 2, name: "토끼", emoji: "🐰", color: "bg-pink-100" },
  { id: 3, name: "고양이", emoji: "🐱", color: "bg-purple-100" },
  { id: 4, name: "강아지", emoji: "🐶", color: "bg-orange-100" },
]

export function StepProfile({ data, onUpdate, onNext, onBack }: StepProfileProps) {
  const [error, setError] = useState("")

  const handleNext = () => {
    if (!data.nickname.trim()) {
      setError("닉네임을 입력해주세요")
      return
    }
    
    if (data.nickname.length < 2 || data.nickname.length > 12) {
      setError("닉네임은 2~12자 사이로 입력해주세요")
      return
    }

    if (!data.selectedCharacter) {
      setError("캐릭터를 선택해주세요")
      return
    }

    onNext()
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-foreground mb-1">프로필 설정</h2>
        <p className="text-sm text-muted-foreground">나만의 닉네임과 캐릭터를 선택해주세요</p>
      </div>

      {/* 닉네임 입력 */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground pl-1">닉네임</label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <User className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type="text"
            placeholder="2~12자 닉네임"
            value={data.nickname}
            onChange={(e) => {
              onUpdate({ nickname: e.target.value })
              if (error) setError("")
            }}
            maxLength={12}
            className="w-full pl-12 pr-4 py-4 bg-card border-2 border-input rounded-2xl 
                       text-foreground placeholder:text-muted-foreground
                       focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20
                       transition-all duration-200"
          />
        </div>
        <p className="text-xs text-muted-foreground pl-1">{data.nickname.length}/12</p>
      </div>

      {/* 캐릭터 선택 */}
      <div className="space-y-3">
        <label className="flex items-center gap-2 text-sm font-medium text-foreground pl-1">
          <Sparkles className="w-4 h-4 text-primary" />
          나의 첫 캐릭터
        </label>
        <div className="grid grid-cols-2 gap-3">
          {characters.map((character) => (
            <button
              key={character.id}
              type="button"
              onClick={() => {
                onUpdate({ selectedCharacter: character.id })
                if (error) setError("")
              }}
              className={`
                p-4 rounded-2xl border-2 transition-all duration-200
                flex flex-col items-center gap-2
                hover:border-primary/50 hover:shadow-md
                ${data.selectedCharacter === character.id 
                  ? "border-primary bg-primary/5 shadow-lg shadow-primary/20" 
                  : "border-input bg-card"
                }
              `}
            >
              <div className={`w-16 h-16 ${character.color} rounded-2xl flex items-center justify-center text-3xl`}>
                {character.emoji}
              </div>
              <span className={`text-sm font-medium ${
                data.selectedCharacter === character.id ? "text-primary" : "text-foreground"
              }`}>
                {character.name}
              </span>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground text-center">
          투두를 완료하며 캐릭터를 성장시켜보세요
        </p>
      </div>

      {/* 에러 메시지 */}
      {error && (
        <p className="flex items-center justify-center gap-1 text-sm text-red-500">
          <AlertCircle className="w-4 h-4" />
          {error}
        </p>
      )}

      {/* 버튼 그룹 */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={onBack}
          className="flex-1 py-4 bg-muted text-foreground font-semibold
                     rounded-full border-2 border-input
                     hover:bg-muted/80 hover:border-primary/30
                     active:scale-[0.98]
                     transition-all duration-200"
        >
          이전
        </button>
        <button
          onClick={handleNext}
          className="flex-1 py-4 bg-primary text-primary-foreground font-semibold
                     rounded-full shadow-lg shadow-primary/30
                     hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5
                     active:scale-[0.98] active:shadow-md
                     transition-all duration-200"
        >
          다음
        </button>
      </div>
    </div>
  )
}
