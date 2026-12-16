import { ArrowRight, BrainCircuit, Compass, GraduationCap, Sparkles } from 'lucide-react'

function FounderSection() {
  return <section className="founder-section" id="founder" aria-labelledby="founder-title">
    <div className="founder-inner">
      <div className="founder-portrait-wrap" data-reveal="left">
        <div className="founder-portrait-orbit" aria-hidden="true"/>
        <div className="founder-portrait">
          <img src="/kaustubh-rathi.png" alt="Kaustubh Rathi, Founder and CEO of Nexora"/>
          <div className="founder-photo-caption">
            <span className="founder-caption-mark"><Sparkles size={16}/></span>
            <span><strong>Built around students</strong><small>Technology with a human point of view</small></span>
          </div>
        </div>
        <div className="founder-photo-index" aria-hidden="true"><span>THE PERSON</span><strong>BEHIND NEXORA</strong></div>
      </div>

      <div className="founder-copy" data-reveal="right">
        <span className="eyebrow"><span className="founder-eyebrow-dot"/> A NOTE FROM OUR FOUNDER</span>
        <h2 id="founder-title">Meet the person<br/>behind <em>Nexora.</em></h2>
        <div className="founder-identity">
          <h3>Kaustubh Rathi</h3>
          <span>Founder &amp; CEO, Nexora</span>
        </div>
        <p className="founder-intro">I’m a young entrepreneur, engineering student, and technology enthusiast drawn to the ways AI and software can make learning more personal and useful.</p>
        <p className="founder-body">I started Nexora with a simple purpose: quality academic guidance and meaningful mentorship should be easier to access for every student preparing for competitive engineering entrance examinations. Students deserve support that helps them understand their options and make informed decisions—not more noise or one-size-fits-all advice.</p>
        <p className="founder-body">My vision is to bring thoughtful AI support and human mentorship together: technology can help students find clarity in the moment, while people bring the context, care, and perspective that important academic choices need.</p>
        <div className="founder-principles" aria-label="Nexora founder's principles">
          <span><BrainCircuit size={17}/> Useful technology</span>
          <span><Compass size={17}/> Informed choices</span>
          <span><GraduationCap size={17}/> Student-first access</span>
        </div>
        <a className="founder-link" href="#approach">Explore our approach <ArrowRight size={16}/></a>
        <div className="founder-signoff">
          <img src="/kaustubh-rathi-signature.png" alt="Kaustubh Rathi's signature"/>
          <span>Kaustubh Rathi</span>
        </div>
      </div>
    </div>
  </section>
}

export default FounderSection
