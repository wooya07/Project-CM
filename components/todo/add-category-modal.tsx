"use client"

import { useState } from "react"
import { X } from "lucide-react"

interface AddCategoryModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (category: { name: string; color: string }) => void
}

const colorOptions = [
  "#7FA998", // 세이지 그린 (기본)
  "#E57373", // 레드
  "#64B5F6", // 블루
  "#FFB74D", // 오렌지
  "#BA68C8", // 퍼플
  "#4DB6AC", // 틸
  "#F06292", // 핑크
  "#AED581", // 라이트 그린
]

export function AddCategoryModal({ isOpen, onClose, onAdd }: AddCategoryModalProps) {
  const [name, setName] = useState("")
  const [color, setColor] = useState(colorOptions[0])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    onAdd({ name: name.trim(), color })
    setName("")
    setColor(colorOptions[0])
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card w-full max-w-sm rounded-2xl p-6 animate-slide-in-left">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-foreground">새 카테고리</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 이름 */}
          <div>
            <input
              type="text"
              placeholder="카테고리 이름"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-background border-2 border-input rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
              autoFocus
            />
          </div>

          {/* 색상 선택 */}
          <div className="space-y-2">
            <span className="text-sm text-muted-foreground">색상</span>
            <div className="flex flex-wrap gap-2">
              {colorOptions.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`
                    w-10 h-10 rounded-full transition-all
                    ${color === c ? "ring-2 ring-offset-2 ring-foreground scale-110" : "hover:scale-105"}
                  `}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* 미리보기 */}
          <div className="p-3 bg-muted rounded-xl">
            <span className="text-sm text-muted-foreground">미리보기</span>
            <div className="mt-2">
              <span 
                className="inline-block px-3 py-1 rounded-full text-sm font-medium"
                style={{ 
                  backgroundColor: `${color}20`,
                  color: color 
                }}
              >
                {name || "카테고리 이름"}
              </span>
            </div>
          </div>

          {/* 버튼 */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl font-medium text-muted-foreground bg-muted hover:bg-muted/80 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 py-3 px-4 rounded-xl font-bold text-primary-foreground bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              추가
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
