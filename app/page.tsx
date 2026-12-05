import { Hero } from "@/components/home/hero"
import { Ticker } from "@/components/home/ticker"
import { Statement } from "@/components/home/statement"
import { Collection } from "@/components/home/collection"
import { Angles } from "@/components/home/angles"
import { Occasions } from "@/components/home/occasions"
import { Process } from "@/components/home/process"
import { Lookbook } from "@/components/home/lookbook"
import { StylistCta } from "@/components/home/stylist-cta"

export default function Home() {
  return (
    <>
      <Hero />
      <Ticker />
      <Statement />
      <Collection />
      <Angles />
      <Occasions />
      <Process />
      <Lookbook />
      <StylistCta />
    </>
  )
}
