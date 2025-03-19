import { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

export default function VideoLayout({ children }: LayoutProps) {
  return (
    <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
      {children}
    </div>
  );
}