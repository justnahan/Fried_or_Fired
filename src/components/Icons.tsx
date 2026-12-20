import React from 'react';

/**
 * Custom Taiwanese night-market fried chicken stall hero banner (pure SVG).
 */
export const StallHeroBanner: React.FC = () => (
  <svg
    viewBox="0 0 320 116"
    role="img"
    aria-label="巷口黃金炸物攤插圖"
    style={{ display: 'block', width: '100%', height: 'auto', maxWidth: 320, margin: '0 auto' }}
  >
    {/* Warm night-market backdrop */}
    <rect x="4" y="4" width="312" height="108" rx="14" fill="#FAF3E3" stroke="#231B14" strokeWidth="2.2" />

    {/* Hanging warm lantern glow */}
    <circle cx="52" cy="40" r="18" fill="#F2B84B" opacity="0.28" />
    <circle cx="268" cy="40" r="18" fill="#F2B84B" opacity="0.28" />

    {/* Lanterns */}
    <line x1="52" y1="22" x2="52" y2="28" stroke="#231B14" strokeWidth="2" />
    <ellipse cx="52" cy="39" rx="11" ry="12" fill="#C63623" stroke="#231B14" strokeWidth="2" />
    <text x="52" y="43" textAnchor="middle" fontSize="10" fontWeight="900" fill="#FFF8EB">炸</text>

    <line x1="268" y1="22" x2="268" y2="28" stroke="#231B14" strokeWidth="2" />
    <ellipse cx="268" cy="39" rx="11" ry="12" fill="#C63623" stroke="#231B14" strokeWidth="2" />
    <text x="268" y="43" textAnchor="middle" fontSize="10" fontWeight="900" fill="#FFF8EB">香</text>

    {/* Stall Awning */}
    <path d="M18 10 H302 L306 25 H14 Z" fill="#C63623" stroke="#231B14" strokeWidth="2" strokeLinejoin="round" />
    <rect x="46" y="10" width="26" height="15" fill="#FFF8EB" />
    <rect x="98" y="10" width="26" height="15" fill="#FFF8EB" />
    <rect x="150" y="10" width="26" height="15" fill="#FFF8EB" />
    <rect x="202" y="10" width="26" height="15" fill="#FFF8EB" />
    <rect x="254" y="10" width="26" height="15" fill="#FFF8EB" />
    <path d="M18 10 H302 L306 25 H14 Z" fill="none" stroke="#231B14" strokeWidth="2" strokeLinejoin="round" />

    {/* Counter top */}
    <rect x="24" y="88" width="272" height="18" rx="4" fill="#E9D7B6" stroke="#231B14" strokeWidth="2" />
    <line x1="24" y1="94" x2="296" y2="94" stroke="#B49B74" strokeWidth="1.5" strokeDasharray="5 4" />

    {/* Centerpiece: Kraft paper bag overflowing with popcorn chicken & basil */}
    <g transform="translate(115, 34)">
      {/* Steam wisps */}
      <path d="M22 4 Q19 -2 24 -7" fill="none" stroke="#B49B74" strokeWidth="2" strokeLinecap="round" />
      <path d="M46 2 Q43 -4 48 -9" fill="none" stroke="#B49B74" strokeWidth="2" strokeLinecap="round" />
      <path d="M68 5 Q65 -1 70 -6" fill="none" stroke="#B49B74" strokeWidth="2" strokeLinecap="round" />

      {/* Golden crispy chicken pieces */}
      <circle cx="24" cy="24" r="10" fill="#E69A28" stroke="#231B14" strokeWidth="2" />
      <circle cx="42" cy="18" r="11.5" fill="#D48016" stroke="#231B14" strokeWidth="2" />
      <circle cx="62" cy="22" r="10.5" fill="#F2B84B" stroke="#231B14" strokeWidth="2" />
      <circle cx="33" cy="28" r="8.5" fill="#F2B84B" stroke="#231B14" strokeWidth="1.8" />
      <circle cx="53" cy="29" r="9" fill="#E69A28" stroke="#231B14" strokeWidth="1.8" />

      {/* Basil leaves */}
      <path d="M37 14 C34 6, 44 4, 46 12 C44 15, 39 15, 37 14 Z" fill="#296B47" stroke="#231B14" strokeWidth="1.5" />
      <path d="M58 14 C62 7, 71 9, 67 16 C63 18, 60 16, 58 14 Z" fill="#3B875C" stroke="#231B14" strokeWidth="1.5" />

      {/* Paper bag */}
      <path d="M12 29 L18 56 H72 L78 29 Z" fill="#F3E1BD" stroke="#231B14" strokeWidth="2" strokeLinejoin="round" />
      <rect x="26" y="37" width="38" height="13" rx="3" fill="#FFFDF7" stroke="#C63623" strokeWidth="1.4" />
      <text x="45" y="47" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#C63623">鹹酥雞</text>
    </g>

    {/* Left dish: Tempura skewers */}
    <g transform="translate(48, 56)">
      <line x1="22" y1="34" x2="22" y2="2" stroke="#9C7B4F" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="8" y="8" width="28" height="8" rx="4" fill="#F2C366" stroke="#231B14" strokeWidth="1.8" />
      <rect x="10" y="19" width="24" height="8" rx="4" fill="#E6AE43" stroke="#231B14" strokeWidth="1.8" />
    </g>

    {/* Right dish: Golden cutlet / sweet potato */}
    <g transform="translate(222, 54)">
      <path d="M4 22 C4 10, 18 5, 32 9 C40 12, 41 24, 34 31 C24 37, 6 33, 4 22 Z" fill="#DC891C" stroke="#231B14" strokeWidth="2" />
      <circle cx="15" cy="18" r="1.5" fill="#FFF3D6" />
      <circle cx="24" cy="15" r="1.5" fill="#FFF3D6" />
      <circle cx="28" cy="24" r="1.5" fill="#FFF3D6" />
    </g>
  </svg>
);

/**
 * Distinct, appetizing vector silhouettes for fried chicken stall items.
 * Never relies on color alone to distinguish food items.
 */
export const FoodIcon: React.FC<{ type: string; size?: number }> = ({
  type,
  size = 44,
}) => {
  const renderShape = () => {
    switch (type) {
      case 'popcorn':
      case 'popcorn_large':
        return (
          <>
            <circle cx="14" cy="15" r="5.2" fill="#E59A29" stroke="#231B14" strokeWidth="1.6" />
            <circle cx="23" cy="13" r="5.8" fill="#D48016" stroke="#231B14" strokeWidth="1.6" />
            <circle cx="29" cy="17" r="4.8" fill="#F2B84B" stroke="#231B14" strokeWidth="1.6" />
            <path d="M18 10 C18 6, 23 5, 24 10 Z" fill="#296B47" stroke="#231B14" strokeWidth="1.1" />
            <path d="M7 19 L10 34 H30 L33 19 Z" fill="#F0DCBA" stroke="#231B14" strokeWidth="1.8" strokeLinejoin="round" />
            {type === 'popcorn_large' ? (
              <text x="20" y="30" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#C63623">
                大
              </text>
            ) : (
              <line x1="13" y1="26" x2="27" y2="26" stroke="#C63623" strokeWidth="1.5" strokeDasharray="3 2" />
            )}
          </>
        );
      case 'cutlet':
        return (
          <>
            <path
              d="M7 22 C7 11, 18 7, 29 10 C35 12, 36 23, 30 29 C23 34, 9 31, 7 22 Z"
              fill="#DC8B1D"
              stroke="#231B14"
              strokeWidth="1.8"
            />
            <circle cx="15" cy="17" r="1.2" fill="#FFF3D4" />
            <circle cx="22" cy="15" r="1.2" fill="#FFF3D4" />
            <circle cx="26" cy="23" r="1.2" fill="#FFF3D4" />
            <circle cx="17" cy="25" r="1.2" fill="#FFF3D4" />
          </>
        );
      case 'drumstick':
        return (
          <>
            <path
              d="M26 25 L33 32"
              stroke="#FFF8EB"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M26 25 L33 32 M31 34 C33 35, 35 33, 34 31"
              stroke="#231B14"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <ellipse
              cx="18"
              cy="17"
              rx="11"
              ry="8.5"
              transform="rotate(-25 18 17)"
              fill="#D48016"
              stroke="#231B14"
              strokeWidth="1.8"
            />
            <circle cx="15" cy="15" r="1.3" fill="#FFF3D4" />
            <circle cx="21" cy="14" r="1.3" fill="#FFF3D4" />
          </>
        );
      case 'wings':
        return (
          <>
            <path
              d="M6 25 C8 13, 19 9, 33 12 C31 22, 24 27, 16 29 L8 30 Z"
              fill="#E29424"
              stroke="#231B14"
              strokeWidth="1.8"
            />
            <path d="M14 21 Q21 16 28 17" fill="none" stroke="#9B5808" strokeWidth="1.4" strokeLinecap="round" />
          </>
        );
      case 'cartilage':
        return (
          <>
            <polygon
              points="20,8 33,30 7,30"
              fill="#D97324"
              stroke="#231B14"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="16" cy="24" r="2" fill="#C63623" />
            <circle cx="23" cy="21" r="2.2" fill="#C63623" />
            <circle cx="20" cy="15" r="1.5" fill="#C63623" />
          </>
        );
      case 'squid':
        return (
          <>
            <circle cx="16" cy="17" r="7" fill="none" stroke="#E29B34" strokeWidth="4.8" />
            <circle cx="16" cy="17" r="7" fill="none" stroke="#231B14" strokeWidth="1.4" />
            <circle cx="26" cy="24" r="6.2" fill="none" stroke="#F0B54B" strokeWidth="4.2" />
            <circle cx="26" cy="24" r="6.2" fill="none" stroke="#231B14" strokeWidth="1.4" />
          </>
        );
      case 'tempura':
        return (
          <>
            <line x1="20" y1="6" x2="20" y2="35" stroke="#9C7B4F" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="7" y="11" width="26" height="7" rx="3.5" fill="#F2C469" stroke="#231B14" strokeWidth="1.6" />
            <rect x="8" y="21" width="24" height="7" rx="3.5" fill="#E6AF48" stroke="#231B14" strokeWidth="1.6" />
          </>
        );
      case 'rice_blood':
        return (
          <>
            <line x1="20" y1="7" x2="20" y2="35" stroke="#9C7B4F" strokeWidth="2.2" strokeLinecap="round" />
            <rect
              x="9"
              y="10"
              width="22"
              height="18"
              rx="2.5"
              fill="#4A3A35"
              stroke="#231B14"
              strokeWidth="1.8"
            />
            <circle cx="14" cy="15" r="1" fill="#A99991" />
            <circle cx="23" cy="17" r="1" fill="#A99991" />
            <circle cx="18" cy="23" r="1" fill="#A99991" />
          </>
        );
      case 'tofu':
      case 'dried_tofu':
      case 'tofu_skin':
        return (
          <>
            <rect
              x="8"
              y="12"
              width="24"
              height="16"
              rx="3"
              fill={type === 'dried_tofu' ? '#A46A39' : '#F4DFB0'}
              stroke="#231B14"
              strokeWidth="1.8"
            />
            <line x1="20" y1="12" x2="20" y2="28" stroke="#231B14" strokeWidth="1.4" strokeDasharray="2 2" />
            {type === 'tofu_skin' && (
              <>
                <circle cx="27" cy="15" r="2.6" fill="#C63623" />
                <circle cx="14" cy="23" r="2" fill="#C63623" />
              </>
            )}
          </>
        );
      case 'sausage':
        return (
          <>
            <line x1="20" y1="6" x2="20" y2="35" stroke="#9C7B4F" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="8" y="11" width="24" height="7" rx="3.5" fill="#C9523E" stroke="#231B14" strokeWidth="1.6" />
            <rect x="8" y="21" width="24" height="7" rx="3.5" fill="#C9523E" stroke="#231B14" strokeWidth="1.6" />
          </>
        );
      case 'nuggets':
        return (
          <>
            <rect x="7" y="10" width="12" height="9" rx="4" fill="#E39A2A" stroke="#231B14" strokeWidth="1.6" />
            <rect x="21" y="12" width="12" height="9" rx="4" fill="#D48016" stroke="#231B14" strokeWidth="1.6" />
            <rect x="13" y="22" width="13" height="9" rx="4" fill="#F2B84B" stroke="#231B14" strokeWidth="1.6" />
          </>
        );
      case 'green_beans':
        return (
          <>
            <path d="M8 25 Q20 11 32 14" fill="none" stroke="#296B47" strokeWidth="4.8" strokeLinecap="round" />
            <path d="M10 30 Q22 18 33 22" fill="none" stroke="#3F8E62" strokeWidth="4.2" strokeLinecap="round" />
            <circle cx="18" cy="18" r="1.4" fill="#FFF8EB" />
            <circle cx="25" cy="22" r="1.4" fill="#FFF8EB" />
          </>
        );
      case 'broccoli':
        return (
          <>
            <rect x="17" y="22" width="6" height="11" rx="2" fill="#8CC084" stroke="#231B14" strokeWidth="1.6" />
            <circle cx="14" cy="18" r="6" fill="#296B47" stroke="#231B14" strokeWidth="1.6" />
            <circle cx="26" cy="18" r="6" fill="#296B47" stroke="#231B14" strokeWidth="1.6" />
            <circle cx="20" cy="13" r="6.5" fill="#3B845B" stroke="#231B14" strokeWidth="1.6" />
          </>
        );
      case 'mushroom':
        return (
          <>
            <rect x="14" y="17" width="12" height="15" rx="3" fill="#F4EAD7" stroke="#231B14" strokeWidth="1.8" />
            <path d="M10 18 C10 10, 30 10, 30 18 Z" fill="#A67C52" stroke="#231B14" strokeWidth="1.8" />
          </>
        );
      case 'fries':
      case 'sweet_potato':
        return (
          <>
            <rect x="9" y="9" width="4.5" height="22" rx="1.5" fill={type === 'sweet_potato' ? '#E38328' : '#F3C754'} stroke="#231B14" strokeWidth="1.4" />
            <rect x="17.5" y="7" width="4.5" height="24" rx="1.5" fill={type === 'sweet_potato' ? '#D46D1E' : '#E8B238'} stroke="#231B14" strokeWidth="1.4" />
            <rect x="26" y="11" width="4.5" height="20" rx="1.5" fill={type === 'sweet_potato' ? '#E38328' : '#F3C754'} stroke="#231B14" strokeWidth="1.4" />
            {type === 'sweet_potato' && (
              <>
                <circle cx="11" cy="15" r="1.2" fill="#C63623" />
                <circle cx="20" cy="13" r="1.2" fill="#C63623" />
              </>
            )}
          </>
        );
      case 'taro':
        return (
          <polygon
            points="9,28 20,9 31,28"
            fill="#9B7CA6"
            stroke="#231B14"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        );
      case 'tea':
      case 'jelly':
        return (
          <>
            <path
              d="M11 11 L29 11 L26 32 L14 32 Z"
              fill={type === 'tea' ? '#C78A3B' : '#3E332E'}
              stroke="#231B14"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <rect x="10" y="9.5" width="20" height="3" rx="1.5" fill="#FFFDF7" stroke="#231B14" strokeWidth="1.4" />
            <line x1="20" y1="4.5" x2="22.5" y2="10" stroke="#C63623" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'set_solo':
      case 'set_party':
        return (
          <>
            <rect
              x="6"
              y="10"
              width="28"
              height="21"
              rx="4"
              fill={type === 'set_solo' ? '#F3D49B' : '#F6C6B2'}
              stroke="#231B14"
              strokeWidth="1.8"
            />
            <line x1="20" y1="10" x2="20" y2="31" stroke="#231B14" strokeWidth="1.5" />
            <text x="13" y="24" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#231B14">
              {type === 'set_solo' ? '獨' : '享'}
            </text>
            <text x="27" y="24" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#C63623">
              餐
            </text>
          </>
        );
      default:
        return (
          <circle cx="20" cy="20" r="11" fill="#E39A2A" stroke="#231B14" strokeWidth="1.8" />
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect x="1" y="1" width="38" height="38" rx="10" fill="#FAF3E3" stroke="#D6C5A7" strokeWidth="1.3" />
      {renderShape()}
    </svg>
  );
};

export type AvatarMood = 'happy' | 'neutral' | 'sad' | 'shocked';

/**
 * Simple, consistent vector avatar for coworkers with expressive mood states.
 */
export const CoworkerAvatar: React.FC<{
  variant: number;
  size?: number;
  mood?: AvatarMood;
}> = ({ variant, size = 38, mood = 'neutral' }) => {
  const bgColors = [
    '#F5DEC1',
    '#DCEAD8',
    '#F3D4CC',
    '#D9E5EC',
    '#ECE1CE',
    '#E8D9E6',
  ];
  const bg = bgColors[variant % bgColors.length];
  const hasGlasses = variant === 4 || variant === 7 || variant === 11;
  const hasLeaf = variant === 3;
  const hasCap = variant === 0 || variant === 2;
  const hasBow = variant === 1 || variant === 6;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <circle cx="20" cy="20" r="18" fill={bg} stroke="#231B14" strokeWidth="1.8" />
      {/* Face */}
      <circle cx="20" cy="21" r="10.5" fill="#FFF7EB" stroke="#231B14" strokeWidth="1.6" />
      {/* Hair / Cap */}
      {hasCap ? (
        <path d="M9 17 C11 9, 29 9, 31 17 Z" fill="#C63623" stroke="#231B14" strokeWidth="1.5" />
      ) : (
        <path d="M10 18 C11 10, 29 10, 30 18 C26 14, 14 14, 10 18 Z" fill="#3C3028" />
      )}
      {hasLeaf && (
        <path d="M25 8 C29 6, 32 9, 29 13 C26 13, 24 10, 25 8 Z" fill="#296B47" stroke="#231B14" strokeWidth="1.2" />
      )}
      {hasBow && <circle cx="28" cy="12" r="3" fill="#D48016" stroke="#231B14" strokeWidth="1.2" />}

      {/* Eyes */}
      {mood === 'happy' ? (
        <>
          <path d="M14.8 21 Q16.5 19 18.2 21" fill="none" stroke="#231B14" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M21.8 21 Q23.5 19 25.2 21" fill="none" stroke="#231B14" strokeWidth="1.6" strokeLinecap="round" />
        </>
      ) : mood === 'shocked' ? (
        <>
          <line x1="15" y1="19.5" x2="18" y2="22.5" stroke="#C63623" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="18" y1="19.5" x2="15" y2="22.5" stroke="#C63623" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="22" y1="19.5" x2="25" y2="22.5" stroke="#C63623" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="25" y1="19.5" x2="22" y2="22.5" stroke="#C63623" strokeWidth="1.6" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="16.5" cy="21" r="1.4" fill="#231B14" />
          <circle cx="23.5" cy="21" r="1.4" fill="#231B14" />
        </>
      )}

      {hasGlasses && (
        <>
          <rect x="13" y="18.5" width="6.5" height="5" rx="1.5" fill="none" stroke="#231B14" strokeWidth="1.3" />
          <rect x="20.5" y="18.5" width="6.5" height="5" rx="1.5" fill="none" stroke="#231B14" strokeWidth="1.3" />
          <line x1="19.5" y1="21" x2="20.5" y2="21" stroke="#231B14" strokeWidth="1.3" />
        </>
      )}

      {/* Mouth */}
      {mood === 'happy' ? (
        <path d="M16 25 Q20 29 24 25" fill="none" stroke="#231B14" strokeWidth="1.6" strokeLinecap="round" />
      ) : mood === 'sad' ? (
        <path d="M16.5 27 Q20 24.5 23.5 27" fill="none" stroke="#231B14" strokeWidth="1.6" strokeLinecap="round" />
      ) : mood === 'shocked' ? (
        <circle cx="20" cy="26.2" r="2.2" fill="#C63623" />
      ) : (
        <path d="M16.5 25.5 Q20 27.8 23.5 25.5" fill="none" stroke="#231B14" strokeWidth="1.5" strokeLinecap="round" />
      )}
    </svg>
  );
};

export const StarIcon: React.FC<{ filled: boolean; size?: number }> = ({
  filled,
  size = 22,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 2.5 L14.9 8.4 L21.4 9.3 L16.7 13.9 L17.8 20.4 L12 17.3 L6.2 20.4 L7.3 13.9 L2.6 9.3 L9.1 8.4 Z"
      fill={filled ? '#F2B84B' : '#E5DBC7'}
      stroke="#231B14"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);
