"use client"

import { useEffect, useState } from "react"
import { X, Calendar, Flag, Folder } from "lucide-react"

interface Category {
  id: string
  name: string
  color: string
}

interface Todo {
  id: string
  title: string
  description: string | null
  priority: "low" | "medium" | "high"
  due_date: string | null
  category_id: string | null
}

interface EditTodoModalProps {
  isOpen: boolean
  todo: Todo | null
  categories: Category[]
  onClose: () => void
  onUpdate: (
    id: string,
    todo: {
      title: string
      description: string
      priority: "low" | "medium" | "high"
      due_date: string | null
      category_id: string | null
    }
  ) => Promise<void>
}

export function EditTodoModal({
  isOpen,
  todo,
  categories,
  onClose,
  onUpdate,
}: EditTodoModalProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium")
  const [dueDate, setDueDate] = useState("")
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const formatDateLabel = (value: string) => {
    if (!value) return "날짜를 선택해주세요"
    const date = new Date(value)
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "short",
    })
  }

  useEffect(() => {
    if (!todo || !isOpen) return

    setTitle(todo.title)
    setDescription(todo.description ?? "")
    setPriority(todo.priority)
    setDueDate(todo.due_date ? todo.due_date.slice(0, 10) : "")
    setCategoryId(todo.category_id)
  }, [todo, isOpen])

  if (!isOpen || !todo) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || isSubmitting) return

    setIsSubmitting(true)
    try {
      await onUpdate(todo.id, {
        title: title.trim(),
        description: description.trim(),
        priority,
        due_date: dueDate || null,
        category_id: categoryId,
      })
      onClose()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center">
      <div className="bg-card w-full max-w-md rounded-t-3xl sm:rounded-2xl p-6 animate-slide-in-left">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-foreground">할 일 수정</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="할 일을 입력하세요"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 bg-background border-2 border-input rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
            autoFocus
          />

          <textarea
            placeholder="설명 (선택사항)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full px-4 py-3 bg-background border-2 border-input rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors resize-none"
          />

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>데드라인</span>
            </div>
            <div className="w-full px-4 py-3 rounded-xl border-2 border-input bg-background transition-colors hover:border-primary/70">
              <p className={`text-sm font-medium ${dueDate ? "text-foreground" : "text-muted-foreground"}`}>
                {formatDateLabel(dueDate)}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5 mb-2">
                날짜를 선택하세요
              </p>
              <input
                type="date"
                value={dueDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:border-primary"
              />
            </div>
            {dueDate && (
              <button
                type="button"
                onClick={() => setDueDate("")}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                데드라인 지우기
              </button>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Flag className="w-4 h-4" />
              <span>우선순위</span>
            </div>
            <div className="flex gap-2">
              {(["low", "medium", "high"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`
                    flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all
                    ${
                      priority === p
                        ? p === "high"
                          ? "bg-red-100 text-red-600 border-2 border-red-300"
                          : p === "medium"
                            ? "bg-yellow-100 text-yellow-600 border-2 border-yellow-300"
                            : "bg-blue-100 text-blue-600 border-2 border-blue-300"
                        : "bg-muted text-muted-foreground border-2 border-transparent"
                    }
                  `}
                >
                  {p === "high" ? "높음" : p === "medium" ? "보통" : "낮음"}
                </button>
              ))}
            </div>
          </div>

          {categories.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Folder className="w-4 h-4" />
                <span>카테고리</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCategoryId(null)}
                  className={`
                    py-2 px-3 rounded-xl text-sm font-medium transition-all
                    ${categoryId === null ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}
                  `}
                >
                  없음
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`
                      py-2 px-3 rounded-xl text-sm font-medium transition-all
                      ${categoryId === cat.id ? "border-2" : "bg-muted text-muted-foreground"}
                    `}
                    style={
                      categoryId === cat.id
                        ? {
                            backgroundColor: `${cat.color}20`,
                            color: cat.color,
                            borderColor: cat.color,
                          }
                        : {}
                    }
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          )}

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
              disabled={!title.trim() || isSubmitting}
              className="flex-1 py-3 px-4 rounded-xl font-bold text-primary-foreground bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              저장
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
