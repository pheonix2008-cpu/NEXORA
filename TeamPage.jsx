import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { teamMembers } from './teamData'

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
    const cleanups = []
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

    const hero = heroRef.current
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

    if (finePointer && !reducedMotion) {
      cards.forEach(card => {
        const handleMove = event => {
          const rect = card.getBoundingClientRect()
          const x = (event.clientX - rect.left) / rect.width - .5
          const y = (event.clientY - rect.top) / rect.height - .5
          card.style.setProperty('--team-tilt-x', `${(-y * 2.8).toFixed(2)}deg`)
          card.style.setProperty('--team-tilt-y', `${(x * 3.6).toFixed(2)}deg`)
          card.style.setProperty('--team-glow-x', `${((x + .5) * 100).toFixed(1)}%`)
          card.style.setProperty('--team-glow-y', `${((y + .5) * 100).toFixed(1)}%`)
        }
        const handleLeave = () => {
          card.style.setProperty('--team-tilt-x', '0deg')
          card.style.setProperty('--team-tilt-y', '0deg')
          card.style.setProperty('--team-glow-x', '50%')
          card.style.setProperty('--team-glow-y', '50%')
        }
        card.addEventListener('pointermove', handleMove)
        card.addEventListener('pointerleave', handleLeave)
        cleanups.push(() => {
          card.removeEventListener('pointermove', handleMove)
          card.removeEventListener('pointerleave', handleLeave)
        })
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
    </main>
  )
}

export default TeamPage
