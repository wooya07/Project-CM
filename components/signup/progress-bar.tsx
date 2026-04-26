"use client"

import { Check } from "lucide-react"

interface ProgressBarProps {
  currentStep: number
  totalSteps: number
  labels: string[]
}

export function ProgressBar({ currentStep, totalSteps, labels }: ProgressBarProps) {
  return (
    <div className="w-full mb-8 px-4">
      <div
        className="grid max-w-xs mx-auto"
        style={{ gridTemplateColumns: `repeat(${totalSteps}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: totalSteps }, (_, index) => {
          const stepNumber = index + 1
          const isCompleted = stepNumber < currentStep
          const isCurrent = stepNumber === currentStep

          return (
            <div key={stepNumber} className="relative flex flex-col items-center">
              {/* 연결선 */}
              {stepNumber < totalSteps && (
                <div className="absolute top-5 left-1/2 w-full px-5 -translate-y-1/2">
                  <div
                    className={`
                      h-1 rounded-full transition-all duration-500
                      ${isCompleted ? "bg-primary" : "bg-input"}
                    `}
                  />
                </div>
              )}

              {/* 스텝 원 */}
              <div
                className={`
                  relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm
                  transition-all duration-300 shrink-0
                  ${isCompleted
                    ? "bg-primary text-primary-foreground"
                    : isCurrent
                      ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                      : "bg-muted text-muted-foreground border-2 border-input"
                  }
                `}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5" strokeWidth={3} />
                ) : (
                  stepNumber
                )}
              </div>

              {/* 라벨 */}
              <span
                className={`
                  mt-2 text-xs font-medium transition-colors duration-300 text-center
                  ${isCurrent || isCompleted ? "text-foreground" : "text-muted-foreground"}
                `}
              >
                {labels[index]}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}