import type { Metadata } from 'next';import './globals.css';
export const dynamic = 'force-dynamic';
export const metadata:Metadata={title:'Find Your Medicine | Kenya Medicine Availability',description:'Find participating healthcare facilities reporting medicine availability across Kenya.',icons:{icon:'/dawalink-logo-cropped.png'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
