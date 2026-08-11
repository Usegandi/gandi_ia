import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import * as Sentry from '@sentry/react'
import { SentryErrorBoundary } from './components/common/SentryErrorBoundary.tsx'

// Conditionally initialize Sentry based on environment DSN availability
const sentryDsn = import.meta.env.VITE_SENTRY_DSN
if (sentryDsn) {
    Sentry.init({
        dsn: sentryDsn,
        environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || 'production',
        tracesSampleRate: parseFloat(import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE || '0.1'),
        integrations: [
            new Sentry.BrowserTracing({
                tracePropagationTargets: ['localhost', /^\//],
            }),
            new Sentry.Replay(),
        ],
        replaysSessionSampleRate: 0.1,
        replaysOnErrorSampleRate: 1.0,
    })
}

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <SentryErrorBoundary>
            <App />
        </SentryErrorBoundary>
    </React.StrictMode>,
)

