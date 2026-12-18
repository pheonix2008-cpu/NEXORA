import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { teamMembers } from './teamData'

function TeamPage({ onNavigateHome }) {
  const gridRef = useRef(null)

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
    <main className="team-page" id="main-content">
      <section className="team-hero" aria-labelledby="team-page-title">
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
                <h2><span className="team-profile-name"><span>{member.name}</span></span></h2>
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
