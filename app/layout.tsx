import '@mantine/core/styles.css';

import AuthGuard from '@/components/AuthGuard';

import { ColorSchemeScript, mantineHtmlProps, MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import '@mantine/notifications/styles.css';
import { theme } from '../theme';


export const metadata = {
  title: 'Synapse',
  description: 'Your intelligent assistant for internal documentation.',
};

export default function RootLayout({ children }: { children: any }) {
  console.log("RootLayout is rendering. AuthGuard should be next.");


  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript />
        <link rel="shortcut icon" href="/favicon.svg" />
        <meta
          name="viewport"
          content="minimum-scale=1, initial-scale=1, width=device-width, user-scalable=no"
        />
      </head>
      <body>
        <MantineProvider theme={theme}>
          <AuthGuard>{children}</AuthGuard>
          <Notifications />


        </MantineProvider>
      </body>
    </html>
  );
}
