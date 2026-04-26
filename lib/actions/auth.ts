"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

interface SignupFormData {
  email: string
  password: string
  nickname: string
  selectedCharacter: number
  department: string
  grade: string
  studentIdImage: File | null
}

interface SignupResult {
  success: boolean
  error?: string
  userId?: string
}

interface LoginResult {
  success: boolean
  error?: string
  userId?: string
}

export async function signUpUser(
  formData: SignupFormData
): Promise<SignupResult> {
  try {
    const supabase = await createClient()
    const trimmedNickname = formData.nickname.trim()
    const emailLocalPart = formData.email.split("@")[0]?.toLowerCase() || "user"
    const generatedUsername = emailLocalPart.replace(/[^a-z0-9_]/g, "_").slice(0, 16)

    // 1. Supabase Auth에 사용자 생성
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: formData.email, // 사용자가 입력한 이메일
      password: formData.password,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
        data: {
          username: generatedUsername || undefined,
          nickname: trimmedNickname,
          selected_character: formData.selectedCharacter,
          verification_status: formData.department ? "pending" : "skipped",
          department: formData.department,
          grade: formData.grade,
        },
      },
    })

    if (authError) {
      console.error("Auth error:", authError)
      return {
        success: false,
        error: authError.message || "회원가입 중 오류가 발생했습니다",
      }
    }

    if (!authData.user) {
      return {
        success: false,
        error: "사용자 생성에 실패했습니다",
      }
    }

    // 2. 학생증 이미지 업로드 (있는 경우)
    let studentIdImageUrl: string | null = null
    if (formData.studentIdImage) {
      try {
        const fileName = `student-id-${authData.user.id}-${Date.now()}.jpg`
        const { error: uploadError } = await supabase.storage
          .from("student-verifications")
          .upload(`student-ids/${fileName}`, formData.studentIdImage)

        if (uploadError) {
          console.error("Upload error:", uploadError)
          // 이미지 업로드 실패해도 계속 진행
        } else {
          const {
            data: { publicUrl },
          } = supabase.storage
            .from("student-verifications")
            .getPublicUrl(`student-ids/${fileName}`)
          studentIdImageUrl = publicUrl
        }
      } catch (uploadErr) {
        console.error("Image upload failed:", uploadErr)
        // 계속 진행
      }
    }

    // 3. 프로필에 학생증 URL 업데이트 (필요시)
    if (studentIdImageUrl) {
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          student_id_image_url: studentIdImageUrl,
        })
        .eq("id", authData.user.id)

      if (updateError) {
        console.error("Profile update error:", updateError)
        // 프로필 업데이트 실패해도 계속 진행
      }
    }

    // 4. 회원가입 직후 자동 로그인 처리
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: formData.email,
      password: formData.password,
    })

    if (signInError) {
      console.error("Auto sign-in error:", signInError)
      // 자동 로그인 실패해도 회원가입은 성공
    }

    return {
      success: true,
      userId: authData.user.id,
    }
  } catch (error) {
    console.error("Signup error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "회원가입 중 오류가 발생했습니다",
    }
  }
}

export async function signOutUser() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/")
}

// 로그인
export async function signInUser(
  email: string,
  password: string
): Promise<LoginResult> {
  try {
    const supabase = await createClient()
    const normalizedEmail = email.trim().toLowerCase()

    // Supabase Auth로 로그인
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    })

    if (error) {
      console.error("Login error:", error)

      if (error.message === "Invalid login credentials") {
        return {
          success: false,
          error: "이메일 또는 비밀번호가 올바르지 않습니다",
        }
      }

      if (error.message === "Email not confirmed") {
        return {
          success: false,
          error: "이메일 인증 후 로그인할 수 있습니다",
        }
      }

      return {
        success: false,
        error: error.message || "로그인에 실패했습니다",
      }
    }

    if (!data.user) {
      return {
        success: false,
        error: "로그인에 실패했습니다",
      }
    }

    return {
      success: true,
      userId: data.user.id,
    }
  } catch (error) {
    console.error("Sign in error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "로그인 중 오류가 발생했습니다",
    }
  }
}
