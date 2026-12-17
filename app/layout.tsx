import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import '@fontsource-variable/hanken-grotesk'
import '@fontsource-variable/jetbrains-mono'
import '@/styles/globals.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import SiteChrome from '@/components/layout/SiteChrome'
import { SITE_URL, STUDIO_IMAGE } from '@/lib/metadata'

// Preload the bundled Latin subset and keep Fontsource's other subsets available.
const sans = localFont({
  src: '../node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-sans',
  display: 'swap',
  fallback: ['"Hanken Grotesk Variable"'],
})

// Defaults for pages that set none of their own (the not-found page). Every
// route sets its full metadata through pageMetadata() in lib/metadata.ts.
export const metadata: Metadata = {
  title: 'Sideband · Indie software studio',
  description:
    'Sideband is an indie software studio in Boston. Meet the people behind Clawtrate, EternalMonitor and EternalRichPresence, and explore all our projects.',
  metadataBase: new URL(SITE_URL),
  openGraph: { siteName: 'Sideband', images: [STUDIO_IMAGE] },
  twitter: { card: 'summary_large_image', images: [STUDIO_IMAGE.url] },
}

export const viewport: Viewport = {
  themeColor: '#0b0b0d',
  colorScheme: 'dark',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={sans.variable}>
      <body className="isolate flex min-h-screen flex-col bg-sideband-black font-sans text-body text-sideband-text antialiased">
        <a
          href="#main"
          className="fixed left-4 top-3 z-[200] -translate-y-[200%] rounded-full bg-sideband-text px-4 py-2 text-small font-medium text-sideband-black transition-transform duration-ui ease-out focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        <SiteChrome>
          <Navbar />
        </SiteChrome>
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteChrome>
          <Footer />
        </SiteChrome>
      </body>
    </html>
  )
}
