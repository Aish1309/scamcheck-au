import { Inter, Raleway } from 'next/font/google';
import './globals.css';
import Header from '../components/Header/Header';
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const raleway = Raleway({ subsets: ['latin'], variable: '--font-raleway', weight: ['500', '600', '700'], display: 'swap' });

export const metadata = {
  title: 'ScamCheck AU — Is this message a scam?',
  description: 'A calm, plain-English second opinion for suspicious messages in Australia.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-AU" className={`${inter.variable} ${raleway.variable}`}>
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
