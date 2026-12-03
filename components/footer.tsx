"use client"

import Link from "next/link"
import Image from "next/image"
import { Facebook, Instagram, Linkedin, Youtube } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-white text-white lg:py-4 sm:py-0 lg:px-8 md:px-2">
      <div className="container bg-black rounded-[2vw] py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8  ">
          {/* Left Column */}
          <div className="flex flex-col space-y-6 order-2 md:order-1 text-center md:text-left">
            <h4 className="text-base font-medium">HELP & INFORMATION</h4>
            <Link href="/help" className="text-sm hover:underline">
              Help
            </Link>
            <div className="mt-auto">
              <p className="text-sm text-white/70">&copy; {new Date().getFullYear()} The Cultured Man</p>
            </div>
          </div>

          {/* Center Column */}
          <div className="flex flex-col items-center justify-between order-1 md:order-2 mb-8 md:mb-0">
            <div className="flex flex-col items-center">
              <div className="flex justify-center">
                <Image className="px-10 h-auto" width={200} height={100} src="/images/footer-logo.png" alt="The Cultured Man logo" />
              </div>
            </div>
            <div className="flex space-x-6 mt-8">
              <Link href="#" className="text-white hover:text-white/80">
                <Facebook className="h-5 w-5" />
                <span className="sr-only">Facebook</span>
              </Link>
              <Link href="#" className="text-white hover:text-white/80">
                <Youtube className="h-5 w-5" />
                <span className="sr-only">Youtube</span>
              </Link>
              <Link href="#" className="text-white hover:text-white/80">
                <Instagram className="h-5 w-5" />
                <span className="sr-only">Instagram</span>
              </Link>
              <Link href="#" className="text-white hover:text-white/80">
                <Linkedin className="h-5 w-5" />
                <span className="sr-only">LinkedIn</span>
              </Link>
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col items-center md:items-end space-y-6 order-3 md:order-3">
            <h4 className="text-base font-medium">MORE DETAILS</h4>
            <Link href="/about" className="text-sm hover:underline">
              About us
            </Link>
            <Link href="/contact" className="text-sm hover:underline">
              Contact Us
            </Link>
            <Link href="/privacy" className="text-sm hover:underline">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
