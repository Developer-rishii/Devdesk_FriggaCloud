import React from 'react';
import { Link } from 'react-router-dom';

export function HomeFooter() {
  return (
    <footer className="relative bg-light-surface-container-lowest border-t border-light-outline-variant/60">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.55fr_0.9fr_0.95fr_0.95fr_1.25fr] gap-8 lg:gap-6">
          <div className="space-y-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-light-primary flex items-center justify-center shadow-sm">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="3" y="3" width="8" height="8" rx="2" fill="#FFFFFF" />
                  <rect x="13" y="3" width="8" height="8" rx="2" fill="#DBE1FF" />
                  <rect x="3" y="13" width="8" height="8" rx="2" fill="#DBE1FF" />
                  <rect x="13" y="13" width="8" height="8" rx="2" fill="#FFFFFF" />
                </svg>
              </div>
              <span className="text-lg font-bold tracking-tight text-light-on-surface">
                DevDesk
              </span>
            </Link>

            <p className="text-sm text-light-on-surface-variant leading-relaxed max-w-xs">
              The unified workspace for engineering teams to plan sprints, triage issues,
              and ship reliable software without friction.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant/60">
              <span className="w-2 h-2 rounded-full bg-status-completed" />
              <span className="text-xs font-medium text-light-on-surface">
                All systems operational
              </span>
              <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                99.98%
              </span>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="#github"
                aria-label="DevDesk on GitHub"
                className="w-9 h-9 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 flex items-center justify-center text-light-on-surface hover:bg-light-primary hover:text-white hover:border-light-primary transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                  />
                </svg>
              </a>
              <a
                href="#x"
                aria-label="DevDesk on X"
                className="w-9 h-9 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 flex items-center justify-center text-light-on-surface hover:bg-light-primary hover:text-white hover:border-light-primary transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="#linkedin"
                aria-label="DevDesk on LinkedIn"
                className="w-9 h-9 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 flex items-center justify-center text-light-on-surface hover:bg-light-primary hover:text-white hover:border-light-primary transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href="#discord"
                aria-label="DevDesk on Discord"
                className="w-9 h-9 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 flex items-center justify-center text-light-on-surface hover:bg-light-primary hover:text-white hover:border-light-primary transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z" />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-light-on-surface mb-4">Product</h3>
            <ul className="space-y-2.5 text-sm text-light-on-surface-variant">
              <li><Link to="/dashboard" className="hover:text-light-primary transition-colors">Dashboard</Link></li>
              <li><Link to="/projects" className="hover:text-light-primary transition-colors">Projects</Link></li>
              <li><Link to="/tasks" className="hover:text-light-primary transition-colors">Tasks &amp; Issues</Link></li>
              <li><Link to="/kanban" className="hover:text-light-primary transition-colors">Kanban Board</Link></li>
              <li><a href="#telemetry" className="hover:text-light-primary transition-colors">Integrations</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-light-on-surface mb-4">Resources</h3>
            <ul className="space-y-2.5 text-sm text-light-on-surface-variant">
              <li><a href="#docs" className="hover:text-light-primary transition-colors">Documentation</a></li>
              <li><a href="#api" className="hover:text-light-primary transition-colors">API Reference</a></li>
              <li><a href="#workflow" className="hover:text-light-primary transition-colors">Sprint Templates</a></li>
              <li><a href="#changelog" className="hover:text-light-primary transition-colors">Changelog</a></li>
              <li><a href="#status" className="hover:text-light-primary transition-colors">System Status</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-light-on-surface mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm text-light-on-surface-variant">
              <li><a href="#about" className="hover:text-light-primary transition-colors">About DevDesk</a></li>
              <li><a href="#blog" className="hover:text-light-primary transition-colors">Engineering Blog</a></li>
              <li>
                <a href="#careers" className="inline-flex items-center gap-1.5 hover:text-light-primary transition-colors">
                  <span>Careers</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[11px] font-semibold leading-none">
                    Hiring
                  </span>
                </a>
              </li>
              <li><a href="#security" className="hover:text-light-primary transition-colors">Security</a></li>
              <li><Link to="/login" className="hover:text-light-primary transition-colors">Sign In</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-light-on-surface mb-4">Contact Us</h3>
            <ul className="space-y-3 text-xs text-light-on-surface-variant">
              <li className="flex items-center gap-2.5">
                <svg className="w-4 h-4 text-light-primary shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span className="tabular-nums whitespace-nowrap">+1 (415) 890-4320</span>
              </li>
              <li className="flex items-center gap-2.5">
                <svg className="w-4 h-4 text-light-primary shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <a href="mailto:support@devdesk.dev" className="hover:text-light-primary transition-colors whitespace-nowrap">
                  support@devdesk.dev
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <svg className="w-4 h-4 text-light-primary shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>548 Market St, San Francisco, CA</span>
              </li>
            </ul>
            <Link
              to="/register"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-light-primary hover:underline"
            >
              <span>Start free workspace</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-light-on-secondary-container text-white">
        <div className="max-w-6xl mx-auto px-6 py-5 border-b border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white">
              We&apos;re always here to help your engineering team
            </p>
            <p className="text-xs text-light-secondary-container">
              24/7 incident &amp; workspace support for Pro and Enterprise teams.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-light-secondary-container shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
                <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
              </svg>
              <span className="text-light-secondary-container">Support:</span>
              <a href="mailto:support@devdesk.dev" className="font-medium text-white hover:underline">
                support@devdesk.dev
              </a>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-light-secondary-container shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <polyline points="4 17 10 11 4 5" />
                <line x1="12" y1="19" x2="20" y2="19" />
              </svg>
              <span className="text-light-secondary-container">API:</span>
              <span className="font-mono text-white">api.devdesk.dev/v2</span>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-light-secondary-container">
          <p className="tabular-nums">© 2026 DevDesk Inc. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#privacy" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#terms" className="hover:text-white transition-colors">Terms of Use</a>
            <a href="#security" className="hover:text-white transition-colors">Security</a>
            <a href="#sitemap" className="hover:text-white transition-colors">Site Map</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
