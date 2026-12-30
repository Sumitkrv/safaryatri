import { Component } from 'react';
import { BUSINESS, telHref } from '../config/business.js';
import { ROUTES } from '../config/routes.js';
import { Button, ButtonLink } from './ui/Button.jsx';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error('Page failed to render', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="max-w-lg mx-auto px-4 pt-40 pb-24 text-center">
        <p className="type-eyebrow text-[#983E25] mb-3">Unexpected Error</p>
        <h1
          className="text-3xl font-bold text-[#172822] mb-3"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Something went wrong on this page
        </h1>
        <p className="text-[#455A52] text-sm leading-relaxed mb-8">
          Reload to try again. You can also reach us on{' '}
          <a className="font-semibold text-[#123D36] underline underline-offset-2" href={telHref}>
            {BUSINESS.phoneDisplay}
          </a>.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Button variant="primary" onClick={() => window.location.reload()}>
            Reload page
          </Button>
          <ButtonLink to={ROUTES.HOME} variant="outline">
            Return to Home
          </ButtonLink>
        </div>
      </div>
    );
  }
}
