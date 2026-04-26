"use client"

import { useState, useEffect } from "react"
import { Plus, Check, Folder, ChevronDown, Trash2, Pencil } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { AddTodoModal } from "@/components/todo/add-todo-modal"
import { AddCategoryModal } from "@/components/todo/add-category-modal"
import { EditTodoModal } from "@/components/todo/edit-todo-modal"

interface Category {
  id: string
  name: string
  color: string
}

interface Todo {
  id: string
  title: string
  description: string | null
  is_completed: boolean
  priority: "low" | "medium" | "high"
  due_date: string | null
  category_id: string | null
  category?: Category | null
}

const priorityColors = {
  low: "bg-blue-100 text-blue-600",
  medium: "bg-yellow-100 text-yellow-600",
  high: "bg-red-100 text-red-600",
}

export default function TodoPage() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [showAddTodo, setShowAddTodo] = useState(false)
  const [showAddCategory, setShowAddCategory] = useState(false)
  const [showCategoryFilter, setShowCategoryFilter] = useState(false)
  const [showEditTodo, setShowEditTodo] = useState(false)
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setLoading(false)
        return
      }

      // 카테고리 가져오기
      const { data: categoriesData } = await supabase
        .from("categories")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })

      if (categoriesData) {
        setCategories(categoriesData)
      }

      // 할 일 가져오기
      const { data: todosData } = await supabase
        .from("todos")
        .select(`
          *,
          category:categories(id, name, color)
        `)
        .eq("user_id", user.id)
        .order("is_completed", { ascending: true })
        .order("created_at", { ascending: false })

      if (todosData) {
        setTodos(todosData)
      }
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddTodo = async (todoData: {
    title: string
    description: string
    priority: "low" | "medium" | "high"
    due_date: string | null
    category_id: string | null
  }) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from("todos")
      .insert({
        user_id: user.id,
        ...todoData,
      })
      .select(`
        *,
        category:categories(id, name, color)
      `)
      .single()

    if (!error && data) {
      setTodos(prev => [data, ...prev])
    }
  }

  const handleAddCategory = async (categoryData: { name: string; color: string }) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from("categories")
      .insert({
        user_id: user.id,
        ...categoryData,
      })
      .select()
      .single()

    if (!error && data) {
      setCategories(prev => [...prev, data])
    }
  }

  const handleToggleTodo = async (id: string, completed: boolean) => {
    // Optimistic update
    setTodos(prev =>
      prev.map(todo =>
        todo.id === id ? { ...todo, is_completed: completed } : todo
      )
    )

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from("todos")
      .update({
        is_completed: completed,
        completed_at: completed ? new Date().toISOString() : null,
      })
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      // 롤백
      setTodos(prev =>
        prev.map(todo =>
          todo.id === id ? { ...todo, is_completed: !completed } : todo
        )
      )
    } else if (completed) {
      // 경험치 업데이트
      await supabase
        .from("profiles")
        .update({
          experience: supabase.rpc ? undefined : undefined,
          total_completed_todos: supabase.rpc ? undefined : undefined,
        })
        .eq("id", user.id)
    }
  }

  const handleDeleteTodo = async (id: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Optimistic update
    const previousTodos = todos
    setTodos(prev => prev.filter(todo => todo.id !== id))

    const { error } = await supabase
      .from("todos")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      setTodos(previousTodos)
    }
  }

  const handleOpenEditTodo = (todo: Todo) => {
    setEditingTodo(todo)
    setShowEditTodo(true)
  }

  const handleUpdateTodo = async (
    id: string,
    todoData: {
      title: string
      description: string
      priority: "low" | "medium" | "high"
      due_date: string | null
      category_id: string | null
    }
  ) => {
    const { data, error } = await supabase
      .from("todos")
      .update(todoData)
      .eq("id", id)
      .select(`
        *,
        category:categories(id, name, color)
      `)
      .single()

    if (!error && data) {
      setTodos((prev) => prev.map((todo) => (todo.id === id ? data : todo)))
    }
  }

  // 필터링된 할 일 목록
  const filteredTodos = selectedCategory
    ? todos.filter(todo => todo.category_id === selectedCategory)
    : todos

  const incompleteTodos = filteredTodos.filter(t => !t.is_completed)
  const completedTodos = filteredTodos.filter(t => t.is_completed)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* 헤더 */}
      <header className="bg-card border-b border-border px-4 pt-12 pb-4 sticky top-0 z-40">
        <div className="max-w-md mx-auto">
          <h1 className="text-xl font-bold text-foreground mb-4">할 일 목록</h1>

          {/* 카테고리 필터 */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCategoryFilter(!showCategoryFilter)}
              className="flex items-center gap-2 px-3 py-2 bg-muted rounded-xl text-sm"
            >
              <Folder className="w-4 h-4 text-muted-foreground" />
              <span className="text-foreground">
                {selectedCategory
                  ? categories.find(c => c.id === selectedCategory)?.name
                  : "전체"}
              </span>
              <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${showCategoryFilter ? "rotate-180" : ""}`} />
            </button>

            <button
              onClick={() => setShowAddCategory(true)}
              className="flex items-center gap-1 px-3 py-2 text-sm text-primary hover:bg-primary/10 rounded-xl transition-colors"
            >
              <Plus className="w-4 h-4" />
              카테고리
            </button>
          </div>

          {/* 카테고리 드롭다운 */}
          {showCategoryFilter && (
            <div className="mt-2 p-2 bg-card border border-border rounded-xl shadow-lg">
              <button
                onClick={() => {
                  setSelectedCategory(null)
                  setShowCategoryFilter(false)
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!selectedCategory ? "bg-primary/10 text-primary" : "hover:bg-muted"}`}
              >
                전체
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id)
                    setShowCategoryFilter(false)
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${selectedCategory === cat.id ? "bg-primary/10" : "hover:bg-muted"}`}
                >
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span style={{ color: selectedCategory === cat.id ? cat.color : undefined }}>
                    {cat.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* 메인 컨텐츠 */}
      <main className="max-w-md mx-auto px-4 py-4 pb-24">
        {/* 미완료 목록 */}
        {incompleteTodos.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-medium text-muted-foreground mb-3">
              해야 할 일 ({incompleteTodos.length})
            </h2>
            <ul className="space-y-2">
              {incompleteTodos.map(todo => (
                <li
                  key={todo.id}
                  className="bg-card border border-border rounded-xl p-4 flex items-start gap-3"
                >
                  <button
                    onClick={() => handleToggleTodo(todo.id, true)}
                    className="w-5 h-5 mt-0.5 rounded-full border-2 border-muted-foreground/30 hover:border-primary flex-shrink-0 transition-colors"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{todo.title}</p>
                    {todo.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {todo.description}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {todo.category && (
                        <span
                          className="text-xs px-2 py-0.5 rounded-full"
                          style={{
                            backgroundColor: `${todo.category.color}20`,
                            color: todo.category.color,
                          }}
                        >
                          {todo.category.name}
                        </span>
                      )}
                      <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColors[todo.priority]}`}>
                        {todo.priority === "high" ? "높음" : todo.priority === "medium" ? "보통" : "낮음"}
                      </span>
                      {todo.due_date && (
                        <span className="text-xs text-muted-foreground">
                          {new Date(todo.due_date).toLocaleDateString("ko-KR", {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditTodo(todo)}
                      className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteTodo(todo.id)}
                      className="p-1.5 text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 완료 목록 */}
        {completedTodos.length > 0 && (
          <div>
            <h2 className="text-sm font-medium text-muted-foreground mb-3">
              완료됨 ({completedTodos.length})
            </h2>
            <ul className="space-y-2">
              {completedTodos.map(todo => (
                <li
                  key={todo.id}
                  className="bg-muted/50 rounded-xl p-4 flex items-start gap-3"
                >
                  <button
                    onClick={() => handleToggleTodo(todo.id, false)}
                    className="w-5 h-5 mt-0.5 rounded-full bg-primary border-2 border-primary flex items-center justify-center flex-shrink-0"
                  >
                    <Check className="w-3 h-3 text-primary-foreground" strokeWidth={3} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-muted-foreground line-through">
                      {todo.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditTodo(todo)}
                      className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteTodo(todo.id)}
                      className="p-1.5 text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 빈 상태 */}
        {filteredTodos.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-muted-foreground mb-4">
              {selectedCategory ? "이 카테고리에 할 일이 없어요" : "아직 할 일이 없어요"}
            </p>
            <button
              onClick={() => setShowAddTodo(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              할 일 추가하기
            </button>
          </div>
        )}
      </main>

      {/* 할 일 추가 버튼 */}
      <button
        onClick={() => setShowAddTodo(true)}
        className="fixed bottom-24 right-4 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center hover:bg-primary/90 hover:scale-105 active:scale-95 transition-all"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* 모달들 */}
      <AddTodoModal
        isOpen={showAddTodo}
        onClose={() => setShowAddTodo(false)}
        onAdd={handleAddTodo}
        categories={categories}
      />
      <AddCategoryModal
        isOpen={showAddCategory}
        onClose={() => setShowAddCategory(false)}
        onAdd={handleAddCategory}
      />
      <EditTodoModal
        isOpen={showEditTodo}
        todo={editingTodo}
        categories={categories}
        onClose={() => {
          setShowEditTodo(false)
          setEditingTodo(null)
        }}
        onUpdate={handleUpdateTodo}
      />
    </div>
  )
}
