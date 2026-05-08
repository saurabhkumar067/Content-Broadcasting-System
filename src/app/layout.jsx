import './globals.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/context/AuthContext';

export const metadata = {
  title:       'BroadcastEd – Content Broadcasting System',
  description: 'Educational content broadcasting platform for teachers, principals, and students.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-surface-950 text-slate-200 font-body antialiased">
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1e293b',
                color: '#f1f5f9',
                border: '1px solid #334155',
                fontFamily: 'var(--font-dm-sans)',
                fontSize: '13px',
                borderRadius: '10px',
              },
              success: {
                iconTheme: { primary: '#4ade80', secondary: '#1e293b' },
              },
              error: {
                iconTheme: { primary: '#f87171', secondary: '#1e293b' },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
