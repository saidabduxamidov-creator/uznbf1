import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 20, ...props }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "square" as const,
    "aria-hidden": true,
    focusable: false,
    ...props,
  };
}

export const ArrowRight = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);

export const ArrowUpRight = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

export const ArrowLeft = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M20 12H5M11 6l-6 6 6 6" />
  </svg>
);

export const SearchIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 5 5" />
  </svg>
);

export const CloseIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 5l14 14M19 5 5 19" />
  </svg>
);

export const DocumentIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M6 2.75h8l4 4v14.5H6z" />
    <path d="M14 2.75v4h4M9 12h6M9 15.5h6M9 19h4" />
  </svg>
);

export const DownloadIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 3v12M6.5 10l5.5 5.5 5.5-5.5M4 20.5h16" />
  </svg>
);

export const CheckIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="m4.5 12.5 5 5 10-11" />
  </svg>
);

export const AlertIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5.5M12 16v.5" />
  </svg>
);

/* Benefit / programme pictograms — thin, geometric, consistent weight. */
export const ParticipateIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="6" r="2.5" />
    <path d="M5 21v-4.5l7-5 7 5V21M9.5 21v-4h5v4" />
  </svg>
);
export const CommunityIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="7" cy="8" r="2.5" />
    <circle cx="17" cy="8" r="2.5" />
    <circle cx="12" cy="13" r="2.5" />
    <path d="M3 20c.5-3 2-4.5 4-4.5M21 20c-.5-3-2-4.5-4-4.5M7.5 21c.5-2.5 2.2-4 4.5-4s4 1.5 4.5 4" />
  </svg>
);
export const InitiativeIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 3v3M4.2 6.2l2.1 2.1M19.8 6.2l-2.1 2.1M9 17.5h6M10 21h4" />
    <path d="M8.5 14.5a5 5 0 1 1 7 0c-.8.8-1 1.5-1 3h-5c0-1.5-.2-2.2-1-3Z" />
  </svg>
);
export const InformationIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 4.5h16v12H9l-5 4z" />
    <path d="M8.5 9h7M8.5 12.5h4.5" />
  </svg>
);

export const TelegramIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M21 4 3 11l6 2.5M21 4l-3 16-6.5-5M21 4 9 13.5v5.5l2.5-4" />
  </svg>
);
export const InstagramIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
    <circle cx="12" cy="12" r="4" />
    <path d="M17 7v.01" />
  </svg>
);
export const FacebookIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M14 21v-8h3l.5-3.5H14V7.5c0-1 .5-1.5 1.5-1.5H18V3h-3c-2.8 0-4.5 1.7-4.5 4.5v2H8V13h2.5v8" />
  </svg>
);
export const YoutubeIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
    <path d="m10 9 5 3-5 3z" />
  </svg>
);
export const PlayIcon = (p: IconProps) => (
  <svg {...base(p)} fill="currentColor" stroke="none">
    <path d="M8 5.2v13.6a.6.6 0 0 0 .92.5l10.6-6.8a.6.6 0 0 0 0-1L8.92 4.7A.6.6 0 0 0 8 5.2Z" />
  </svg>
);
export const PauseIcon = (p: IconProps) => (
  <svg {...base(p)} fill="currentColor" stroke="none">
    <rect x="6.5" y="5" width="3.6" height="14" rx=".6" />
    <rect x="13.9" y="5" width="3.6" height="14" rx=".6" />
  </svg>
);
export const VolumeIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" />
  </svg>
);
export const MutedIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    <path d="m16 9.5 5 5M21 9.5l-5 5" />
  </svg>
);
export const ExpandIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
  </svg>
);
export const ShrinkIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" />
  </svg>
);
export const ReplayIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4v4h4" />
  </svg>
);
export const BackIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M11 7 6 12l5 5M18 7l-5 5 5 5" />
  </svg>
);
export const ForwardIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="m13 7 5 5-5 5M6 7l5 5-5 5" />
  </svg>
);
export const ShareIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 15V3.5M7.5 8 12 3.5 16.5 8" />
    <path d="M5 11.5V20h14v-8.5" />
  </svg>
);
export const ChevronLeft = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="m14.5 5-7 7 7 7" />
  </svg>
);
export const ChevronRight = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="m9.5 5 7 7-7 7" />
  </svg>
);
