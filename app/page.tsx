import { Footer } from '@/components/Footer'
import { Hero } from '@/components/Hero'
import { Navbar } from '@/components/Navbar'
import { SocialProof } from '@/components/SocialProof'

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="overflow-hidden">
        <Hero />
        <SocialProof />
      </main>
      <Footer />
    </>
  )
}
