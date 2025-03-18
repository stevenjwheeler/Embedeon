import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Metadata } from 'next';
import { Provider } from "@/components/ui/provider"

export const metadata: Metadata = {
  title: 'Embedeon',
  description: 'Embedeon is a free service that lets you upload videos and generate embeds to use in various places such as Patreon.',
  authors: [{ name: 'Embedeon', url: 'https://embedeon.oasislab.co.uk' }],
  generator: 'Embedeon',
  applicationName: 'Embedeon',
  publisher: 'Embedeon',
  creator: 'Embedeon',
  keywords: ['video', 'embedeon', 'player', 'embed'],
  metadataBase: new URL('https://embedeon.oasislab.co.uk'),
  openGraph: {
    siteName: 'Embedeon',
    type: 'website',
    title: 'Embedeon',
    description: 'Emebedding videos made easy',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png' }
    ],
    other: [
      { url: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ]
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Additional global meta tags for Embedly */}
        <meta name="author" content="Embedeon" />
        <meta name="provider" content="Embedeon" />
        <meta name="service-name" content="Embedeon" />
        <meta name="embedlyProvider" content="Embedeon" />
        <meta name="embedly:provider" content="Embedeon" />
        <meta name="embedly:provider-name" content="Embedeon" />
      </head>
      <body>
        <Provider>
          {children}
          <Analytics />
          <SpeedInsights />
        </Provider>
      </body>
    </html>
  );
}