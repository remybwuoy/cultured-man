"use server"

import { looks, occasions, fits, type Look, type Occasion, type Fit } from "@/lib/looks"

export type StylistFormData = {
  firstName: string
  lastName: string
  height: string
  weight: string
  preferredFit: string
  occasion: string
}

export type StylistResult = {
  success: boolean
  message?: string
  fit?: Fit
  occasion?: Occasion
  recommendations?: Pick<Look, "id" | "name" | "category" | "image" | "width" | "height" | "alt" | "summary">[]
  error?: string
}

/**
 * Suggests looks from the lookbook for the chosen occasion.
 * Rule-based for now: a stand-in until a real AI stylist service is connected.
 */
export async function submitStylistForm(formData: StylistFormData): Promise<StylistResult> {
  const firstName = formData.firstName?.trim()
  const height = Number(formData.height)
  const weight = Number(formData.weight)

  if (!firstName || !formData.lastName?.trim()) return { success: false, error: "Please tell us your name." }
  if (!Number.isFinite(height) || height < 120 || height > 230) return { success: false, error: "Please enter a height between 120 and 230 cm." }
  if (!Number.isFinite(weight) || weight < 35 || weight > 250) return { success: false, error: "Please enter a weight between 35 and 250 kg." }
  if (!fits.includes(formData.preferredFit as Fit)) return { success: false, error: "Please choose a preferred fit." }
  if (!occasions.includes(formData.occasion as Occasion)) return { success: false, error: "Please choose an occasion." }

  const occasion = formData.occasion as Occasion
  const fit = formData.preferredFit as Fit

  // brief pause so the "styling" state reads as deliberate
  await new Promise((resolve) => setTimeout(resolve, 900))

  const matches = looks.filter((l) => l.occasions.includes(occasion)).slice(0, 4)

  return {
    success: true,
    occasion,
    fit,
    message: `${firstName}, here are the looks we'd start with for a ${occasion.toLowerCase()}. Each is cut to measure in a ${fit.toLowerCase()}.`,
    recommendations: matches.map(({ id, name, category, image, width, height, alt, summary }) => ({
      id,
      name,
      category,
      image,
      width,
      height,
      alt,
      summary,
    })),
  }
}
