export interface TechIconSpec {
  accent: string;
  /** Pure SVG primitives designed inside a 24x24 viewBox. */
  markup: string;
}

const ICONS: Record<string, TechIconSpec> = {
  typescript: {
    accent: "#3178C6",
    markup: `
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#3178C6" fill-opacity="0.22" stroke="#3178C6" stroke-width="1.5" />
          <path d="M 5.8 10.5 H 12.2 M 9 10.5 V 18.2" stroke="#93C5FD" stroke-width="1.9" stroke-linecap="square" />
          <path d="M 18.2 11.4 C 17.5 10.6 16.5 10.4 15.4 10.6 C 14.3 10.8 13.7 11.5 13.7 12.3 C 13.7 13.2 14.4 13.7 15.8 14.1 C 17.4 14.5 18.4 15.1 18.4 16.3 C 18.4 17.5 17.3 18.3 15.8 18.3 C 14.5 18.3 13.6 17.8 13.1 17.1" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" />
        `,
  },
  react: {
    accent: "#61DAFB",
    markup: `
          <circle cx="12" cy="12" r="2.2" fill="#61DAFB" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.7" fill="none" stroke="#61DAFB" stroke-width="1.4" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.7" fill="none" stroke="#61DAFB" stroke-width="1.4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.7" fill="none" stroke="#61DAFB" stroke-width="1.4" transform="rotate(120 12 12)" />
        `,
  },
  "next.js": {
    accent: "#E2E8F0",
    markup: `
          <circle cx="12" cy="12" r="9.5" fill="#0F172A" stroke="#E2E8F0" stroke-width="1.4" />
          <path d="M 8.2 16.5 V 7.8 L 16.8 18.2" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          <line x1="15.8" y1="7.8" x2="15.8" y2="13.2" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" />
        `,
  },
  "tailwind css": {
    accent: "#38BDF8",
    markup: `
          <path d="M 7.2 10.6 C 8 7.8 9.8 6.4 12.4 6.4 C 15.6 6.4 16.2 8.8 17.9 9.2 C 19.1 9.5 20.1 9.1 21 7.9 C 20.2 10.7 18.4 12.1 15.8 12.1 C 12.6 12.1 12 9.7 10.3 9.3 C 9.1 9 8.1 9.4 7.2 10.6 Z" fill="#38BDF8" />
          <path d="M 3 16 C 3.8 13.2 5.6 11.8 8.2 11.8 C 11.4 11.8 12 14.2 13.7 14.6 C 14.9 14.9 15.9 14.5 16.8 13.3 C 16 16.1 14.2 17.5 11.6 17.5 C 8.4 17.5 7.8 15.1 6.1 14.7 C 4.9 14.4 3.9 14.8 3 16 Z" fill="#7DD3FC" />
        `,
  },
  "node.js": {
    accent: "#4ADE80",
    markup: `
          <polygon points="12,2.4 20.3,7.2 20.3,16.8 12,21.6 3.7,16.8 3.7,7.2" fill="#4ADE80" fill-opacity="0.16" stroke="#4ADE80" stroke-width="1.5" stroke-linejoin="round" />
          <polygon points="12,6.4 16.8,9.2 16.8,14.8 12,17.6 7.2,14.8 7.2,9.2" fill="none" stroke="#86EFAC" stroke-width="1.2" stroke-linejoin="round" />
          <circle cx="12" cy="12" r="2" fill="#4ADE80" />
        `,
  },
  postgresql: {
    accent: "#60A5FA",
    markup: `
          <ellipse cx="12" cy="6.4" rx="7.6" ry="3.1" fill="#60A5FA" fill-opacity="0.24" stroke="#60A5FA" stroke-width="1.5" />
          <path d="M 4.4 6.4 V 17.6 C 4.4 19.3 7.8 20.7 12 20.7 C 16.2 20.7 19.6 19.3 19.6 17.6 V 6.4" fill="none" stroke="#60A5FA" stroke-width="1.5" />
          <path d="M 4.4 12 C 4.4 13.7 7.8 15.1 12 15.1 C 16.2 15.1 19.6 13.7 19.6 12" fill="none" stroke="#93C5FD" stroke-width="1.3" />
          <circle cx="16.2" cy="10.2" r="1.2" fill="#E0F2FE" />
        `,
  },
  fastapi: {
    accent: "#10B981",
    markup: `
          <circle cx="12" cy="12" r="9.4" fill="#10B981" fill-opacity="0.18" stroke="#10B981" stroke-width="1.5" />
          <polygon points="13.2,5.4 7.4,13.2 11.8,13.2 10.6,18.8 16.8,10.8 12.2,10.8" fill="#34D399" />
        `,
  },
  redis: {
    accent: "#F43F5E",
    markup: `
          <polygon points="12,4.4 20.4,8.2 12,12 3.6,8.2" fill="#F43F5E" fill-opacity="0.32" stroke="#FB7185" stroke-width="1.3" stroke-linejoin="round" />
          <polyline points="3.6,12.2 12,16 20.4,12.2" fill="none" stroke="#F43F5E" stroke-width="1.5" stroke-linejoin="round" />
          <polyline points="3.6,16.1 12,19.9 20.4,16.1" fill="none" stroke="#BE123C" stroke-width="1.5" stroke-linejoin="round" />
          <circle cx="12" cy="8.2" r="1.3" fill="#FFFFFF" />
        `,
  },
  python: {
    accent: "#FACC15",
    markup: `
          <path d="M 12 3.2 C 8.4 3.2 8.7 4.8 8.7 4.8 V 7.2 H 13.2 V 8.2 H 6.8 C 6.8 8.2 4 7.9 4 11.8 C 4 15.7 6.5 15.5 6.5 15.5 H 8 V 13.5 C 8 13.5 7.9 11 10.5 11 H 14.3 C 14.3 11 16.5 11 16.5 8.8 V 5.4 C 16.5 5.4 16.8 3.2 12 3.2 Z" fill="#38BDF8" fill-opacity="0.9" />
          <path d="M 12 20.8 C 15.6 20.8 15.3 19.2 15.3 19.2 V 16.8 H 10.8 V 15.8 H 17.2 C 17.2 15.8 20 16.1 20 12.2 C 20 8.3 17.5 8.5 17.5 8.5 H 16 V 10.5 C 16 10.5 16.1 13 13.5 13 H 9.7 C 9.7 13 7.5 13 7.5 15.2 V 18.6 C 7.5 18.6 7.2 20.8 12 20.8 Z" fill="#FACC15" fill-opacity="0.92" />
          <circle cx="10.2" cy="5.7" r="0.95" fill="#060B18" />
          <circle cx="13.8" cy="18.3" r="0.95" fill="#060B18" />
        `,
  },
  "llm / rag": {
    accent: "#C084FC",
    markup: `
          <path d="M 12 3.2 L 13.9 9.4 L 20.2 11.4 L 13.9 13.4 L 12 19.6 L 10.1 13.4 L 3.8 11.4 L 10.1 9.4 Z" fill="#C084FC" fill-opacity="0.28" stroke="#D8B4FE" stroke-width="1.35" stroke-linejoin="round" />
          <circle cx="18.2" cy="5.6" r="1.4" fill="#38BDF8" />
          <circle cx="5.8" cy="17.8" r="1.2" fill="#F59E0B" />
        `,
  },
  pgvector: {
    accent: "#A855F7",
    markup: `
          <polygon points="12,3.4 19.6,7.6 19.6,16.4 12,20.6 4.4,16.4 4.4,7.6" fill="#A855F7" fill-opacity="0.16" stroke="#A855F7" stroke-width="1.4" stroke-linejoin="round" />
          <polyline points="4.4,7.6 12,11.8 19.6,7.6" fill="none" stroke="#C084FC" stroke-width="1.1" />
          <line x1="12" y1="11.8" x2="12" y2="20.6" stroke="#C084FC" stroke-width="1.1" />
          <line x1="8" y1="15.2" x2="16.4" y2="7.2" stroke="#38BDF8" stroke-width="1.7" stroke-linecap="round" />
          <circle cx="16.4" cy="7.2" r="1.5" fill="#FFFFFF" />
        `,
  },
  "system design": {
    accent: "#F59E0B",
    markup: `
          <rect x="8.5" y="3.2" width="7" height="4.8" rx="1.4" fill="#F59E0B" fill-opacity="0.26" stroke="#F59E0B" stroke-width="1.3" />
          <rect x="3" y="15.8" width="5.2" height="4.8" rx="1.2" fill="#F59E0B" fill-opacity="0.18" stroke="#FBBF24" stroke-width="1.2" />
          <rect x="9.4" y="15.8" width="5.2" height="4.8" rx="1.2" fill="#F59E0B" fill-opacity="0.18" stroke="#FBBF24" stroke-width="1.2" />
          <rect x="15.8" y="15.8" width="5.2" height="4.8" rx="1.2" fill="#F59E0B" fill-opacity="0.18" stroke="#FBBF24" stroke-width="1.2" />
          <path d="M 12 8 V 12 M 5.6 15.8 V 12 H 18.4 V 15.8 M 12 12 V 15.8" fill="none" stroke="#FDE68A" stroke-width="1.25" />
        `,
  },
  docker: {
    accent: "#38BDF8",
    markup: `
          <rect x="5.4" y="9.2" width="2.8" height="2.4" rx="0.4" fill="#7DD3FC" />
          <rect x="8.8" y="9.2" width="2.8" height="2.4" rx="0.4" fill="#38BDF8" />
          <rect x="12.2" y="9.2" width="2.8" height="2.4" rx="0.4" fill="#7DD3FC" />
          <rect x="8.8" y="6.2" width="2.8" height="2.4" rx="0.4" fill="#38BDF8" />
          <rect x="12.2" y="6.2" width="2.8" height="2.4" rx="0.4" fill="#38BDF8" />
          <path d="M 3.2 13 H 18.4 C 19.6 13 20.6 12.3 21.1 11.4 C 21.4 13.6 20.1 18.6 12.2 18.6 C 6.4 18.6 3.5 16.4 3.2 13 Z" fill="#38BDF8" fill-opacity="0.28" stroke="#38BDF8" stroke-width="1.4" stroke-linejoin="round" />
          <circle cx="15.6" cy="15.4" r="0.9" fill="#FFFFFF" />
        `,
  },
  "github actions": {
    accent: "#818CF8",
    markup: `
          <circle cx="12" cy="12" r="9" fill="#818CF8" fill-opacity="0.16" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="38 10" />
          <polygon points="10,8.2 16.6,12 10,15.8" fill="#C7D2FE" />
          <circle cx="18.6" cy="6.6" r="1.7" fill="#38BDF8" />
        `,
  },
  "linux / git": {
    accent: "#FB923C",
    markup: `
          <circle cx="7.5" cy="6.2" r="2.2" fill="#FB923C" />
          <circle cx="7.5" cy="17.8" r="2.2" fill="#FB923C" />
          <circle cx="16.8" cy="10.2" r="2.2" fill="#FDBA74" />
          <path d="M 7.5 8.4 V 15.6 M 7.5 14 C 7.5 11.6 16.8 12.6 16.8 12.4" fill="none" stroke="#FB923C" stroke-width="1.7" stroke-linecap="round" />
        `,
  },
  "vercel / cloud": {
    accent: "#F8FAFC",
    markup: `
          <polygon points="12,4.4 20.4,19 3.6,19" fill="#F8FAFC" fill-opacity="0.92" />
          <polyline points="5.4,18.2 12,6.6 18.6,18.2" fill="none" stroke="#38BDF8" stroke-width="0.9" opacity="0.65" />
        `,
  },
};

export function getTechIcon(name: string): TechIconSpec {
  const key = name.trim().toLowerCase();
  const found = ICONS[key];
  if (found) return found;

  return {
    accent: "#38BDF8",
    markup: `
          <polygon points="12,3.5 19.5,7.8 19.5,16.2 12,20.5 4.5,16.2 4.5,7.8" fill="#38BDF8" fill-opacity="0.18" stroke="#38BDF8" stroke-width="1.4" />
          <circle cx="12" cy="12" r="2.3" fill="#E0F2FE" />
        `,
  };
}
