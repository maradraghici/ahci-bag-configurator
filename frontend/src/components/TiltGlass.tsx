import type { HTMLAttributes, ReactNode } from 'react';
import { useTilt } from '../hooks/useTilt';

interface TiltGlassProps extends HTMLAttributes<HTMLDivElement> {
  as?: 'div' | 'section' | 'article';
  /** Maximum tilt in degrees. */
  tilt?: number;
  children?: ReactNode;
}

export const TiltGlass = ({ as: Tag = 'div', className = '', tilt = 6, children, ...rest }: TiltGlassProps) => {
  const ref = useTilt<HTMLDivElement>(tilt);
  return (
    <Tag ref={ref} className={`lg tilt ${className}`} {...rest}>
      {children}
    </Tag>
  );
};
