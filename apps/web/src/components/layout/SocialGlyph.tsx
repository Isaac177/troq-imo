import type { GlyphShape } from '@/types/social/social';

type Props = { shapes: GlyphShape[] };

export default function SocialGlyph({ shapes }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="social-glyph size-[18px]">
      {shapes.map((shape, index) => {
        if (shape.kind === 'path') return <path key={index} d={shape.d} pathLength={1} />;
        if (shape.kind === 'rect') return <rect key={index} x={shape.x} y={shape.y} width={shape.width} height={shape.height} rx={shape.rx} pathLength={1} />;
        return <circle key={index} cx={shape.cx} cy={shape.cy} r={shape.r} fill={shape.fill ? 'currentColor' : 'none'} stroke={shape.fill ? 'none' : 'currentColor'} pathLength={shape.fill ? undefined : 1} />;
      })}
    </svg>
  );
}
