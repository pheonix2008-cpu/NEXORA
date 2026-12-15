import {
  ArrowUpRight,
  Award,
  BrainCircuit,
  Check,
  ClipboardCheck,
  HeartHandshake,
  LockKeyhole,
  MessageCircle,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { contactInfo } from './contactInfo'

const laws = [
  {
    number: 'LAW 01',
    title: 'Merit & reward',
    summary: 'Excellence deserves recognition. Nexora will recognise the three highest-ranked eligible students overall.',
    Icon: Award,
    points: [
      'The ranking method, eligible assessment components, verification process, tie-break procedure, and reward payment timeline will be published before evaluation begins.',
      'Rewards depend on eligibility and verification. Scoring rules will not be changed retrospectively.',
    ],
  },
  {
    number: 'LAW 02',
    title: 'Zero tolerance for harassment',
    summary: 'Nexora is committed to a respectful, harassment-free environment.',
    Icon: ShieldAlert,
    points: [
      'Harassment, bullying, stalking, threats, intimidation, discrimination, and repeated unwanted conduct are prohibited.',
      'Reports will be handled discreetly and assessed fairly, with an opportunity for relevant people to provide information.',
      'Established violations may result in restricted access or removal, subject to applicable law and record-retention requirements.',
      'Possible criminal conduct or immediate safety risks may be referred to appropriate authorities.',
    ],
  },
  {
    number: 'LAW 03',
    title: 'Women’s safety & privacy',
    summary: 'Every woman has the right to participate without unwanted personal attention, pressure, or intrusion.',
    Icon: HeartHandshake,
    points: [
      'No participant may pressure a woman to share personal contact details, a home address, photographs, social accounts, or other private information.',
      'Personal information may be requested only when genuinely necessary for a legitimate programme purpose, with a clear explanation and appropriate consent.',
      'Coercion, sexual harassment, or improper attempts to obtain private information may result in suspension or removal after review.',
      'The same privacy and anti-harassment protections apply to every participant, regardless of gender.',
    ],
  },
  {
    number: 'LAW 04',
    title: 'AI supervision & human intervention',
    summary: 'AI tools support learning and guidance; they do not replace human judgement or care.',
    Icon: BrainCircuit,
    points: [
      'Relevant AI monitoring and data practices should be clearly explained to users.',
      'When a conversation raises a significant safety concern or needs sensitive human judgement, Nexora may pause automation and refer it to an authorised human contact.',
      'Any human intervention should be proportionate, discreet, and limited to people who need the information to provide support.',
      'AI is not an emergency service, therapist, or substitute for professional help.',
    ],
  },
]

const conductRules = [
  'Provide accurate information; do not falsify academic records, identity details, or achievements.',
  'Treat students, mentors, staff, and other participants with respect.',
  'Do not harass, bully, discriminate, threaten, or make unwanted personal contact.',
  'Respect privacy. Do not share another person’s personal information, screenshots, or conversations without permission, except where legally required or necessary for a serious safety concern.',
  'Use Nexora resources, AI tools, and communication channels for their intended purposes.',
  'Follow programme deadlines, assessment instructions, and published eligibility rules.',
  'Report safety concerns or suspected misconduct through the designated channel.',
]

const mentorRules = [
  'Maintain professional boundaries and communicate through approved channels.',
  'Do not request unnecessary personal information or use student information for personal purposes.',
  'Do not make unauthorised promises about rewards, admissions, results, or services.',
  'Escalate serious safeguarding concerns promptly to the designated Nexora lead.',
]

const privacyRules = [
  'Collect only information reasonably necessary to operate programmes, provide support, verify eligibility, or meet legal obligations.',
  'Tell students why information is collected, how it will be used, who may access it, and how to raise a privacy concern.',
  'Limit access to student records to authorised people with a legitimate need.',
  'Take reasonable steps to protect records from unauthorised access, disclosure, alteration, or loss.',
  'Do not sell information. Sharing with service providers or authorities must have a legitimate basis and appropriate safeguards.',
  'Students should not send passwords, payment PINs, or unnecessary sensitive information through chat.',
]

const evaluationRules = [
  'Evaluation criteria must be relevant to the programme and communicated in advance.',
  'All eligible students must be assessed using the same published method.',
  'Plagiarism, impersonation, fabricated scores, collusion, or manipulation of assessment records may lead to disqualification or disciplinary action.',
  'Students should have a reasonable channel and timeframe to request a review of a suspected evaluation error.',
  'Conflicts of interest should be disclosed and managed so ranking decisions remain impartial.',
]

function PolicyList({ items }) {
  return <ul className="promise-detail-list">{items.map(item => <li key={item}><Check size={16}/><span>{item}</span></li>)}</ul>
}

function PolicySection({ id, number, title, icon: Icon, children }) {
  return <section className="promise-detail-section" id={id} data-reveal>
    <div className="promise-detail-heading">
      <span className="promise-detail-icon"><Icon size={21}/></span>
      <div><span className="promise-section-number">{number}</span><h2>{title}</h2></div>
    </div>
    {children}
  </section>
}

function PromisesPage({ promises }) {
  return <section className="promises-page" id="promises" data-parallax-section>
    <div className="promises-hero" data-parallax-section>
      <div className="promises-hero-content" data-reveal="left" data-parallax-layer="0.022">
        <img className="promises-brand-logo" src="/nexora-logo.png?v=5" alt="Nexora — Learn, Prepare, Achieve"/>
        <a className="promises-back-link" href="#"><span>←</span> Back to Nexora</a>
        <span className="promises-kicker"><ShieldCheck size={14}/> PUBLIC COMMITMENT &amp; CODE OF CONDUCT</span>
        <h1>Your journey.<br/><em>Our commitment.</em></h1>
        <p>The foundation of how Nexora serves students, protects its community, recognises achievement, and uses technology responsibly.</p>
        <div className="promises-audience"><Users size={17}/><span>A clear standard for every student, mentor, representative, and person working with Nexora.</span></div>
      </div>
      <div className="promises-hero-art" data-reveal="right" data-tilt data-parallax-layer="-0.027" aria-hidden="true">
        <div className="promises-art-orbit orbit-outer"/>
        <div className="promises-art-orbit orbit-inner"/>
        <div className="promises-art-medallion"><ShieldCheck size={88}/><span>MERIT · RESPECT<br/>SAFETY · RESPONSIBILITY</span></div>
        <span className="promises-art-star star-top">✳</span>
        <span className="promises-art-star star-side">✦</span>
      </div>
    </div>

    <nav className="promises-toc" aria-label="On this page" data-reveal>
      <a href="#promise-purpose">Purpose</a>
      <a href="#fundamental-laws">Four laws</a>
      <a href="#student-promises">Student promises</a>
      <a href="#code-of-conduct">Code of conduct</a>
      <a href="#safety-reports">Safety &amp; reports</a>
      <a href="#privacy-policy">Privacy</a>
      <a href="#ai-review">AI &amp; human review</a>
      <a href="#fees-rewards">Fees &amp; rewards</a>
      <a href="#fair-evaluation">Fair evaluation</a>
      <a href="#policy-updates">Administration</a>
    </nav>

    <div className="promises-document">
      <PolicySection id="promise-purpose" number="01" title="Our purpose" icon={ClipboardCheck}>
        <p className="promise-section-copy">Nexora exists to help students make informed academic and career decisions through guidance, useful resources, and responsible support. We aim to create an environment where effort is recognised, people are treated with dignity, personal information is respected, and technology is used with care.</p>
        <div className="promise-purpose-cards">
          <article><strong>Our standard</strong><p>We will be honest about what we can provide, transparent about programme conditions, and accountable when something goes wrong.</p></article>
          <article><strong>Who this applies to</strong><p>These commitments apply to enrolled students, mentors, team members, representatives, and other participants in Nexora programmes and communication channels.</p></article>
        </div>
      </PolicySection>

      <PolicySection id="fundamental-laws" number="02" title="The four fundamental laws" icon={Scale}>
        <p className="promise-section-copy">These are Nexora’s non-negotiable standards.</p>
        <div className="promise-law-grid">{laws.map(({ number, title, summary, Icon, points }) => <article className="promise-law-card" key={number}>
          <div className="promise-law-title"><span><Icon size={20}/></span><div><small>{number}</small><h3>{title}</h3></div></div>
          <p>{summary}</p>
          <PolicyList items={points}/>
        </article>)}</div>
        <div className="promise-reward-table-wrap">
          <table className="promise-reward-table">
            <caption>Overall eligible position and performance reward</caption>
            <thead><tr><th scope="col">Overall position</th><th scope="col">Reward</th></tr></thead>
            <tbody>
              <tr><th scope="row">1st</th><td><strong>200%</strong> of eligible programme fee</td></tr>
              <tr><th scope="row">2nd</th><td><strong>100%</strong> of eligible programme fee</td></tr>
              <tr><th scope="row">3rd</th><td><strong>50%</strong> of eligible programme fee</td></tr>
            </tbody>
          </table>
          <p className="promise-table-note">Rewards are conditional on published eligibility and verification rules. The eligible fee, calculation base, assessment method, tie-breaks, and payout date must be communicated before the cohort begins.</p>
        </div>
      </PolicySection>

      <PolicySection id="student-promises" number="03" title="Our promises to students" icon={HeartHandshake}>
        <p className="promise-section-copy">What students should be able to expect from every Nexora interaction.</p>
        <ol className="promise-student-list">{promises.map((promise, index) => <li key={`${promise}-${index}`}><span>{String(index + 1).padStart(2, '0')}</span><p>{promise}</p></li>)}</ol>
      </PolicySection>

      <PolicySection id="code-of-conduct" number="04" title="Student & mentor code of conduct" icon={Users}>
        <p className="promise-section-copy">Every participant is expected to:</p>
        <PolicyList items={conductRules}/>
        <div className="promise-mentor-callout"><span className="promise-detail-icon"><MessageCircle size={20}/></span><div><h3>Additional responsibilities for mentors and representatives</h3><PolicyList items={mentorRules}/></div></div>
      </PolicySection>

      <PolicySection id="safety-reports" number="05" title="Safety, complaints & enforcement" icon={ShieldAlert}>
        <div className="promise-response-grid">
          <article><h3>How to raise a concern</h3><p>Contact Nexora’s designated contact using the details below. A report should include what happened, when it happened, the people involved (if known), and relevant evidence. Avoid sharing sensitive details publicly or in group chats.</p><div className="promise-contact-card"><strong>{contactInfo.name}</strong><a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a><a href={`tel:${contactInfo.phoneLink}`}>{contactInfo.phone}</a></div></article>
          <article><h3>How Nexora will respond</h3><p>Nexora will acknowledge reports where contact details are available, assess immediate safety needs, restrict access where reasonably necessary, and review relevant information fairly.</p></article>
          <article><h3>Possible action</h3><p>Depending on seriousness and findings, action may include a warning, contact or access restrictions, temporary suspension, programme removal, or referral to appropriate authorities. An allegation alone is not proof; urgent protective steps may be taken while a review is ongoing.</p></article>
          <article><h3>Emergency escalation</h3><p>Suspected criminal conduct or imminent danger may be reported to appropriate authorities in accordance with applicable law. Participants may also contact authorities directly.</p></article>
        </div>
        <p className="promise-confidentiality-note">Information will be handled discreetly as far as reasonably possible. Absolute secrecy cannot be promised where safety or legal duties require disclosure.</p>
      </PolicySection>

      <PolicySection id="privacy-policy" number="06" title="Privacy & personal information" icon={LockKeyhole}>
        <p className="promise-section-copy">Nexora should collect only information reasonably necessary to operate programmes, provide support, verify eligibility, or meet legal obligations.</p>
        <PolicyList items={privacyRules}/>
      </PolicySection>

      <PolicySection id="ai-review" number="07" title="AI safety & human review" icon={BrainCircuit}>
        <div className="promise-ai-callout"><BrainCircuit size={25}/><p>Automated tools may help answer routine questions, explain learning material, and route support requests. Their responses can be incomplete or incorrect—verify important academic, admission, financial, or legal information with an appropriate human or official source.</p></div>
        <PolicyList items={[
          'When a conversation appears to involve serious safety issues, abuse, exploitation, self-harm risk, threats, or another matter requiring human judgement, Nexora may interrupt the automated flow and refer it to an authorised human reviewer.',
          'Only relevant information should be shared with that reviewer. The student should be informed about the process where it is safe and appropriate.',
          'AI supervision is not continuous emergency monitoring and does not guarantee every risk will be detected.',
          'AI is not an emergency service, therapist, or substitute for professional help. In immediate danger, contact local emergency services or appropriate authorities.',
        ]}/>
      </PolicySection>

      <PolicySection id="fees-rewards" number="08" title="Fees, refunds & rewards" icon={Award}>
        <div className="promise-response-grid">
          <article><h3>Programme fees</h3><p>The applicable fee and what it covers must be shown before enrolment or payment. Any non-refundable condition must be stated clearly before payment and remains subject to applicable consumer-protection law.</p></article>
          <article><h3>Rewards are separate</h3><p>The top-three performance rewards in Law 1 are performance-based rewards, not a general refund promise.</p></article>
          <article><h3>No retrospective changes</h3><p>Reward criteria will not be materially changed after evaluation begins, except to correct an error, fraud, or legal issue. Any correction will be documented and communicated.</p></article>
          <article><h3>Verification</h3><p>Nexora may request reasonable evidence to verify identity, enrolment, and performance. Suspected fraud may lead to disqualification after review.</p></article>
        </div>
      </PolicySection>

      <PolicySection id="fair-evaluation" number="09" title="Fair evaluation & academic integrity" icon={Scale}>
        <PolicyList items={evaluationRules}/>
      </PolicySection>

      <PolicySection id="policy-updates" number="10" title="Policy administration & updates" icon={ClipboardCheck}>
        <p className="promise-section-copy">A responsible Nexora person or team oversees complaints, safety escalations, reward administration, and policy compliance. Access to sensitive reports and records is restricted to authorised people with a legitimate need.</p>
        <div className="promise-legal-note">
          <ShieldCheck size={20}/>
          <p>This policy sets Nexora’s public standards. It supplements, but does not replace, the complete privacy notice, programme-specific terms and conditions, safeguarding procedures, or legally reviewed contracts. Applicable law prevails if a provision conflicts with it. Material updates will be published with an effective date and communicated to affected participants.</p>
        </div>
      </PolicySection>
    </div>

    <div className="promises-closing" data-reveal>
      <span>MERIT · RESPECT · SAFETY · RESPONSIBILITY</span>
      <h2>Four laws.<br/><em>Zero compromise.</em></h2>
      <img className="promises-closing-logo" src="/nexora-logo.png?v=5" alt="Nexora"/>
      <a href="#">Return to Nexora <ArrowUpRight size={16}/></a>
    </div>
  </section>
}

export default PromisesPage
