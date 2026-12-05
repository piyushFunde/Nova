"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { MarketingNav } from "@/components/MarketingNav";

const REVEAL = "cubic-bezier(0.16, 1, 0.3, 1)";
const LIFT = "cubic-bezier(0.22, 1, 0.36, 1)";

export function LandingPage() {
  const sectionOneRef = useRef<HTMLElement | null>(null);
  const sectionTwoRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const html = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      html.classList.remove("entrance", "entrance-s2");
      return;
    }

    html.classList.add("entrance", "entrance-s2");
    const failsafeTimer = window.setTimeout(() => {
      html.classList.remove("entrance");
      html.classList.add("hero-ready");
    }, 3500);

    const activeAnimations: Animation[] = [];
    const D = window.innerWidth <= 680 ? 0.7 : 1;

    function track(anim: Animation | undefined) {
      if (anim) {
        activeAnimations.push(anim);
      }
      return anim;
    }

    function animateLift(el: Element | null, delayMs: number, distancePx: number, durationMs: number) {
      if (!el) return;
      track(
        el.animate(
          [
            { opacity: 0, transform: `translateY(${distancePx * D}px)` },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: durationMs, delay: delayMs, easing: LIFT, fill: "both" },
        ),
      );
    }

    function animateMaskLine(el: Element | null, delayMs: number) {
      if (!el) return;
      track(
        el.animate(
          [
            { opacity: 0, transform: "translateY(108%)", offset: 0 },
            { opacity: 1, transform: "translateY(92%)", offset: 0.14 },
            { opacity: 1, transform: "translateY(0)", offset: 1 },
          ],
          { duration: 950, delay: delayMs, easing: REVEAL, fill: "both" },
        ),
      );
    }

    let cancelled = false;
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    const maxWait = new Promise<void>((resolve) => window.setTimeout(resolve, 400));

    Promise.race([fontsReady, maxWait]).then(() => {
      if (cancelled) return;
      const s1 = sectionOneRef.current;
      if (!s1) return;

      const logo = s1.querySelector("[data-enter='logo']");
      if (logo) {
        track(
          logo.animate(
            [
              { opacity: 0, transform: "scale(0.92)" },
              { opacity: 1, transform: "scale(1)" },
            ],
            { duration: 600, delay: 0, easing: LIFT, fill: "both" },
          ),
        );
      }

      s1.querySelectorAll("[data-enter='nav']").forEach((el, i) => {
        animateLift(el, 100 + i * 50, 10, 500);
      });

      const burger = s1.querySelector("[data-enter='burger']");
      if (burger && window.getComputedStyle(burger).display !== "none") {
        animateLift(burger, 160, 10, 500);
      }

      animateLift(s1.querySelector("[data-enter='cta']"), 260, 10, 500);

      s1.querySelectorAll(".hl-line").forEach((el, i) => {
        animateMaskLine(el, 200 + i * 90);
      });

      animateLift(s1.querySelector("[data-enter='subtitle']"), 520, 14, 650);

      const shell = s1.querySelector("[data-enter='composer-shell']");
      if (shell) {
        track(
          shell.animate(
            [
              { opacity: 0, transform: `translateY(${22 * D}px) scale(0.985)` },
              { opacity: 1, transform: "translateY(0) scale(1)" },
            ],
            { duration: 950, delay: 640, easing: REVEAL, fill: "both" },
          ),
        );
      }

      animateLift(s1.querySelector("[data-enter='placeholder']"), 780, 10, 550);

      s1.querySelectorAll("[data-enter='ctrl']").forEach((el, i) => {
        animateLift(el, 840 + i * 55, 10, 550);
      });

      const glow = s1.querySelector("[data-enter='glow']");
      if (glow) {
        track(
          glow.animate(
            [
              { opacity: 0, clipPath: "inset(0 40% 0 40%)" },
              { opacity: 0.95, clipPath: "inset(0 0% 0 0%)" },
            ],
            { duration: 800, delay: 940, easing: REVEAL, fill: "both" },
          ),
        );
      }

      let lastTrustAnim: Animation | undefined;
      s1.querySelectorAll("[data-enter='trust']").forEach((el, i) => {
        lastTrustAnim = track(
          el.animate(
            [
              { opacity: 0, transform: `translateY(${12 * D}px)` },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 550, delay: 1080 + i * 60, easing: LIFT, fill: "both" },
          ),
        );
      });

      const finishHero = () => {
        if (cancelled) return;
        window.clearTimeout(failsafeTimer);
        html.classList.remove("entrance");
        activeAnimations.forEach((a) => {
          try {
            a.cancel();
          } catch {
            // Ignore already-finished animations.
          }
        });
        html.classList.add("hero-ready");
      };

      if (lastTrustAnim) {
        lastTrustAnim.onfinish = finishHero;
      } else {
        window.setTimeout(finishHero, 1800);
      }
    });

    const s2 = sectionTwoRef.current;
    let observer: IntersectionObserver | null = null;
    const s2Animations: Animation[] = [];

    if (s2) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry?.isIntersecting) return;
          observer?.disconnect();

          s2.querySelectorAll(".hl-line").forEach((el, i) => {
            const anim = el.animate(
              [
                { opacity: 0, transform: "translateY(108%)", offset: 0 },
                { opacity: 1, transform: "translateY(92%)", offset: 0.14 },
                { opacity: 1, transform: "translateY(0)", offset: 1 },
              ],
              { duration: 950, delay: i * 90, easing: REVEAL, fill: "both" },
            );
            s2Animations.push(anim);
          });

          const subhead = s2.querySelector("[data-enter='s2-sub']");
          if (subhead) {
            s2Animations.push(
              subhead.animate(
                [
                  { opacity: 0, transform: `translateY(${14 * D}px)` },
                  { opacity: 1, transform: "translateY(0)" },
                ],
                { duration: 650, delay: 300, easing: LIFT, fill: "both" },
              ),
            );
          }

          const panel = s2.querySelector("[data-enter='s2-panel']");
          if (panel) {
            s2Animations.push(
              panel.animate(
                [
                  { opacity: 0, transform: `translateY(${26 * D}px) scale(0.985)` },
                  { opacity: 1, transform: "translateY(0) scale(1)" },
                ],
                { duration: 1000, delay: 400, easing: REVEAL, fill: "both" },
              ),
            );
          }

          const live = s2.querySelector("[data-enter='s2-live']");
          if (live) {
            s2Animations.push(
              live.animate(
                [
                  { opacity: 0, transform: `translateY(${10 * D}px)` },
                  { opacity: 1, transform: "translateY(0)" },
                ],
                { duration: 550, delay: 680, easing: LIFT, fill: "both" },
              ),
            );
          }

          const card = s2.querySelector("[data-enter='s2-card']");
          if (card) {
            s2Animations.push(
              card.animate(
                [
                  { transform: `translateY(${18 * D}px)` },
                  { transform: "translateY(0)" },
                ],
                { duration: 850, delay: 720, easing: REVEAL, fill: "both" },
              ),
            );
          }

          s2.querySelectorAll("[data-enter='s2-msg']").forEach((el, i) => {
            s2Animations.push(
              el.animate(
                [
                  { opacity: 0, transform: `translateY(${10 * D}px)` },
                  { opacity: 1, transform: "translateY(0)" },
                ],
                { duration: 500, delay: 880 + i * 65, easing: LIFT, fill: "both" },
              ),
            );
          });

          const inputbar = s2.querySelector("[data-enter='s2-input']");
          if (inputbar) {
            const lastAnim = inputbar.animate(
              [
                { opacity: 0, transform: `translateY(${10 * D}px)` },
                { opacity: 1, transform: "translateY(0)" },
              ],
              { duration: 500, delay: 1240, easing: LIFT, fill: "both" },
            );
            s2Animations.push(lastAnim);
            lastAnim.onfinish = () => {
              html.classList.remove("entrance-s2");
              s2Animations.forEach((a) => {
                try {
                  a.cancel();
                } catch {
                  // Ignore already-finished animations.
                }
              });
            };
          }
        },
        { rootMargin: "0px 0px -20% 0px", threshold: 0 },
      );

      observer.observe(s2);
    }

    return () => {
      cancelled = true;
      window.clearTimeout(failsafeTimer);
      observer?.disconnect();
      html.classList.remove("entrance", "entrance-s2");
    };
  }, []);

  return (
    <>
      <section className="section-one" id="home" ref={sectionOneRef}>
        <div className="page">
          <MarketingNav />

          <main className="hero-main">
            <h1 className="hero-title">
              <span className="hl-mask">
                <span className="hl-line">Think clearly.</span>
              </span>
              <span className="hl-mask">
                <span className="hl-line">Decide confidently</span>
              </span>
            </h1>

            <p className="hero-subtitle" data-enter="subtitle">
              An AI workspace that structures your reasoning,
              <br />
              not just your answers.
            </p>

            <div className="composer-shell" data-enter="composer-shell">
              <div className="composer">
                <div className="composer-glow" data-enter="glow" aria-hidden="true" />
                <p className="composer-placeholder" data-enter="placeholder">
                  Break down a decision, problem, or idea…
                </p>

                <div className="composer-controls">
                  <button
                    type="button"
                    className="chip chip-round"
                    aria-label="Add attachment"
                    data-enter="ctrl"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </button>

                  <button type="button" className="chip chip-pill" data-enter="ctrl">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 18h6" />
                      <path d="M10 21h4" />
                      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
                    </svg>
                    <span>DeepThink</span>
                  </button>

                  <div className="composer-spacer" />

                  <button type="button" className="mic-btn" aria-label="Voice input" data-enter="ctrl">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="9" y="3" width="6" height="11" rx="3" />
                      <path d="M5 11a7 7 0 0 0 14 0" />
                      <path d="M12 18v3" />
                      <path d="M9 21h6" />
                    </svg>
                  </button>

                  <Link href="/chat" className="send-btn" aria-label="Open chat workspace" data-enter="ctrl">
                    <span className="send-inner">
                      <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 19V5" />
                        <path d="M6 11l6-6 6 6" />
                      </svg>
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </main>

          <footer className="trust-strip" aria-label="Trusted teams">
            <span className="trust-brand" data-enter="trust">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="4" y="4" width="16" height="16" rx="4" />
                <path d="M9 12h6M12 9v6" />
              </svg>
              <span>logoipsum</span>
            </span>

            <span className="trust-brand" data-enter="trust">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="12" cy="12" r="8" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span>
                logoipsum<sup>®</sup>
              </span>
            </span>

            <span className="trust-brand" data-enter="trust">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="12" cy="12" r="8" />
                <path d="M7 17L17 7" />
              </svg>
              <span>logoipsum</span>
            </span>

            <span className="trust-brand" data-enter="trust">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M4 9h10l-3-3M20 15H10l3 3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>logoipsum</span>
            </span>
          </footer>
        </div>
      </section>

      <section className="section-two" id="features" ref={sectionTwoRef}>
        <div className="s2-wrap">
          <h2 className="s2-heading">
            <span className="hl-mask">
              <span className="hl-line">Built for human thinking.</span>
            </span>
            <span className="hl-mask">
              <span className="hl-line">Powered by structured intelligence.</span>
            </span>
          </h2>

          <p className="s2-subcopy" data-enter="s2-sub">
            Ask complex questions. Explore multiple perspectives.
            <br />
            Get structured, reliable answers — instantly.
          </p>

          <div className="panel" data-enter="s2-panel">
            <div className="panel-inner">
              <div className="live-reasoning" data-enter="s2-live">
                <span className="live-dot" aria-hidden="true" />
                <span>Live reasoning</span>
              </div>

              <div className="chat-card" data-enter="s2-card">
                <div className="msg-row user" data-enter="s2-msg">
                  <div className="msg-bubble">
                    <p>Should we expand into the European market next quarter?</p>
                  </div>
                  <span className="avatar user-avatar" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#f2f2f2" strokeWidth="1.8" strokeLinecap="round">
                      <circle cx="12" cy="8.5" r="3.2" />
                      <path d="M5.5 19.5c1.3-3 3.7-4.5 6.5-4.5s5.2 1.5 6.5 4.5" />
                    </svg>
                  </span>
                </div>

                <div className="msg-row ai" data-enter="s2-msg">
                  <span className="avatar ai-avatar" aria-hidden="true" />
                  <div className="msg-bubble">
                    <p>Let&apos;s evaluate this across four dimensions:</p>
                    <ul>
                      <li>• Market demand &amp; competition</li>
                      <li>• Regulatory complexity</li>
                      <li>• Operational cost impact</li>
                      <li>• Long-term strategic value</li>
                    </ul>
                    <p className="gap-block">Would you like to prioritize speed or profitability?</p>
                  </div>
                </div>

                <div className="msg-row user" data-enter="s2-msg">
                  <div className="msg-bubble">
                    <p>Analyze the Q3 sales data. Why did revenue drop in August?</p>
                  </div>
                  <span className="avatar user-avatar" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#f2f2f2" strokeWidth="1.8" strokeLinecap="round">
                      <circle cx="12" cy="8.5" r="3.2" />
                      <path d="M5.5 19.5c1.3-3 3.7-4.5 6.5-4.5s5.2 1.5 6.5 4.5" />
                    </svg>
                  </span>
                </div>

                <div className="msg-row ai" data-enter="s2-msg">
                  <span className="avatar ai-avatar" aria-hidden="true" />
                  <div className="msg-bubble">
                    <p>
                      I&apos;ve reviewed the Q3 database. The drop in August correlates with a 15%
                      decrease in enterprise renewals. I&apos;ve drafted a retention strategy below.
                    </p>
                  </div>
                </div>

                <div className="msg-row user" data-enter="s2-msg">
                  <div className="msg-bubble">
                    <p>
                      Analyze our churn rate for February and draft a re-engagement email for
                      inactive users
                    </p>
                  </div>
                  <span className="avatar user-avatar" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#f2f2f2" strokeWidth="1.8" strokeLinecap="round">
                      <circle cx="12" cy="8.5" r="3.2" />
                      <path d="M5.5 19.5c1.3-3 3.7-4.5 6.5-4.5s5.2 1.5 6.5 4.5" />
                    </svg>
                  </span>
                </div>

                <div className="s2-inputbar" data-enter="s2-input">
                  <span className="s2-input-placeholder">What should we build today?</span>
                  <span className="s2-mic" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="#111111">
                      <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Zm5-3a1 1 0 1 1 2 0 7 7 0 0 1-6 6.92V20h3a1 1 0 1 1 0 2H8a1 1 0 1 1 0-2h3v-2.08A7 7 0 0 1 5 11a1 1 0 1 1 2 0 5 5 0 0 0 10 0Z" />
                    </svg>
                  </span>
                  <Link href="/chat" className="s2-send" aria-label="Start chatting">
                    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 19V5" />
                      <path d="M6 11l6-6 6 6" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
