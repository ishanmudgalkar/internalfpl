import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FPL Trio Showdown',
  description: 'Weekly FPL wager and net profit tracker',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body>{children}</body>
    </html>
  );
}
