import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

/** iOS home-screen icon: the same mark as icon.svg, square (iOS rounds the corners). */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#123f2f' }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <path d="M14 16h29v7L24 41h20v7H14v-7l19-18H14z" fill="#f5f0e8" />
          <circle cx="51" cy="17" r="4.5" fill="#d4ef6a" />
        </svg>
      </div>
    ),
    size,
  );
}
