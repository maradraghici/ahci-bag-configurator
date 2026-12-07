interface WaveSVGProps {
  fill: string;
}

export const WaveSVG = ({ fill }: WaveSVGProps) => (
  <svg viewBox="0 0 400 14" preserveAspectRatio="none" className="w-full h-full">
    <path d="M0 7 Q 25 0 50 7 T 100 7 T 150 7 T 200 7 T 250 7 T 300 7 T 350 7 T 400 7 V14 H0 Z" fill={fill} />
  </svg>
);
