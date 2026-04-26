"use client"

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react"
import {
  Bell,
  Camera,
  LogOut,
  Mail,
  Moon,
  Settings,
  Shield,
  Sun,
  Trophy,
  User,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { signOutUser } from "@/lib/actions/auth"

interface ProfileData {
  id: string
  nickname: string
  username: string
  level: number
  experience: number
  profile_image_url: string | null
}

interface UserStats {
  completedTodos: number
  streakDays: number
  earnedPoints: number
}

function getMaxExperience(level: number) {
  return Math.max(level, 1) * 100
}

function calculateStreak(dateList: string[]) {
  if (!dateList.length) return 0

  const dates = Array.from(
    new Set(dateList.map((date) => new Date(date).toISOString().slice(0, 10)))
  ).sort((a, b) => (a < b ? 1 : -1))

  const today = new Date()
  const todayKey = today.toISOString().slice(0, 10)
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  const yesterdayKey = yesterday.toISOString().slice(0, 10)

  if (dates[0] !== todayKey && dates[0] !== yesterdayKey) {
    return 0
  }

  let streak = 1
  for (let i = 1; i < dates.length; i += 1) {
    const prev = new Date(dates[i - 1])
    const current = new Date(dates[i])
    const diff = Math.round(
      (prev.getTime() - current.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (diff === 1) {
      streak += 1
    } else if (diff > 1) {
      break
    }
  }

  return streak
}

export default function ProfilePage() {
  const supabase = createClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [email, setEmail] = useState("")
  const [stats, setStats] = useState<UserStats>({
    completedTodos: 0,
    streakDays: 0,
    earnedPoints: 0,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState("")

  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [isDarkMode, setIsDarkMode] = useState(false)

  useEffect(() => {
    const savedNotify = localStorage.getItem("campy-notifications")
    const savedTheme = localStorage.getItem("campy-theme")

    if (savedNotify) {
      setNotificationsEnabled(savedNotify === "true")
    }

    if (savedTheme) {
      const dark = savedTheme === "dark"
      setIsDarkMode(dark)
      document.documentElement.classList.toggle("dark", dark)
    }
  }, [])

  useEffect(() => {
    async function fetchProfileData() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          setError("로그인 정보가 없습니다. 다시 로그인해주세요.")
          return
        }

        setEmail(user.email ?? "")

        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("id, nickname, username, level, experience, profile_image_url")
          .eq("id", user.id)
          .single()

        if (profileError || !profileData) {
          setError("프로필 정보를 불러오지 못했습니다.")
          return
        }

        setProfile({
          ...profileData,
          level: profileData.level ?? 1,
          experience: profileData.experience ?? 0,
        })

        const { data: completedTodosData } = await supabase
          .from("todos")
          .select("id, completed_at")
          .eq("user_id", user.id)
          .eq("is_completed", true)

        const completedCount = completedTodosData?.length ?? 0
        const completedDates =
          completedTodosData
            ?.map((todo) => todo.completed_at)
            .filter((value): value is string => Boolean(value)) ?? []

        setStats({
          completedTodos: completedCount,
          streakDays: calculateStreak(completedDates),
          earnedPoints: completedCount * 10,
        })
      } catch (err) {
        setError(err instanceof Error ? err.message : "오류가 발생했습니다.")
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfileData()
  }, [])

  const expProgress = useMemo(() => {
    if (!profile) return 0
    return Math.min(
      (profile.experience / getMaxExperience(profile.level)) * 100,
      100
    )
  }, [profile])

  const handleThemeToggle = () => {
    const nextValue = !isDarkMode
    setIsDarkMode(nextValue)
    document.documentElement.classList.toggle("dark", nextValue)
    localStorage.setItem("campy-theme", nextValue ? "dark" : "light")
  }

  const handleNotificationToggle = () => {
    const nextValue = !notificationsEnabled
    setNotificationsEnabled(nextValue)
    localStorage.setItem("campy-notifications", String(nextValue))
  }

  const handleSelectImage = () => {
    fileInputRef.current?.click()
  }

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !profile) return

    setError("")
    setIsUploading(true)

    try {
      const fileExt = file.name.split(".").pop() || "jpg"
      const filePath = `profile-images/${profile.id}-${Date.now()}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from("student-verifications")
        .upload(filePath, file, { upsert: true })

      if (uploadError) {
        setError("프로필 사진 업로드에 실패했습니다.")
        return
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("student-verifications").getPublicUrl(filePath)

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ profile_image_url: publicUrl })
        .eq("id", profile.id)

      if (updateError) {
        setError("프로필 사진 저장에 실패했습니다.")
        return
      }

      setProfile({ ...profile, profile_image_url: publicUrl })
    } catch (err) {
      setError(err instanceof Error ? err.message : "업로드 중 오류가 발생했습니다.")
    } finally {
      setIsUploading(false)
      if (event.target) {
        event.target.value = ""
      }
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen px-4 pt-20">
        <div className="max-w-md mx-auto bg-card border border-border rounded-2xl p-5 text-sm text-red-500">
          {error || "내정보를 불러오지 못했습니다."}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-md mx-auto px-4 pt-10 pb-24 space-y-4">
        <section className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-start gap-4">
            <div className="relative">
              {profile.profile_image_url ? (
                <img
                  src={profile.profile_image_url}
                  alt="프로필 이미지"
                  className="w-20 h-20 rounded-full object-cover border border-border"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center border border-border">
                  <User className="w-9 h-9 text-muted-foreground" />
                </div>
              )}
              <button
                onClick={handleSelectImage}
                disabled={isUploading}
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md disabled:opacity-60"
                aria-label="프로필 사진 변경"
              >
                <Camera className="w-4 h-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-bold text-foreground">{profile.nickname}</h1>
              <p className="text-sm text-muted-foreground">@{profile.username}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Lv.{profile.level} · {profile.experience}/{getMaxExperience(profile.level)} XP
              </p>
            </div>
          </div>

          <div className="mt-4">
            <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${expProgress}%` }}
              />
            </div>
          </div>

          {error && (
            <p className="mt-3 text-xs text-red-500">{error}</p>
          )}
        </section>

        <section className="bg-card border border-border rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-3">활동 통계</h2>
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-muted/60 p-3 text-center">
              <p className="text-xs text-muted-foreground">완료한 할 일</p>
              <p className="text-lg font-bold text-foreground">{stats.completedTodos}</p>
            </div>
            <div className="rounded-xl bg-muted/60 p-3 text-center">
              <p className="text-xs text-muted-foreground">연속 출석</p>
              <p className="text-lg font-bold text-foreground">{stats.streakDays}일</p>
            </div>
            <div className="rounded-xl bg-muted/60 p-3 text-center">
              <p className="text-xs text-muted-foreground">획득 포인트</p>
              <p className="text-lg font-bold text-foreground">{stats.earnedPoints}</p>
            </div>
          </div>
        </section>

        <section className="bg-card border border-border rounded-2xl p-5 space-y-2">
          <h2 className="text-sm font-semibold text-foreground mb-3">설정</h2>

          <button
            onClick={handleNotificationToggle}
            className="w-full flex items-center justify-between rounded-xl px-3 py-2 hover:bg-muted transition-colors"
          >
            <span className="flex items-center gap-2 text-sm text-foreground">
              <Bell className="w-4 h-4 text-muted-foreground" />
              알림 설정
            </span>
            <span className="text-xs text-muted-foreground">
              {notificationsEnabled ? "켜짐" : "꺼짐"}
            </span>
          </button>

          <button
            onClick={handleThemeToggle}
            className="w-full flex items-center justify-between rounded-xl px-3 py-2 hover:bg-muted transition-colors"
          >
            <span className="flex items-center gap-2 text-sm text-foreground">
              {isDarkMode ? (
                <Moon className="w-4 h-4 text-muted-foreground" />
              ) : (
                <Sun className="w-4 h-4 text-muted-foreground" />
              )}
              테마 변경
            </span>
            <span className="text-xs text-muted-foreground">
              {isDarkMode ? "다크" : "라이트"}
            </span>
          </button>

          <div className="w-full flex items-center justify-between rounded-xl px-3 py-2">
            <span className="flex items-center gap-2 text-sm text-foreground">
              <Mail className="w-4 h-4 text-muted-foreground" />
              계정 정보
            </span>
            <span className="text-xs text-muted-foreground truncate max-w-[180px] text-right">
              {email || "-"}
            </span>
          </div>

          <form action={signOutUser}>
            <button
              type="submit"
              className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
            >
              <span className="flex items-center gap-2 text-sm">
                <LogOut className="w-4 h-4" />
                로그아웃
              </span>
            </button>
          </form>
        </section>

        <section className="bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Settings className="w-4 h-4" />
            <span>내정보 페이지는 계속 확장할 수 있어요.</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
            <Shield className="w-3.5 h-3.5" />
            <Trophy className="w-3.5 h-3.5" />
            <span>추가 통계/보안 설정도 연결 가능합니다.</span>
          </div>
        </section>
      </main>
    </div>
  )
}
