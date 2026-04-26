"use client"

import { useState, useEffect } from "react"
import { UserHeader } from "@/components/home/user-header"
import { TodayTodos } from "@/components/home/today-todos"
import { createClient } from "@/lib/supabase/client"
import { GraduationCap } from "lucide-react"

// 레벨별 필요 경험치 계산
function getMaxExperience(level: number) {
  return level * 100
}

export default function HomePage() {
  const [profile, setProfile] = useState<{
    nickname: string
    level: number
    experience: number
    profile_image_url: string | null
  } | null>(null)
  const [todos, setTodos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    async function fetchData() {
      try {
        // 현재 유저 가져오기
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!user) {
          // 로그인 안 된 경우 더미 데이터 표시
          setProfile({
            nickname: "캠피",
            level: 1,
            experience: 0,
            profile_image_url: null
          })
          setTodos([])
          setLoading(false)
          return
        }

        // 프로필 가져오기
        const { data: profileData } = await supabase
          .from("profiles")
          .select("nickname, level, experience, profile_image_url")
          .eq("id", user.id)
          .single()

        if (profileData) {
          setProfile(profileData)
        }

        // 데드라인이 임박한 앞으로의 할 일 3개 가져오기
        const today = new Date().toISOString().split("T")[0]
        const { data: todosData } = await supabase
          .from("todos")
          .select(`
            id,
            title,
            is_completed,
            priority,
            due_date,
            category:categories(name, color)
          `)
          .eq("user_id", user.id)
          .eq("is_completed", false)
          .gte("due_date", today)
          .not("due_date", "is", null)
          .order("due_date", { ascending: true })
          .limit(3)

        if (todosData) {
          setTodos(todosData)
        }
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleToggleTodo = async (id: string, completed: boolean) => {
    // Optimistic update
    setTodos(prev => 
      prev.map(todo => 
        todo.id === id ? { ...todo, is_completed: completed } : todo
      )
    )

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // DB 업데이트
    const { error } = await supabase
      .from("todos")
      .update({ 
        is_completed: completed,
        completed_at: completed ? new Date().toISOString() : null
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
    } else if (completed && profile) {
      // 완료 시 경험치 증가
      const newExp = profile.experience + 10
      const maxExp = getMaxExperience(profile.level)
      
      if (newExp >= maxExp) {
        // 레벨업
        setProfile({
          ...profile,
          level: profile.level + 1,
          experience: newExp - maxExp
        })
        await supabase
          .from("profiles")
          .update({ 
            level: profile.level + 1,
            experience: newExp - maxExp,
            total_completed_todos: (profile as any).total_completed_todos + 1
          })
          .eq("id", user.id)
      } else {
        setProfile({ ...profile, experience: newExp })
        await supabase
          .from("profiles")
          .update({ 
            experience: newExp,
            total_completed_todos: (profile as any).total_completed_todos + 1
          })
          .eq("id", user.id)
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* 상단 헤더 */}
      <header className="bg-primary text-primary-foreground px-4 pt-12 pb-6">
        <div className="max-w-md mx-auto flex items-center gap-2">
          <GraduationCap className="w-7 h-7" />
          <h1 className="text-xl font-bold">Campy</h1>
        </div>
      </header>

      {/* 메인 컨텐츠 */}
      <main className="max-w-md mx-auto px-4 -mt-2 space-y-4 pb-4">
        {profile && (
          <UserHeader
            nickname={profile.nickname}
            level={profile.level}
            experience={profile.experience}
            maxExperience={getMaxExperience(profile.level)}
            profileImageUrl={profile.profile_image_url}
          />
        )}

        <TodayTodos 
          todos={todos}
          onToggle={handleToggleTodo}
        />
      </main>
    </div>
  )
}
