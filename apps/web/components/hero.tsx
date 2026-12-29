'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { BlurFade } from '@tawny/ui/components/blur-fade'
import { ShimmerButton } from '@tawny/ui/components/shimmer-button'
import { WordRotate } from '@tawny/ui/components/word-rotate'
import { withBasePath } from '@/lib/base-path'

const paperTexture = `url('${withBasePath('/images/paper-texture.png')}')`

export function Hero() {
  return (
    <section className="relative flex flex-col items-center justify-center overflow-hidden px-0 pt-0 pb-0 lg:overflow-visible lg:px-3 lg:pt-24 lg:pb-16">
      {/* Full-bleed paper texture background on mobile; desktop uses the mat frame below instead */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center lg:hidden"
        style={{ backgroundImage: paperTexture }}
      />

      {/* Aged-paper mat framing the card on larger screens, like a matted print */}
      <div
        className="relative w-full lg:mx-auto lg:max-w-6xl lg:rounded-[28px] lg:bg-cover lg:bg-center lg:p-5 lg:shadow-[0_40px_100px_-30px_rgba(0,0,0,0.25)] dark:lg:shadow-[0_40px_100px_-30px_rgba(0,0,0,0.7)]"
        style={{ backgroundImage: paperTexture }}
      >
        <div className="relative flex min-h-svh w-full flex-col overflow-hidden bg-background/45 lg:h-160 lg:min-h-0 lg:rounded-[20px] lg:bg-background dark:bg-background/55 dark:lg:bg-background">
          {/* Paper grain on the card — light mobile only, so texture stays visible through the wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-60 mix-blend-multiply dark:hidden lg:hidden"
            style={{ backgroundImage: paperTexture }}
          />

          {/* Layered background glow, warmed with tawny */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-70 dark:opacity-100"
            style={{
              background:
                'radial-gradient(ellipse 80% 70% at 15% 10%, rgba(198,144,92,0.32) 0%, transparent 65%), radial-gradient(ellipse 70% 55% at 88% 78%, rgba(198,144,92,0.22) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 50% 50%, rgba(198,144,92,0.08) 0%, transparent 70%)',
            }}
          />

          {/* Text legibility scrim — lighter wash in light so paper shows; dark keeps stronger contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-b from-background/10 via-background/35 to-background/55 dark:from-background/25 dark:via-background/65 dark:to-background/80 lg:from-transparent lg:via-transparent lg:to-transparent"
          />

          {/* Subtle grid lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.04] dark:opacity-[0.025]"
            style={{
              backgroundImage:
                'linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />

          {/* Main row: text column, with the owl graphic as an atmospheric layer */}
          <div className="relative z-10 flex flex-1">
            {/* Owl-head progression graphic — behind the copy on mobile, right column on desktop */}
            <div className="absolute inset-0 opacity-15 dark:opacity-20 lg:inset-y-0 lg:left-auto lg:right-0 lg:w-[48%] lg:px-2 lg:py-4 lg:opacity-90 dark:lg:opacity-100">
              <Image
                src="/images/hero-owl-progression.png"
                alt="Four owl-head silhouettes rendered in increasing abstraction, from a solid shape to a dot pattern, wireframe mesh, and scattered particles"
                fill
                className="object-cover object-[72%_38%] lg:object-contain"
                priority
              />
            </div>

            {/* Text column */}
            <div className="relative z-10 flex w-full flex-col justify-center px-6 py-14 sm:px-10 md:px-12 lg:w-[56%] lg:px-14 lg:py-0">
              <BlurFade delay={0.1} duration={0.55}>
                <h1 className="text-balance font-serif text-4xl leading-[1.05] tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-4xl xl:text-5xl">
                  Designs that make
                  <br />
                  your{' '}
                  <WordRotate
                    words={['projects', 'product', 'startup', 'portfolio']}
                    className="italic text-tawny"
                    duration={2400}
                  />{' '}
                  ship.
                </h1>
              </BlurFade>

              <BlurFade delay={0.22} duration={0.5}>
                <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-muted-foreground md:mt-6 md:text-lg">
                  A curated collection of premium web templates and reusable UI
                  components. Free to explore, ready to ship.
                </p>
              </BlurFade>

              <BlurFade delay={0.34} duration={0.5}>
                <div className="mt-8 flex w-full flex-col items-start gap-3 sm:mt-10 sm:flex-row sm:items-center">
                  <Link href="/designs" className="w-full max-w-xs sm:w-auto sm:max-w-none">
                    <ShimmerButton
                      background="var(--tawny)"
                      shimmerColor="rgba(255,255,255,0.35)"
                      className="w-full px-6 py-3 text-base font-medium text-tawny-foreground! sm:w-auto sm:px-5 sm:py-2.5 sm:text-sm"
                    >
                      Browse Designs
                      <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                    </ShimmerButton>
                  </Link>
                  <Link
                    href="/components"
                    className="inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-base font-medium text-foreground transition-colors hover:border-tawny/50 sm:inline-flex sm:w-auto sm:max-w-none sm:px-5 sm:py-2.5 sm:text-sm"
                  >
                    View Components
                    <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              </BlurFade>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
