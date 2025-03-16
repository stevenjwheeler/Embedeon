import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Metadata } from 'next';
import { Provider } from "@/components/ui/provider"

export const metadata: Metadata = {
  title: 'Embedeon',
  description: 'Embedding videos made easy',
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