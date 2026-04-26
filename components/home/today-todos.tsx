"use client"

import { useState } from "react"
import { Check, Circle, Plus, ChevronRight } from "lucide-react"
import Link from "next/link"

interface Todo {
  id: string
  title: string
  is_completed: boolean
  priority: "low" | "medium" | "high"
  due_date: string | null
  category?: {
    name: string
    color: string
  } | null
}

interface TodayTodosProps {
  todos: Todo[]
  onToggle: (id: string, completed: boolean) => void
}

const priorityColors = {
  low: "bg-blue-100 text-blue-600",
  medium: "bg-yellow-100 text-yellow-600", 
  high: "bg-red-100 text-red-600",
}

export function TodayTodos({ todos, onToggle }: TodayTodosProps) {
  const completedCount = todos.filter(t => t.is_completed).length
  const totalCount = todos.length

  const formatDeadline = (dateString: string | null) => {
    if (!dateString) return "데드라인 없음"
    const date = new Date(dateString)
    return date.toLocaleDateString("ko-KR", {
      month: "long",
      day: "numeric",
      weekday: "short",
    })
  }

  return (
    <div className="bg-card rounded-2xl p-5 shadow-sm border border-border">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-foreground">앞으로의 할 일</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {completedCount}/{totalCount} 완료
          </p>
        </div>
        <Link 
          href="/main/todo"
          className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
        >
          전체보기
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* 할 일 목록 */}
      {todos.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm text-muted-foreground mb-3">
            할 일이 없어요
          </p>
          <Link
            href="/main/todo"
            className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors"
          >
            <Plus className="w-4 h-4" />
            할 일 추가하기
          </Link>
        </div>
      ) : (
        <ul className="space-y-2">
          {todos.slice(0, 3).map((todo) => (
            <li key={todo.id}>
              <button
                onClick={() => onToggle(todo.id, !todo.is_completed)}
                className={`
                  w-full flex items-center gap-3 p-3 rounded-xl
                  transition-all duration-200 text-left
                  ${todo.is_completed 
                    ? "bg-muted/50" 
                    : "bg-background hover:bg-muted/30 border border-border"
                  }
                `}
              >
                {/* 체크박스 */}
                <div className={`
                  w-5 h-5 rounded-full border-2 flex items-center justify-center
                  transition-all duration-200
                  ${todo.is_completed 
                    ? "bg-primary border-primary" 
                    : "border-muted-foreground/30 hover:border-primary"
                  }
                `}>
                  {todo.is_completed && (
                    <Check className="w-3 h-3 text-primary-foreground" strokeWidth={3} />
                  )}
                </div>

                {/* 내용 */}
                <div className="flex-1 min-w-0">
                  <p className={`
                    text-sm font-medium truncate
                    ${todo.is_completed 
                      ? "text-muted-foreground line-through" 
                      : "text-foreground"
                    }
                  `}>
                    {todo.title}
                  </p>
                  {todo.category && (
                    <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                      <span 
                        className="inline-block text-xs px-2 py-0.5 rounded-full"
                        style={{ 
                          backgroundColor: `${todo.category.color}20`,
                          color: todo.category.color 
                        }}
                      >
                        {todo.category.name}
                      </span>
                      <span className="inline-block text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                        {formatDeadline(todo.due_date)}
                      </span>
                    </div>
                  )}
                  {!todo.category && (
                    <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                      {formatDeadline(todo.due_date)}
                    </span>
                  )}
                </div>

                {/* 우선순위 */}
                {!todo.is_completed && (
                  <span className={`
                    text-xs px-2 py-0.5 rounded-full font-medium
                    ${priorityColors[todo.priority]}
                  `}>
                    {todo.priority === "high" ? "높음" : todo.priority === "medium" ? "보통" : "낮음"}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* 진행률 바 */}
      {todos.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span>오늘의 진행률</span>
            <span>{Math.round((completedCount / totalCount) * 100)}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${(completedCount / totalCount) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
