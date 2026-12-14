import challengeHtml from './challenge.html?raw';

// The Beijing AI and Fusion Challenge planning page is a self-contained document
// with its own styles and navigation, so it is returned as-is instead of being
// rendered inside the site layout. Its pictures live in public/images/beijing-challenge.
export function GET() {
  return new Response(challengeHtml, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
