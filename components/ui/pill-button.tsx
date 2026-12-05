"use client"

import { useRef, type ComponentPropsWithoutRef } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useMagnetic } from "@/components/motion/use-magnetic"

type Variant = "ink" | "light" | "ghost" | "ghost-light"

// Literal class names so Tailwind keeps them (it can't see dynamically built names).
const variantClass: Record<Variant, string> = {
  ink: "btn-ink",
  light: "btn-light",
  ghost: "btn-ghost",
  "ghost-light": "btn-ghost-light",
}

type BaseProps = {
  label: string
  variant?: Variant
  size?: "md" | "sm"
  magnetic?: boolean
  arrow?: boolean
  className?: string
}

type LinkProps = BaseProps & { href: string } & Omit<ComponentPropsWithoutRef<typeof Link>, "href" | "className">
type ButtonProps = BaseProps & { href?: undefined } & Omit<ComponentPropsWithoutRef<"button">, "className">

/**
 * Pill button with a rolling label: on hover the label slides up and an identical copy
 * rolls in from below. Renders a Next <Link> when `href` is given, otherwise a <button>.
 * `magnetic` adds a pointer pull on fine-pointer devices.
 */
export function PillButton(props: LinkProps | ButtonProps) {
  const { label, variant = "ink", size = "md", magnetic = false, arrow = false, className } = props
  const ref = useRef<HTMLElement>(null)
  useMagnetic(ref, 0.28, magnetic)

  const cls = cn("btn", variantClass[variant], size === "sm" && "btn-sm", className)
  const inner = (
    <span data-magnetic-inner className="inline-flex items-center gap-3">
      <span className="roll">
        <span data-text={label}>{label}</span>
      </span>
      {arrow && (
        <span className="btn-arrow" aria-hidden="true">
          <ArrowUpRight className="size-4" strokeWidth={2} />
        </span>
      )}
    </span>
  )

  if (props.href !== undefined) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { label: _l, variant: _v, size: _s, magnetic: _m, arrow: _a, className: _c, href, ...rest } = props
    return (
      <Link prefetch={false} ref={ref as React.Ref<HTMLAnchorElement>} href={href} className={cls} data-cursor="hover" {...rest}>
        {inner}
      </Link>
    )
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { label: _l, variant: _v, size: _s, magnetic: _m, arrow: _a, className: _c, href: _h, type = "button", ...rest } = props
  return (
    <button ref={ref as React.Ref<HTMLButtonElement>} type={type} className={cls} data-cursor="hover" {...rest}>
      {inner}
    </button>
  )
}
