import Link from "next/link";

export default function Home() {
  return (
    <main className="landing-page">
      <div className="landing-shell">
        <header className="landing-nav">
          <Link className="landing-brand" href="/" aria-label="Nova home">
            <span className="brand-mark" aria-hidden="true">N</span>
            <span>Nova</span>
          </Link>
          <nav className="landing-nav-links" aria-label="Main navigation">
            <a href="#about">About</a>
            <Link className="landing-signin" href="/glass-iris.html">Sign in</Link>
          </nav>
        </header>

        <section className="landing-hero">
          <div className="landing-copy">
            <p className="landing-eyebrow">YOUR AI CONVERSATION SPACE</p>
            <h1>Make room for <span>better ideas.</span></h1>
            <p className="landing-description">
              Ask questions, explore ideas, and get thoughtful help - one conversation at a time.
            </p>
            <div className="landing-actions">
              <Link className="landing-cta" href="/glass-iris.html">
                Start chatting <span aria-hidden="true">&rarr;</span>
              </Link>
              <span className="landing-note">Sign in or create an account to begin.</span>
            </div>
          </div>

          <div className="preview-card" aria-label="Example Nova conversation">
            <div className="preview-header">
              <span className="preview-mark" aria-hidden="true">N</span>
              <div className="preview-brand">
                <strong>Nova</strong>
                <span>AI ASSISTANT</span>
              </div>
              <span className="preview-sample">SAMPLE</span>
            </div>
            <div className="preview-divider" />
            <p className="preview-label">AN EXAMPLE CONVERSATION</p>
            <div className="preview-question">Can you help me think through a new idea?</div>
            <div className="preview-answer">
              <span className="preview-answer-mark" aria-hidden="true">N</span>
              <div>
                <strong>Nova</strong>
                <p>Absolutely. Tell me what you have in mind, and we can work through it together.</p>
              </div>
            </div>
            <div className="preview-input">
              <span>Ask Nova anything...</span>
              <span className="preview-send" aria-hidden="true">&uarr;</span>
            </div>
            <p className="preview-caption">A simple space for your next conversation.</p>
          </div>
        </section>

        <section className="landing-benefits" id="about" aria-label="About Nova">
          <article>
            <span className="benefit-number">01</span>
            <h2>Ask anything</h2>
            <p>Start with a question, a thought, or something you want to figure out.</p>
          </article>
          <article>
            <span className="benefit-number">02</span>
            <h2>Pick up where you left off</h2>
            <p>Your conversations stay saved to your account for later.</p>
          </article>
          <article>
            <span className="benefit-number">03</span>
            <h2>Keep it simple</h2>
            <p>No extra dashboards or distractions - just you and the conversation.</p>
          </article>
        </section>

        <footer className="landing-footer">
          <span>Nova</span>
          <span>Thoughtful conversations, made simple.</span>
        </footer>
      </div>
    </main>
  );
}
