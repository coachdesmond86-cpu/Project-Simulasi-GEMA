import React from 'react';
import type { VisualKey } from '../data/worldData';

interface ClueVisualProps {
  visual: VisualKey;
  size?: 'md' | 'lg';
}

export const ClueVisual: React.FC<ClueVisualProps> = ({
  visual,
  size = 'lg',
}) => {
  const boxSize =
    size === 'lg' ? 'w-48 h-48 sm:w-56 sm:h-56' : 'w-28 h-28 sm:w-32 sm:h-32';

  const renderIllustration = () => {
    switch (visual) {
      case 'pizza':
        return (
          <svg viewBox="0 0 180 180" className="w-full h-full" aria-hidden="true">
            <rect width="180" height="180" rx="28" fill="#FEF3C7" />
            <circle cx="90" cy="92" r="64" fill="#D97706" />
            <circle cx="90" cy="92" r="54" fill="#FBBF24" />
            <circle cx="72" cy="70" r="10" fill="#DC2626" />
            <circle cx="110" cy="76" r="11" fill="#DC2626" />
            <circle cx="86" cy="112" r="11" fill="#DC2626" />
            <circle cx="114" cy="108" r="8" fill="#DC2626" />
            <circle cx="66" cy="100" r="8" fill="#DC2626" />
            <ellipse cx="94" cy="86" rx="7" ry="4" transform="rotate(-25 94 86)" fill="#15803D" />
            <ellipse cx="72" cy="86" rx="6" ry="3.5" transform="rotate(30 72 86)" fill="#15803D" />
            <ellipse cx="102" cy="122" rx="6" ry="3.5" transform="rotate(-15 102 122)" fill="#15803D" />
            <path d="M90 28 L90 156 M26 92 L154 92 M45 47 L135 137 M135 47 L45 137" stroke="#B45309" strokeWidth="2" strokeOpacity="0.35" />
          </svg>
        );

      case 'nasi-lemak':
        return (
          <svg viewBox="0 0 180 180" className="w-full h-full" aria-hidden="true">
            <rect width="180" height="180" rx="28" fill="#DCFCE7" />
            {/* Banana leaf plate */}
            <ellipse cx="90" cy="96" rx="68" ry="56" fill="#16A34A" />
            <ellipse cx="90" cy="96" rx="60" ry="48" fill="#22C55E" />
            {/* Rice dome */}
            <path d="M54 98 Q90 42 126 98 Z" fill="#FFFFFF" />
            <ellipse cx="90" cy="98" rx="36" ry="12" fill="#F8FAFC" />
            {/* Sambal */}
            <ellipse cx="116" cy="104" rx="18" ry="12" fill="#DC2626" />
            <circle cx="114" cy="102" r="3" fill="#991B1B" />
            {/* Boiled egg */}
            <ellipse cx="64" cy="112" rx="14" ry="11" fill="#FFFFFF" />
            <circle cx="64" cy="112" r="6.5" fill="#F59E0B" />
            {/* Cucumber slices */}
            <circle cx="88" cy="124" r="10" fill="#15803D" />
            <circle cx="88" cy="124" r="7" fill="#BBF7D0" />
            <circle cx="105" cy="125" r="9" fill="#15803D" />
            <circle cx="105" cy="125" r="6" fill="#BBF7D0" />
          </svg>
        );

      case 'twin-towers':
        return (
          <svg viewBox="0 0 180 180" className="w-full h-full" aria-hidden="true">
            <rect width="180" height="180" rx="28" fill="#DBEAFE" />
            <circle cx="136" cy="40" r="16" fill="#FDE047" />
            {/* Skybridge */}
            <rect x="66" y="92" width="48" height="8" fill="#64748B" />
            {/* Left Tower */}
            <rect x="48" y="64" width="26" height="98" rx="3" fill="#94A3B8" />
            <rect x="52" y="44" width="18" height="22" fill="#CBD5E1" />
            <polygon points="61,16 57,44 65,44" fill="#64748B" />
            {/* Right Tower */}
            <rect x="106" y="64" width="26" height="98" rx="3" fill="#94A3B8" />
            <rect x="110" y="44" width="18" height="22" fill="#CBD5E1" />
            <polygon points="119,16 115,44 123,44" fill="#64748B" />
            {/* Windows */}
            {[74, 86, 106, 118, 130, 142].map((y) => (
              <g key={y} fill="#E2E8F0">
                <rect x="53" y={y} width="16" height="4" />
                <rect x="111" y={y} width="16" height="4" />
              </g>
            ))}
            <rect x="24" y="156" width="132" height="10" rx="5" fill="#16A34A" />
          </svg>
        );

      case 'sushi-chopsticks':
        return (
          <svg viewBox="0 0 180 180" className="w-full h-full" aria-hidden="true">
            <rect width="180" height="180" rx="28" fill="#FFE4E6" />
            {/* Wooden Board */}
            <rect x="28" y="96" width="124" height="36" rx="10" fill="#B45309" />
            <rect x="34" y="92" width="112" height="14" rx="6" fill="#D97706" />
            {/* Sushi 1 */}
            <rect x="46" y="70" width="36" height="24" rx="8" fill="#FFFFFF" />
            <path d="M44 74 Q64 56 84 74 Z" fill="#F97316" />
            <rect x="60" y="66" width="8" height="28" fill="#1E293B" />
            {/* Sushi 2 */}
            <rect x="98" y="68" width="36" height="26" rx="8" fill="#1E293B" />
            <circle cx="116" cy="76" r="10" fill="#FFFFFF" />
            <circle cx="116" cy="76" r="5" fill="#EF4444" />
            {/* Chopsticks */}
            <line x1="36" y1="36" x2="148" y2="54" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
            <line x1="34" y1="50" x2="148" y2="62" stroke="#92400E" strokeWidth="6" strokeLinecap="round" />
          </svg>
        );

      case 'mount-fuji':
        return (
          <svg viewBox="0 0 180 180" className="w-full h-full" aria-hidden="true">
            <rect width="180" height="180" rx="28" fill="#FCE7F3" />
            <circle cx="44" cy="46" r="16" fill="#EF4444" />
            {/* Mountain */}
            <polygon points="18,150 76,56 104,56 162,150" fill="#3B82F6" />
            {/* Snow Cap */}
            <polygon points="76,56 104,56 118,80 105,74 92,84 80,74 63,80" fill="#FFFFFF" />
            {/* Sakura Blossoms */}
            {[
              [40, 120],
              [56, 134],
              [136, 118],
              [144, 136],
              [124, 132],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="10" fill="#F472B6" />
            ))}
          </svg>
        );

      case 'fish-chips':
        return (
          <svg viewBox="0 0 180 180" className="w-full h-full" aria-hidden="true">
            <rect width="180" height="180" rx="28" fill="#E0F2FE" />
            <circle cx="90" cy="94" r="62" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="4" />
            {/* Chips */}
            {[
              [58, 92, -18],
              [70, 86, -5],
              [82, 88, 12],
              [62, 108, 22],
              [78, 114, -10],
            ].map(([x, y, rot], idx) => (
              <rect
                key={idx}
                x={x}
                y={y}
                width="36"
                height="11"
                rx="4"
                transform={`rotate(${rot} ${x} ${y})`}
                fill="#FACC15"
                stroke="#CA8A04"
                strokeWidth="1.5"
              />
            ))}
            {/* Crispy Fried Fish */}
            <path
              d="M44 74 Q92 44 138 76 Q116 102 44 74 Z"
              fill="#D97706"
              stroke="#92400E"
              strokeWidth="2"
            />
            {/* Lemon Wedge */}
            <path d="M104 114 A16 16 0 0 0 134 114 Z" fill="#FDE047" />
          </svg>
        );

      case 'big-ben':
        return (
          <svg viewBox="0 0 180 180" className="w-full h-full" aria-hidden="true">
            <rect width="180" height="180" rx="28" fill="#E0E7FF" />
            {/* Big Ben Tower */}
            <rect x="34" y="64" width="44" height="98" fill="#D97706" />
            <polygon points="56,20 34,64 78,64" fill="#334155" />
            <circle cx="56" cy="86" r="15" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
            <path d="M56 86 V76 M56 86 L64 88" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
            {/* Red Double Decker Bus */}
            <rect x="86" y="106" width="74" height="44" rx="8" fill="#DC2626" />
            <rect x="92" y="112" width="18" height="12" rx="2" fill="#BAE6FD" />
            <rect x="114" y="112" width="18" height="12" rx="2" fill="#BAE6FD" />
            <rect x="136" y="112" width="18" height="12" rx="2" fill="#BAE6FD" />
            <rect x="92" y="130" width="22" height="12" rx="2" fill="#BAE6FD" />
            <rect x="120" y="130" width="22" height="12" rx="2" fill="#BAE6FD" />
            <circle cx="102" cy="152" r="9" fill="#0F172A" />
            <circle cx="144" cy="152" r="9" fill="#0F172A" />
          </svg>
        );

      case 'leaning-tower':
        return (
          <svg viewBox="0 0 180 180" className="w-full h-full" aria-hidden="true">
            <rect width="180" height="180" rx="28" fill="#DCFCE7" />
            <g transform="rotate(11 90 150)">
              <rect x="64" y="42" width="52" height="114" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
              <rect x="70" y="24" width="40" height="20" rx="3" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="3" />
              {[52, 74, 96, 118, 140].map((y) => (
                <line key={y} x1="64" y1={y} x2="116" y2={y} stroke="#94A3B8" strokeWidth="3" />
              ))}
              {[58, 80, 102, 124].map((y) => (
                <g key={y} fill="#64748B">
                  <rect x="72" y={y} width="6" height="11" rx="3" />
                  <rect x="87" y={y} width="6" height="11" rx="3" />
                  <rect x="102" y={y} width="6" height="11" rx="3" />
                </g>
              ))}
            </g>
            <rect x="24" y="154" width="132" height="10" rx="5" fill="#16A34A" />
          </svg>
        );

      case 'pyramids':
        return (
          <svg viewBox="0 0 180 180" className="w-full h-full" aria-hidden="true">
            <rect width="180" height="180" rx="28" fill="#FEF3C7" />
            <circle cx="136" cy="44" r="18" fill="#F59E0B" />
            {/* Big Pyramid */}
            <polygon points="74,42 18,144 130,144" fill="#D97706" />
            <polygon points="74,42 74,144 130,144" fill="#B45309" />
            {/* Small Pyramid */}
            <polygon points="126,76 86,144 166,144" fill="#F59E0B" />
            <polygon points="126,76 126,144 166,144" fill="#D97706" />
            <rect x="14" y="144" width="152" height="16" rx="8" fill="#FDE68A" />
          </svg>
        );

      case 'camel-sphinx':
        return (
          <svg viewBox="0 0 180 180" className="w-full h-full" aria-hidden="true">
            <rect width="180" height="180" rx="28" fill="#FFEDD5" />
            <circle cx="42" cy="44" r="16" fill="#F59E0B" />
            {/* Sand Dune */}
            <path d="M12 146 Q90 120 168 146 L168 166 L12 166 Z" fill="#FCD34D" />
            {/* Camel Silhouette */}
            <path
              d="M54 142 L54 106 L44 92 L34 94 L32 84 L48 80 L58 92 Q74 66 94 90 Q108 70 122 92 L126 142 L116 142 L114 114 L66 114 L64 142 Z"
              fill="#B45309"
            />
          </svg>
        );

      case 'kangaroo':
        return (
          <svg viewBox="0 0 180 180" className="w-full h-full" aria-hidden="true">
            <rect width="180" height="180" rx="28" fill="#CCFBF1" />
            <circle cx="140" cy="42" r="16" fill="#FACC15" />
            {/* Stylized Kangaroo */}
            <path
              d="M36 138 Q66 136 82 114 Q92 84 108 66 L112 46 L118 58 L128 48 L122 68 Q138 74 134 86 Q124 88 114 82 Q122 108 110 128 L128 144 L96 144 L94 128 Q70 148 36 138 Z"
              fill="#B45309"
            />
            {/* Joey in Pouch */}
            <circle cx="105" cy="96" r="8" fill="#FDE68A" />
            <circle cx="107" cy="95" r="2" fill="#0F172A" />
            <rect x="24" y="144" width="132" height="10" rx="5" fill="#10B981" />
          </svg>
        );

      case 'opera-house':
        return (
          <svg viewBox="0 0 180 180" className="w-full h-full" aria-hidden="true">
            <rect width="180" height="180" rx="28" fill="#E0F2FE" />
            {/* Water */}
            <rect x="14" y="132" width="152" height="30" rx="8" fill="#0284C7" />
            {/* White Sails */}
            <path d="M32 132 Q42 74 86 64 Q76 106 86 132 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M68 132 Q82 54 122 50 Q112 96 120 132 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M108 132 Q120 78 150 76 Q142 108 148 132 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          </svg>
        );
    }
  };

  return <div className={`${boxSize} mx-auto select-none`}>{renderIllustration()}</div>;
};
