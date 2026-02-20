import * as React from "react"
import { cn } from "@/lib/utils"

const Spinner = React.forwardRef(({ className = '', size = 'default', ...props }, ref) => {
  const sizeClass = size === 'sm' ? 'spinner-sm' : 'spinner'
  
  return (
    <div
      ref={ref}
      className={`${sizeClass} ${className}`}
      {...props}
    />
  )
})
Spinner.displayName = "Spinner"

export { Spinner }
