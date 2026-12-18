import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { teamMembers } from './teamData'

gsap.registerPlugin(ScrollTrigger)

function TeamPage({ onNavigateHome }) {
  const gridRef = useRef(null)
  const pageRef = useRef(null)
  const heroRef = useRef(null)

  const splitName = name => name.split(' ').map((word, wordIndex, words) => (
    <span className="team-name-word" key={`${word}-${wordIndex}`} aria-hidden="true">
      {[...word].map((letter, letterIndex) => (
        <span
          className="team-name-letter"
          key={`${letter}-${letterIndex}`}
          style={{ '--team-letter-index': wordIndex * 7 + letterIndex }}
        >
          {letter}
        </span>
      ))}
      {wordIndex < words.length - 1 ? <span className="team-name-space">&nbsp;</span> : null}
    </span>
  ))

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const cards = gridRef.current ? [...gridRef.current.querySelectorAll('.team-profile')] : []
    const page = pageRef.current
    const hero = heroRef.current
    const cleanups = []

    if (page && hero && !reducedMotion) {
      const motionContext = gsap.context(() => {
        gsap.set('.team-cinematic-shutter i', { transformOrigin: 'top', scaleY: 1 })
        gsap.timeline({ defaults: { ease: 'power4.inOut' } })
          .to('.team-cinematic-shutter i', {
            scaleY: 0,
            duration: .95,
            stagger: { each: .08, from: 'start' },
          })
          .set('.team-cinematic-shutter', { display: 'none' }, '-=.05')

        const cursorGlow = page.querySelector('.team-cursor-glow')
        if (cursorGlow) {
          const glowX = gsap.quickTo(cursorGlow, 'x', { duration: .7, ease: 'power3.out' })
          const glowY = gsap.quickTo(cursorGlow, 'y', { duration: .7, ease: 'power3.out' })
          const handleCursor = event => {
            glowX(event.clientX)
            glowY(event.clientY)
            cursorGlow.classList.add('is-active')
          }
          const handleCursorLeave = () => cursorGlow.classList.remove('is-active')
          page.addEventListener('pointermove', handleCursor)
          document.documentElement.addEventListener('pointerleave', handleCursorLeave)
          cleanups.push(() => {
            page.removeEventListener('pointermove', handleCursor)
            document.documentElement.removeEventListener('pointerleave', handleCursorLeave)
          })
        }

        gsap.timeline({ defaults: { ease: 'expo.out' } })
          .from('.team-back-link', { y: -18, opacity: 0, duration: .65, delay: .12 })
          .from('.team-kicker', { y: 12, opacity: 0, duration: .55 }, '-=.38')
          .from('.team-hero h1 span', { yPercent: 115, rotateX: -24, opacity: 0, duration: 1.05 }, '-=.32')
          .from('.team-hero h1 em', { yPercent: 115, rotateX: -24, opacity: 0, duration: 1.05 }, '-=.82')
          .from('.team-subtitle', { y: 28, opacity: 0, filter: 'blur(7px)', duration: .75 }, '-=.62')
          .from('.team-description', { y: 20, opacity: 0, filter: 'blur(5px)', duration: .7 }, '-=.48')
          .from('.team-hero-rule', { scaleX: 0, opacity: 0, transformOrigin: 'right', duration: .85 }, '-=.5')

        gsap.to('.team-hero-orbit', {
          rotation: 22,
          y: 46,
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.2,
          },
        })

        gsap.to('.team-hero h1', {
          y: 72,
          opacity: .15,
          scale: .94,
          filter: 'blur(5px)',
          scrollTrigger: {
            trigger: hero,
            start: 'bottom 75%',
            end: 'bottom top',
            scrub: 1,
          },
        })

        cards.forEach((card, index) => {
          const cardContent = card.querySelector('.team-profile-content')
          const surface = card.querySelector('.team-profile-surface')
          const letters = card.querySelectorAll('.team-name-letter')
          const designation = card.querySelector('.team-profile-designation')
          const introduction = card.querySelector('.team-profile-introduction')
          const indexMark = card.querySelector('.team-profile-index')
          const direction = index % 2 === 0 ? -1 : 1

          gsap.set(card, { transformPerspective: 1600, transformOrigin: 'center' })
          gsap.timeline({
            scrollTrigger: {
              trigger: card,
              start: 'top 84%',
              end: 'top 38%',
              scrub: 1.15,
            },
          })
            .fromTo(card, {
              y: 110,
              x: direction * 38,
              rotationX: direction * 10,
              rotationY: direction * 5,
              scale: .88,
              opacity: 0,
              filter: 'saturate(.35) brightness(.55)',
            }, {
              y: 0,
              x: 0,
              rotationX: 0,
              rotationY: 0,
              scale: 1,
              opacity: 1,
              filter: 'saturate(1) brightness(1)',
              duration: 1,
              ease: 'expo.out',
            })

          gsap.fromTo(letters, {
            yPercent: 120,
            rotateX: -70,
            opacity: 0,
          }, {
            yPercent: 0,
            rotateX: 0,
            opacity: 1,
            duration: .9,
            stagger: .035,
            ease: 'back.out(1.25)',
            scrollTrigger: {
              trigger: card,
              start: 'top 76%',
              once: true,
            },
          })

          gsap.fromTo([designation, introduction, indexMark], {
            y: 24,
            opacity: 0,
          }, {
            y: 0,
            opacity: 1,
            duration: .75,
            stagger: .11,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 72%',
              once: true,
            },
          })

          gsap.to(cardContent, {
            y: -18,
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          })

          gsap.to(surface, {
            y: 18,
            scale: 1.08,
            rotation: index % 2 === 0 ? 2 : -2,
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          })

          const handleMove = event => {
            const rect = card.getBoundingClientRect()
            const x = (event.clientX - rect.left) / rect.width - .5
            const y = (event.clientY - rect.top) / rect.height - .5
            gsap.to(card, {
              rotationY: x * 7,
              rotationX: y * -5,
              y: -10,
              duration: .55,
              ease: 'power3.out',
              overwrite: 'auto',
            })
            gsap.to(cardContent, {
              x: x * 8,
              y: y * 5 - 18,
              duration: .55,
              ease: 'power3.out',
              overwrite: 'auto',
            })
          }
          const handleLeave = () => {
            gsap.to(card, {
              rotationY: 0,
              rotationX: 0,
              y: 0,
              duration: .8,
              ease: 'expo.out',
            })
            gsap.to(cardContent, {
              x: 0,
              y: 0,
              duration: .8,
              ease: 'expo.out',
            })
          }
          card.addEventListener('pointermove', handleMove)
          card.addEventListener('pointerleave', handleLeave)
          cleanups.push(() => {
            card.removeEventListener('pointermove', handleMove)
            card.removeEventListener('pointerleave', handleLeave)
          })
        })

        gsap.to('.team-grid-section', {
          y: -35,
          scrollTrigger: {
            trigger: '.team-grid-section',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        })

        gsap.timeline({
          scrollTrigger: {
            trigger: '.team-closing',
            start: 'top 78%',
            once: true,
          },
        })
          .from('.team-closing p', { y: 24, opacity: 0, letterSpacing: '.32em', duration: .75, ease: 'power3.out' })
          .from('.team-closing h2', { y: 70, scale: .92, opacity: 0, filter: 'blur(10px)', duration: 1.1, ease: 'expo.out' }, '-=.45')
          .from('.team-closing a', { y: 18, opacity: 0, duration: .65, ease: 'power3.out' }, '-=.5')
          .from('.team-closing-orbit', { scale: .4, rotation: -40, opacity: 0, duration: 1.4, ease: 'expo.out' }, '-=.95')
      }, page)

      cleanups.push(() => motionContext.revert())
    }

    if (reducedMotion || !('IntersectionObserver' in window)) {
      cards.forEach(card => card.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.14, rootMargin: '0px 0px -7%' })

    cards.forEach(card => observer.observe(card))
    const finePointer = window.matchMedia('(pointer: fine)').matches
    let scrollFrame = 0
    const handleScroll = () => {
      if (scrollFrame) return
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0
        const page = pageRef.current
        if (!page) return
        const top = page.getBoundingClientRect().top
        const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        const progress = Math.min(1, Math.max(0, -top / scrollable))
        page.style.setProperty('--team-scroll-progress', `${(progress * 100).toFixed(2)}%`)
        if (!reducedMotion) {
          page.style.setProperty('--team-hero-scroll', `${Math.min(120, Math.max(0, -top * .12)).toFixed(2)}px`)
          page.style.setProperty('--team-grid-scroll', `${Math.min(26, Math.max(0, -top * .018)).toFixed(2)}px`)
        }
      })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    cleanups.push(() => window.removeEventListener('scroll', handleScroll))

    if (finePointer && hero && !reducedMotion) {
      const handleHeroMove = event => {
        const rect = hero.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - .5
        const y = (event.clientY - rect.top) / rect.height - .5
        hero.style.setProperty('--team-orbit-x', `${(x * 18).toFixed(2)}px`)
        hero.style.setProperty('--team-orbit-y', `${(y * 14).toFixed(2)}px`)
      }
      const handleHeroLeave = () => {
        hero.style.setProperty('--team-orbit-x', '0px')
        hero.style.setProperty('--team-orbit-y', '0px')
      }
      hero.addEventListener('pointermove', handleHeroMove)
      hero.addEventListener('pointerleave', handleHeroLeave)
      cleanups.push(() => {
        hero.removeEventListener('pointermove', handleHeroMove)
        hero.removeEventListener('pointerleave', handleHeroLeave)
      })
    }

    return () => {
      observer.disconnect()
      cleanups.forEach(cleanup => cleanup())
    }
  }, [])

  return (
    <main className="team-page" id="main-content" ref={pageRef}>
      <div className="team-cinematic-shutter" aria-hidden="true"><i/><i/><i/></div>
      <div className="team-cinematic-grain" aria-hidden="true"/>
      <div className="team-cursor-glow" aria-hidden="true"/>
      <div className="team-scroll-progress" aria-hidden="true"><span/></div>
      <section className="team-hero" aria-labelledby="team-page-title" ref={heroRef}>
        <div className="team-hero-orbit" aria-hidden="true"><i/><i/><i/><span/></div>
        <a className="team-back-link" href="/" onClick={onNavigateHome}>
          <ArrowLeft size={16}/> Back to Nexora
        </a>
        <span className="team-kicker"><i/> THE PEOPLE BEHIND NEXORA</span>
        <h1 id="team-page-title">
          <span>Meet the Team</span>
          <em>Behind Nexora</em>
        </h1>
        <p className="team-subtitle">One vision. One mission. Six individuals working together to shape the future of learning.</p>
        <p className="team-description">Get to know the people behind Nexora — the minds bringing together technology, creativity, strategy and dedication to turn our vision into reality.</p>
        <div className="team-hero-rule" aria-hidden="true"><span/><b>06</b></div>
      </section>

      <section className="team-grid-section" aria-label="Nexora core team">
        <div className="team-grid" ref={gridRef}>
          {teamMembers.map((member, index) => (
            <article className={`team-profile team-profile-${member.motion}`} key={member.name} style={{ '--team-card-index': index }}>
              <div className="team-profile-surface" aria-hidden="true"/>
              <div className="team-profile-flux" aria-hidden="true"><i/><i/><i/></div>
              <div className="team-profile-index" aria-hidden="true">
                <span>{String(index + 1).padStart(2, '0')}</span>
                <i/>
              </div>
              <div className="team-profile-content">
                <h2><span className="team-profile-name"><span className="team-profile-name-inner">{splitName(member.name)}</span></span></h2>
                <p className="team-profile-designation">{member.designation}</p>
                <p className="team-profile-introduction">{member.introduction}</p>
              </div>
              <ArrowUpRight className="team-profile-arrow" size={19} aria-hidden="true"/>
            </article>
          ))}
        </div>
      </section>

      <section className="team-closing" aria-label="Nexora team vision">
        <div className="team-closing-orbit" aria-hidden="true"><i/><i/><i/><i/><span/></div>
        <p>Six minds. One mission.</p>
        <h2>Building the future of learning.</h2>
        <a href="/" onClick={onNavigateHome}>Back to Nexora <ArrowLeft size={16}/></a>
      </section>
    </main>
  )
}

export default TeamPage
