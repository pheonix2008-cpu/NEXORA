import { ArrowRight, ArrowUpRight, BrainCircuit, Check, Compass, GraduationCap, Sparkles } from 'lucide-react'

function FounderSection() {
  return <section className="founder-section" id="founder" aria-labelledby="founder-title">
    <div className="founder-inner">
      <div className="founder-visual" data-reveal="left" role="group" aria-label="Nexora's student-first approach">
        <div className="founder-visual-glow" aria-hidden="true"/>
        <svg className="founder-network" viewBox="0 0 600 500" aria-hidden="true" focusable="false">
          <path d="M25 120C125 38 183 60 248 126S384 191 568 76"/>
          <path d="M8 330C127 255 191 276 263 330S417 387 585 282"/>
          <path d="M83 47C162 157 139 240 82 318S88 426 157 482"/>
          <path d="M521 45C446 136 456 218 516 286S514 398 451 471"/>
          <circle className="founder-network-node node-one" cx="25" cy="120" r="5"/>
          <circle className="founder-network-node node-two" cx="568" cy="76" r="5"/>
          <circle className="founder-network-node node-three" cx="8" cy="330" r="5"/>
          <circle className="founder-network-node node-four" cx="585" cy="282" r="5"/>
          <circle className="founder-network-runner" cx="83" cy="99" r="4"/>
        </svg>
        <div className="founder-vision-card">
          <div className="founder-vision-top">
            <span className="founder-vision-mark"><Sparkles size={17}/></span>
            <span><strong>A clearer next step</strong><small>Guidance that starts with you</small></span>
            <span className="founder-vision-status"><i/> NEXORA</span>
          </div>
          <div className="founder-vision-message">
            <span>THE IDEA BEHIND NEXORA</span>
            <strong>AI support.<br/>Human perspective.</strong>
            <p>Personalised guidance for the choices that shape your path.</p>
          </div>
          <div className="founder-vision-steps">
            <span><i><Check size={12}/></i> Understand your goal</span>
            <span><i/> Find your next step</span>
            <span><i/> Keep moving forward</span>
          </div>
          <div className="founder-vision-footer"><span><GraduationCap size={15}/> Built around students</span><ArrowUpRight size={16}/></div>
        </div>
        <div className="founder-visual-note"><span className="founder-caption-mark"><BrainCircuit size={16}/></span><span><strong>Technology, with care</strong><small>Always student-first</small></span></div>
      </div>

      <div className="founder-copy" data-reveal="right">
        <span className="eyebrow"><span className="founder-eyebrow-dot"/> A NOTE FROM OUR FOUNDER</span>
        <h2 id="founder-title">The idea behind<br/><em>Nexora.</em></h2>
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
