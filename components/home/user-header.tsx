"use client"

import { User } from "lucide-react"

interface UserHeaderProps {
  nickname: string
  level: number
  experience: number
  maxExperience: number
  profileImageUrl?: string | null
}

export function UserHeader({ 
  nickname, 
  level, 
  experience, 
  maxExperience, 
  profileImageUrl 
}: UserHeaderProps) {
  const expPercentage = Math.min((experience / maxExperience) * 100, 100)

  return (
    <div className="bg-card rounded-2xl p-5 shadow-sm border border-border">
      <div className="flex items-center gap-4">
        {/* 프로필 이미지 */}
        <div className="relative">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center overflow-hidden border-2 border-primary/20">
            {profileImageUrl ? (
              <img 
                src={profileImageUrl} 
                alt={nickname} 
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-8 h-8 text-muted-foreground" />
            )}
          </div>
          <div className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded-full">
            Lv.{level}
          </div>
        </div>

        {/* 유저 정보 */}
        <div className="flex-1">
          <h2 className="text-lg font-bold text-foreground mb-1">
            {nickname}님, 반가워요!
          </h2>
          
          {/* 경험치 바 */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>경험치</span>
              <span>{experience} / {maxExperience} XP</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full transition-all duration-500"
                style={{ width: `${expPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
