"use client"

import { PageLayout } from "@/components/page-layout"
import { OutfitCard } from "@/components/outfit-card"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"

// Sample outfit data
const outfits = [
  { id: "navy-suit", image: "/images/suit-navy.png", alt: "Man in a navy suit" },
  { id: "gray-tie", image: "/images/suit-gray-tie.png", alt: "Man in a gray suit and tie" },
  { id: "light-gray", image: "/images/suit-light-gray.png", alt: "Man in a light gray suit" },
  { id: "beige-suit", image: "/images/hero-beige-suit.png", alt: "Man in a beige suit" },
  { id: "suit-1", image: "/images/suit1.png", alt: "Tailored suit" },
  { id: "suit-2", image: "/images/suit2.png", alt: "Tailored suit" },
]

export default function AIRecommendationsPage() {
  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center mb-8">
          <Link href="/ai-stylist">
            <motion.div whileHover={{ x: -5 }} whileTap={{ scale: 0.95 }} className="flex items-center text-black">
              <ArrowLeft className="h-5 w-5 mr-2" />
            </motion.div>
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold text-center flex-1">AI Recommendations</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16 mb-16">
          {outfits.map((outfit, index) => (
            <OutfitCard key={outfit.id} image={outfit.image} alt={outfit.alt} id={outfit.id} delay={index * 0.1} />
          ))}
        </div>
      </div>
    </PageLayout>
  )
}
