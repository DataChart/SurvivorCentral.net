// Original artwork for sliding tile puzzles, drawn as SVG so the tiles
// can each show one slice of the picture. No show logos or imagery.

const scenes: Record<string, string> = {
  sunset: `
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb36b"/><stop offset=".55" stop-color="#ff7a45"/><stop offset="1" stop-color="#c2410c"/></linearGradient></defs>
    <rect width="300" height="300" fill="url(#sky)"/>
    <circle cx="150" cy="170" r="55" fill="#ffe08a"/>
    <rect y="185" width="300" height="115" fill="#0a4558"/>
    <path d="M0 200 Q75 190 150 200 T300 200 V215 Q225 205 150 215 T0 215z" fill="#2b9db3" opacity=".8"/>
    <path d="M0 240 Q75 230 150 240 T300 240 V252 Q225 244 150 252 T0 252z" fill="#2b9db3" opacity=".6"/>
    <path d="M20 190 q40 -40 90 0z" fill="#3f7a3a"/>
    <path d="M60 150 q5 -40 -4 -70" stroke="#5b3a1a" stroke-width="6" fill="none"/>
    <path d="M56 80 q-30 -5 -45 15 M56 80 q30 -10 45 8 M56 80 q-10 -25 -35 -28 M56 80 q15 -25 38 -22" stroke="#2c5a29" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  reef: `
    <rect width="300" height="300" fill="#0d5c78"/>
    <rect y="0" width="300" height="60" fill="#2b9db3" opacity=".6"/>
    <path d="M0 250 Q60 220 120 250 T240 245 T300 250 V300 H0z" fill="#e9d3a8"/>
    <g fill="#d9561f"><path d="M40 250 q-10 -50 5 -80 q5 30 10 20 q5 -25 15 -30 q-5 40 -10 90z"/><path d="M230 250 q-5 -40 10 -70 q8 25 4 70z"/></g>
    <g fill="#f6b26b"><ellipse cx="150" cy="120" rx="40" ry="18"/><path d="M190 120 l25 -18 v36z"/><circle cx="125" cy="115" r="4" fill="#13313d"/></g>
    <g fill="#ffe08a"><ellipse cx="80" cy="185" rx="22" ry="10"/><path d="M102 185 l14 -10 v20z"/></g>
    <g fill="#fff" opacity=".5"><circle cx="210" cy="80" r="6"/><circle cx="220" cy="60" r="4"/><circle cx="215" cy="42" r="3"/></g>
    <path d="M270 250 q-20 -60 0 -110 q20 50 0 110" fill="#3f7a3a"/>
    <path d="M160 255 l15 -25 l15 25z" fill="#b8431a"/>`,
  palms: `
    <rect width="300" height="300" fill="#bfe6ee"/>
    <circle cx="240" cy="60" r="30" fill="#ffd166"/>
    <rect y="200" width="300" height="100" fill="#2b9db3"/>
    <path d="M0 215 Q150 185 300 215 V300 H0z" fill="#f2deb0"/>
    <g stroke="#5b3a1a" stroke-width="9" fill="none" stroke-linecap="round"><path d="M90 230 q-15 -70 10 -140"/><path d="M200 235 q20 -60 -5 -120"/></g>
    <g stroke="#3f7a3a" stroke-width="10" fill="none" stroke-linecap="round"><path d="M100 90 q-40 -10 -60 20 M100 90 q40 -15 62 12 M100 90 q-20 -35 -50 -38 M100 90 q20 -35 50 -30"/><path d="M195 115 q-40 -10 -60 18 M195 115 q40 -12 60 14 M195 115 q-15 -35 -45 -36 M195 115 q22 -32 52 -26"/></g>
    <g fill="#8a5a2b"><circle cx="96" cy="98" r="6"/><circle cx="106" cy="100" r="6"/><circle cx="192" cy="122" r="6"/></g>
    <path d="M20 260 q30 -12 60 0" stroke="#fff" stroke-width="4" fill="none"/>`,
};

export function sceneDataUrl(name: string): string {
  const body = scenes[name] ?? scenes.sunset;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">${body}</svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}
