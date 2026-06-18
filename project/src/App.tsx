import { useState } from "react";

// Types
interface Plan {
  id: "hacker" | "creator" | "studio";
  name: string;
  badge?: string;
  description: string;
  basePriceMonthly: number;
  basePriceAnnual: number;
  extraSeatPriceMonthly: number;
  extraSeatPriceAnnual: number;
  features: string[];
  unsupportedFeatures?: string[];
  ctaText: string;
  color: string;
  accentColor: string;
}

// Data
const PLANS: Plan[] = [
  {
    id: "hacker",
    name: "Hacker",
    description: "Perfect for students, hobbyists, and side-project hackers.",
    basePriceMonthly: 0,
    basePriceAnnual: 0,
    extraSeatPriceMonthly: 0,
    extraSeatPriceAnnual: 0,
    features: [
      "3 active React projects",
      "1 GB secure storage",
      "Standard Live preview urls",
      "Community forum support",
      "Basic sandbox analytics"
    ],
    unsupportedFeatures: [
      "Custom domain mapping",
      "Team collaboration & shared workspaces",
      "API access & webhooks",
      "24/7 dedicated support SLA"
    ],
    ctaText: "Get Started Free",
    color: "#ffffff",
    accentColor: "#f8f4e7"
  },
  {
    id: "creator",
    name: "Creator",
    badge: "Most Popular",
    description: "Built for professional developers and fast-growing products.",
    basePriceMonthly: 19,
    basePriceAnnual: 15,
    extraSeatPriceMonthly: 6,
    extraSeatPriceAnnual: 5,
    features: [
      "Unlimited active React projects",
      "15 GB secure storage",
      "Ultra-fast premium live previews",
      "Custom domain mapping",
      "Team collaboration (up to 20 seats)",
      "Priority email support (under 4hr response)",
      "Advanced sandbox analytics & reporting"
    ],
    unsupportedFeatures: [
      "Dedicated account manager",
      "Custom security & SAML SSO",
      "Enterprise SLA & custom contract"
    ],
    ctaText: "Start Pro Trial",
    color: "#cdff56", // Neon green
    accentColor: "#211d18"
  },
  {
    id: "studio",
    name: "Studio",
    badge: "Best Value for Teams",
    description: "Enterprise grade capabilities for agencies and tech teams.",
    basePriceMonthly: 49,
    basePriceAnnual: 39,
    extraSeatPriceMonthly: 14,
    extraSeatPriceAnnual: 11,
    features: [
      "Unlimited active React projects",
      "100 GB secure storage",
      "Global CDN caching for previews",
      "Custom domain mapping",
      "Advanced team collaboration & roles",
      "24/7 Priority chat & phone support",
      "Enterprise SLA & custom contract",
      "SAML SSO & advanced identity management",
      "Full API access & webhooks integration"
    ],
    ctaText: "Upgrade to Studio",
    color: "#ffd3e8", // Neo-brutalist pastel pink
    accentColor: "#211d18"
  }
];

const FAQS = [
  {
    question: "Can I try the premium plans for free first?",
    answer: "Absolutely! All premium plans (Creator and Studio) start with a 14-day risk-free trial. No credit card is charged until your trial ends, and you can cancel anytime with a single click from your workspace settings."
  },
  {
    question: "How do additional team seats work?",
    answer: "Each plan comes with 1 admin seat included. You can use our team slider to add additional workspace seats. Team members can view, edit, and publish simultaneously with real-time multiplayer editing! Added seats are charged at a discounted rate."
  },
  {
    question: "What is the difference between Monthly and Annual billing?",
    answer: "Annual billing saves you over 20% on your base membership and team seats. We bill you for the entire year upfront, securing you the absolute lowest rate for your sandbox environment."
  },
  {
    question: "Are there any overage fees or hidden charges?",
    answer: "No hidden fees! If you approach your storage limits, we will send you friendly warnings to upgrade or delete old projects. We never shut down your projects or charge your card without your explicit consent."
  },
  {
    question: "Do you offer student, educator, or non-profit discounts?",
    answer: "Yes, we do! We support the education community. Students, teachers, and registered non-profit organizations get a 50% discount on any of our paid plans. Reach out to education@reactsandbox.io with your credentials."
  }
];

const REVIEWS = [
  {
    name: "Sarah Jenkins",
    role: "Senior Frontend Engineer",
    text: "This sandbox totally redefined my component prototyping workflow. The live previews are instant, and multiplayer collab makes team reviews a breeze!",
    rating: 5,
    avatarColor: "#ff90e8"
  },
  {
    name: "Hiroshi Tanaka",
    role: "Indie Maker & Consultant",
    text: "The Pro tier pricing is incredibly fair. The extra seat pricing is linear, simple, and the neo-brutalist editor interface is a joy to work in every day.",
    rating: 5,
    avatarColor: "#ffd3e8"
  },
  {
    name: "Evelyn Carter",
    role: "Lead UI Developer at FinTech",
    text: "Studio plan SSO and dedicated support made security approvals effortless. Our agency saves dozens of hours every single week. Highly recommend!",
    rating: 5,
    avatarColor: "#cdff56"
  }
];

export function App() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("annual");
  const [seats, setSeats] = useState<number>(3);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  
  // Checkout modal state
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [checkoutEmail, setCheckoutEmail] = useState("");
  const [checkoutCard, setCheckoutCard] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  // Helper calculations
  const calculatePlanPrice = (plan: Plan) => {
    if (plan.id === "hacker") return 0;
    
    const isAnnual = billingCycle === "annual";
    const basePrice = isAnnual ? plan.basePriceAnnual : plan.basePriceMonthly;
    const extraSeatPrice = isAnnual ? plan.extraSeatPriceAnnual : plan.extraSeatPriceMonthly;
    
    // 1 seat is included in base price
    const extraSeats = Math.max(0, seats - 1);
    return basePrice + (extraSeatPrice * extraSeats);
  };

  const calculateTotalAnnually = (plan: Plan) => {
    return calculatePlanPrice(plan) * 12;
  };

  const handleOpenCheckout = (plan: Plan) => {
    setSelectedPlan(plan);
    setCheckoutSuccess(false);
    setIsSubmitting(false);
  };

  const handleCloseCheckout = () => {
    setSelectedPlan(null);
    setCheckoutEmail("");
    setCheckoutCard("");
  };

  const handleSubscribeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutEmail || (selectedPlan?.id !== "hacker" && !checkoutCard)) {
      alert("Please fill in all fields.");
      return;
    }
    
    setIsSubmitting(true);
    // Simulate API request
    setTimeout(() => {
      setIsSubmitting(false);
      setCheckoutSuccess(true);
    }, 1500);
  };

  return (
    <main className="project-page">
      {/* Header section with brand info */}
      <header className="brand-header">
        <div className="logo-badge">🚀 sandbox.io</div>
        <div className="header-links">
          <span>Features</span>
          <span>Integrations</span>
          <span className="active-nav">Pricing</span>
          <span>Docs</span>
        </div>
      </header>

      {/* Main Pricing Section */}
      <section className="hero">
        <p className="kicker">SIMPLE, TRANSPARENT PRICING</p>
        <h1>A plan built for every developer workspace.</h1>
        <p className="lede">
          From solo hackers to global engineering studios. Get instant access to live React 
          editing, prompt-driven prototyping, and production-ready deployments.
        </p>

        {/* Pricing Controls Wrapper */}
        <div className="pricing-controls">
          {/* Toggle billing */}
          <div className="billing-toggle-container">
            <span className="control-label">Billing Frequency</span>
            <div className="toggle-switch">
              <button 
                className={`toggle-btn ${billingCycle === "monthly" ? "active" : ""}`}
                onClick={() => setBillingCycle("monthly")}
              >
                Monthly
              </button>
              <button 
                className={`toggle-btn ${billingCycle === "annual" ? "active" : ""}`}
                onClick={() => setBillingCycle("annual")}
              >
                Annually
                <span className="discount-pill">SAVE 20%+</span>
              </button>
            </div>
          </div>

          {/* Seat slider (Interactive!) */}
          <div className="seats-slider-container">
            <div className="slider-header">
              <span className="control-label">Workspace Seats</span>
              <span className="seats-badge">
                {seats} {seats === 1 ? "Member" : "Members"}
              </span>
            </div>
            <div className="slider-wrapper">
              <input 
                type="range" 
                min="1" 
                max="20" 
                value={seats} 
                onChange={(e) => setSeats(Number(e.target.value))}
                className="neo-slider"
              />
              <div className="slider-ticks">
                <span>1 seat (Solo)</span>
                <span>10 seats</span>
                <span>20 seats (Max)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="pricing-grid">
          {PLANS.map((plan) => {
            const finalPrice = calculatePlanPrice(plan);
            const isMostPopular = plan.id === "creator";
            
            return (
              <div 
                key={plan.id} 
                className={`plan-card ${isMostPopular ? "popular-card" : ""}`}
                style={{ "--card-accent": plan.color } as React.CSSProperties}
              >
                {/* Badge for highlight */}
                {plan.badge && (
                  <div className="plan-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" />
                    </svg>
                    {plan.badge}
                  </div>
                )}

                <div className="card-header">
                  <h3 className="plan-name">{plan.name}</h3>
                  <p className="plan-desc">{plan.description}</p>
                </div>

                {/* Price Display */}
                <div className="price-section">
                  <div className="price-row">
                    <span className="currency">$</span>
                    <span className="price-amount">{finalPrice}</span>
                    <span className="period">/mo</span>
                  </div>
                  
                  {plan.id !== "hacker" && (
                    <div className="price-subtext">
                      {billingCycle === "annual" ? (
                        <>Billed ${calculateTotalAnnually(plan)} annually</>
                      ) : (
                        <>Billed monthly</>
                      )}
                      {seats > 1 && (
                        <div className="seats-calc">
                          Includes 1 host + {seats - 1} extra {seats - 1 === 1 ? "seat" : "seats"}
                        </div>
                      )}
                    </div>
                  )}
                  {plan.id === "hacker" && (
                    <div className="price-subtext">Free forever, no credit card required</div>
                  )}
                </div>

                {/* Call to Action button */}
                <button 
                  className={`plan-cta-btn ${isMostPopular ? "cta-dark" : "cta-light"}`}
                  onClick={() => handleOpenCheckout(plan)}
                >
                  {plan.ctaText}
                  <svg className="arrow-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>

                {/* Divider */}
                <hr className="card-divider" />

                {/* Features list */}
                <div className="features-list-container">
                  <p className="features-header">WHAT'S INCLUDED:</p>
                  <ul className="features-list">
                    {plan.features.map((feat, i) => (
                      <li key={i} className="feature-item">
                        <svg className="check-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        <span>{feat}</span>
                      </li>
                    ))}

                    {/* Unsupported features for lower tiers */}
                    {plan.unsupportedFeatures?.map((feat, i) => (
                      <li key={i} className="feature-item unsupported">
                        <svg className="cross-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="18" y1="6" x2="6" y2="18"></line>
                          <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials section */}
      <section className="testimonials-section">
        <p className="kicker text-center">LOVED BY DEVELOPERS</p>
        <h2 className="section-title">Why creators switch to Sandbox</h2>
        
        <div className="reviews-grid">
          {REVIEWS.map((review, idx) => (
            <div key={idx} className="review-card">
              <div className="review-rating">
                {[...Array(review.rating)].map((_, i) => (
                  <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="#211d18">
                    <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" />
                  </svg>
                ))}
              </div>
              <p className="review-text">"{review.text}"</p>
              <div className="review-author">
                <div className="avatar" style={{ backgroundColor: review.avatarColor }}>
                  {review.name.charAt(0)}
                </div>
                <div>
                  <h4 className="author-name">{review.name}</h4>
                  <p className="author-role">{review.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive FAQ Section */}
      <section className="faq-section">
        <p className="kicker text-center">HAVE QUESTIONS?</p>
        <h2 className="section-title">Frequently Asked Questions</h2>

        <div className="faq-list">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div 
                key={idx} 
                className={`faq-item ${isOpen ? "open" : ""}`}
                onClick={() => setOpenFaq(isOpen ? null : idx)}
              >
                <button className="faq-trigger" aria-expanded={isOpen}>
                  <span className="faq-question">{faq.question}</span>
                  <span className="faq-icon-wrapper">
                    <svg 
                      className="faq-arrow" 
                      width="18" 
                      height="18" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="3" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </span>
                </button>
                <div className="faq-content-wrapper">
                  <div className="faq-content">
                    <p>{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Feature Grid / Perks Banner */}
      <footer className="footer-section">
        <div className="perks-row">
          <div className="perk">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            <div>
              <h3>Secure SSL Checkouts</h3>
              <p>Fully compliant AES-256 state-of-the-art encryption standard.</p>
            </div>
          </div>
          <div className="perk">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            <div>
              <h3>100% Money-Back Guarantee</h3>
              <p>Not satisfied? Let us know within 30 days and we will refund you instantly.</p>
            </div>
          </div>
          <div className="perk">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
            <div>
              <h3>Instant Workspace Upgrades</h3>
              <p>Upgrades are processed instantly. Zero downtime or reload required.</p>
            </div>
          </div>
        </div>
        <div className="footer-copyright">
          <p>© {new Date().getFullYear()} React Sandbox Inc. Neo-brutalist sandbox editing experience.</p>
        </div>
      </footer>

      {/* Modal Backdrop & Checkout Window */}
      {selectedPlan && (
        <div className="modal-backdrop" onClick={handleCloseCheckout}>
          <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal-btn" onClick={handleCloseCheckout} aria-label="Close modal">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>

            {!checkoutSuccess ? (
              <form onSubmit={handleSubscribeSubmit} className="checkout-form">
                <div className="modal-header">
                  <div className="modal-title-row">
                    <span className="sparkle-emoji">✨</span>
                    <h2>Unlock Your sandbox</h2>
                  </div>
                  <p className="modal-sub">You are subscribing to the <strong>{selectedPlan.name}</strong> plan.</p>
                </div>

                {/* Pricing summary in modal */}
                <div className="modal-price-card">
                  <div className="modal-price-main">
                    <div>
                      <span className="modal-plan-pill" style={{ backgroundColor: selectedPlan.color }}>{selectedPlan.name} Plan</span>
                      <span className="modal-seats-pill">{seats} Workspace {seats === 1 ? "seat" : "seats"}</span>
                    </div>
                    <div className="modal-calculated-price">
                      ${calculatePlanPrice(selectedPlan)}<span className="modal-period">/mo</span>
                    </div>
                  </div>
                  <div className="modal-price-breakdown">
                    {selectedPlan.id === "hacker" ? (
                      <div>Free tier - No payment required! Enjoy instant sandboxes.</div>
                    ) : (
                      <>
                        <div className="breakdown-row">
                          <span>Base membership ({billingCycle === "annual" ? "Annual rate" : "Monthly rate"}):</span>
                          <span>${billingCycle === "annual" ? selectedPlan.basePriceAnnual : selectedPlan.basePriceMonthly}/mo</span>
                        </div>
                        {seats > 1 && (
                          <div className="breakdown-row">
                            <span>Team member surcharge ({seats - 1} extra {seats - 1 === 1 ? "seat" : "seats"}):</span>
                            <span>+${(billingCycle === "annual" ? selectedPlan.extraSeatPriceAnnual : selectedPlan.extraSeatPriceMonthly) * (seats - 1)}/mo</span>
                          </div>
                        )}
                        <hr className="modal-divider" />
                        <div className="breakdown-row total">
                          <span>Recurring Total:</span>
                          <span>${calculatePlanPrice(selectedPlan)}/mo</span>
                        </div>
                        {billingCycle === "annual" && (
                          <div className="breakdown-billing-disclaimer">
                            Billed annually as a single payment of <strong>${calculateTotalAnnually(selectedPlan)}</strong>.
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Form fields */}
                <div className="form-fields">
                  <div className="input-group">
                    <label htmlFor="email">Email Address</label>
                    <input 
                      type="email" 
                      id="email" 
                      required 
                      placeholder="alex@example.com" 
                      value={checkoutEmail}
                      onChange={(e) => setCheckoutEmail(e.target.value)}
                      className="neo-input"
                    />
                  </div>

                  {selectedPlan.id !== "hacker" && (
                    <>
                      <div className="input-group">
                        <label htmlFor="card">Credit Card Number</label>
                        <div className="card-input-wrapper">
                          <input 
                            type="text" 
                            id="card" 
                            required 
                            placeholder="4242 •••• •••• 4242" 
                            value={checkoutCard}
                            onChange={(e) => setCheckoutCard(e.target.value)}
                            maxLength={19}
                            className="neo-input with-icon"
                          />
                          <svg className="credit-card-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                            <line x1="1" y1="10" x2="23" y2="10"></line>
                          </svg>
                        </div>
                      </div>
                      <div className="form-row-half">
                        <div className="input-group">
                          <label htmlFor="expiry">Expiry (MM/YY)</label>
                          <input 
                            type="text" 
                            id="expiry" 
                            required 
                            placeholder="12 / 27" 
                            maxLength={7}
                            className="neo-input"
                          />
                        </div>
                        <div className="input-group">
                          <label htmlFor="cvc">CVC Code</label>
                          <input 
                            type="password" 
                            id="cvc" 
                            required 
                            placeholder="•••" 
                            maxLength={4}
                            className="neo-input"
                          />
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Submit button */}
                <button 
                  type="submit" 
                  disabled={isSubmitting} 
                  className="subscribe-submit-btn"
                >
                  {isSubmitting ? (
                    <span className="spinner-spinner">
                      Processing secure payment...
                    </span>
                  ) : (
                    <>
                      {selectedPlan.id === "hacker" ? "Activate Hacker Access" : `Pay & Activate ${selectedPlan.name}`}
                    </>
                  )}
                </button>

                <p className="modal-guarantee-text">
                  🔒 Encrypted billing. Cancel at any time with a single tap. 30-day money back guarantee is active.
                </p>
              </form>
            ) : (
              <div className="checkout-success-state">
                <div className="confetti-launcher">🎉 ✨ 🥂 🥳</div>
                <div className="success-icon-badge">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
                <h2>You're inside, {checkoutEmail}!</h2>
                <p className="success-desc">
                  Welcome to the <strong>{selectedPlan.name}</strong> experience with <strong>{seats} team {seats === 1 ? "seat" : "seats"}</strong>.
                  Your sandboxes are upgraded and live. No download or configuration is needed.
                </p>

                <div className="receipt-box">
                  <div className="receipt-header">OFFICIAL RECEIPT</div>
                  <div className="receipt-row">
                    <span>Transaction Code</span>
                    <span className="mono">TXN-{Math.floor(100000 + Math.random() * 900000)}</span>
                  </div>
                  <div className="receipt-row">
                    <span>Workspace Plan</span>
                    <span>{selectedPlan.name} ({billingCycle})</span>
                  </div>
                  <div className="receipt-row">
                    <span>Seats Purchased</span>
                    <span>{seats} Total Seats</span>
                  </div>
                  <hr className="receipt-divider" />
                  <div className="receipt-row grand-total">
                    <span>Charged Today</span>
                    <span>{selectedPlan.id === "hacker" ? "$0" : `$${billingCycle === "annual" ? calculateTotalAnnually(selectedPlan) : calculatePlanPrice(selectedPlan)}`}</span>
                  </div>
                </div>

                <button className="success-close-btn" onClick={handleCloseCheckout}>
                  Launch My Custom Sandbox Workspace
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
