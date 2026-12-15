// Vector drawing of the mascot: a glowing lime-green round character with a swaying antenna, two small swinging arms and sparkling eyes.
// The mood ("idle", "happy", "shy" or "worried") selects the eyes, brows, mouth and cheeks through the data-mood attribute.
// The gesture ("none", "present", "spread" or "point") moves the arms: "present" opens the arm that faces the content, "spread" opens both arms, and "point" reaches out one long arm with a hand.
// The movement hook drives --antenna-sway, --arm-left, --arm-right, --look-x and --look-y on the wrapper, together with the side the mascot stands on (data-side) and the arm that points (data-point) with its angle (--point-left, --point-right).
export default function MascotFigure({ mood = 'idle', gesture = 'none' }) {
  // Choose the pose of each arm: both open wide, one opened towards the content, or the left hand raised to the cheek when the mascot is shy.
  // A presenting arm opens only on the side that faces the content, which the wrapper tells through data-side.
  const leftPose = gesture === 'spread' ? 'out' : gesture === 'present' ? 'present' : mood === 'shy' ? 'cheek' : 'rest';
  const rightPose = gesture === 'spread' ? 'out' : gesture === 'present' ? 'present' : 'rest';

  // Render the drawing inside two wrappers: the outer one leans with the movement, the inner one plays the mood animation.
  return (
    <div data-mood={mood} data-gesture={gesture === 'none' ? 'none' : 'active'} className="group/figure origin-bottom rotate-(--mascot-tilt)">
      <div className="origin-bottom group-data-[mood=happy]/figure:animate-mascot-hop group-data-[mood=worried]/figure:animate-mascot-shake motion-reduce:animate-none">
        <svg
          viewBox="0 0 64 64"
          fill="none"
          focusable="false"
          className="block h-auto w-full overflow-visible animate-mascot-bob drop-shadow-sprout motion-reduce:animate-none"
        >
          <defs>
            <radialGradient id="mascot-body-gradient" cx="38%" cy="30%" r="75%">
              <stop offset="0" className="[stop-color:var(--color-sprout-light)]" />
              <stop offset="0.55" className="[stop-color:var(--color-sprout)]" />
              <stop offset="1" className="[stop-color:var(--color-sprout-dark)]" />
            </radialGradient>
          </defs>

          {/* Left arm: it swings up while the mascot walks, opens for a gesture, rises to the cheek when shy and waves when happy. */}
          <g className="origin-[16px_43px] rotate-(--arm-left) group-data-[point=left]/mascot:hidden">
            <g
              data-pose={leftPose}
              className="origin-[16px_43px] transition-[rotate,scale] duration-500 data-[pose=cheek]:rotate-[95deg] data-[pose=cheek]:scale-[1.2] data-[pose=out]:rotate-[50deg] data-[pose=out]:scale-[1.3] group-data-[side=right]/mascot:data-[pose=present]:rotate-[62deg] group-data-[side=right]/mascot:data-[pose=present]:scale-[1.4] motion-reduce:transition-none"
            >
              <g className="origin-[16px_43px] group-data-[gesture=active]/figure:animate-mascot-arm-sweep motion-reduce:animate-none">
                <g className="origin-[16px_43px] group-data-[mood=happy]/figure:animate-mascot-cheer-left motion-reduce:animate-none">
                  <path d="M16 43Q8 44 6 51" strokeWidth="5" strokeLinecap="round" className="stroke-sprout" />
                </g>
              </g>
            </g>
          </g>
          {/* Right arm: mirror image of the left arm, without the hand on the cheek. */}
          <g className="origin-[48px_43px] rotate-(--arm-right) group-data-[point=right]/mascot:hidden">
            <g
              data-pose={rightPose}
              className="origin-[48px_43px] transition-[rotate,scale] duration-500 data-[pose=out]:-rotate-[50deg] data-[pose=out]:scale-[1.3] group-data-[side=left]/mascot:data-[pose=present]:-rotate-[62deg] group-data-[side=left]/mascot:data-[pose=present]:scale-[1.4] motion-reduce:transition-none"
            >
              <g className="origin-[48px_43px] group-data-[gesture=active]/figure:animate-mascot-arm-sweep-mirror motion-reduce:animate-none">
                <g className="origin-[48px_43px] group-data-[mood=happy]/figure:animate-mascot-cheer-right motion-reduce:animate-none">
                  <path d="M48 43Q56 44 58 51" strokeWidth="5" strokeLinecap="round" className="stroke-sprout" />
                </g>
              </g>
            </g>
          </g>

          {/* Pointing arms: a long arm with a small hand and a finger, turned by the movement hook until it is aimed at the target; only the arm on the side of the target is shown, and it pokes gently towards the target. */}
          <g className="hidden origin-[16px_43px] rotate-(--point-left) group-data-[point=left]/mascot:block">
            <g className="animate-mascot-poke-left motion-reduce:animate-none">
              <path d="M16 43L-2 43" strokeWidth="5" strokeLinecap="round" className="stroke-sprout" />
              <ellipse cx="-4" cy="43" rx="3.4" ry="3" className="fill-sprout stroke-sprout-dark/50" strokeWidth="0.8" />
              <path d="M-6.5 42.4L-10.5 42.4" strokeWidth="2.2" strokeLinecap="round" className="stroke-sprout-dark" />
            </g>
          </g>
          <g className="hidden origin-[48px_43px] rotate-(--point-right) group-data-[point=right]/mascot:block">
            <g className="animate-mascot-poke-right motion-reduce:animate-none">
              <path d="M48 43L66 43" strokeWidth="5" strokeLinecap="round" className="stroke-sprout" />
              <ellipse cx="68" cy="43" rx="3.4" ry="3" className="fill-sprout stroke-sprout-dark/50" strokeWidth="0.8" />
              <path d="M70.5 42.4L74.5 42.4" strokeWidth="2.2" strokeLinecap="round" className="stroke-sprout-dark" />
            </g>
          </g>

          {/* Antenna with a glowing bulb; it trails behind the movement and wobbles when the mascot stops. */}
          <g className="origin-[32px_22px] rotate-(--antenna-sway)">
            <path d="M32 22V11" strokeWidth="2.4" strokeLinecap="round" className="stroke-sprout-dark" />
            <circle cx="32" cy="8" r="4.5" strokeWidth="1.2" className="fill-sprout-light stroke-sprout-dark" />
            <circle cx="30.6" cy="6.6" r="1.4" className="fill-white/80" />
          </g>

          {/* Round body with a soft gradient and a highlight. */}
          <ellipse cx="32" cy="40" rx="21" ry="19.5" fill="url(#mascot-body-gradient)" strokeWidth="1" className="stroke-sprout-dark/40" />
          <ellipse cx="22" cy="29" rx="6" ry="3" transform="rotate(-30 22 29)" className="fill-white/50" />

          {/* Cheeks. */}
          <ellipse cx="19.5" cy="45.5" rx="3.2" ry="2.1" className="origin-center fill-pink-400/50 transition-[scale,fill] duration-300 [transform-box:fill-box] group-data-[mood=shy]/figure:scale-125 group-data-[mood=shy]/figure:fill-pink-500/80" />
          <ellipse cx="44.5" cy="45.5" rx="3.2" ry="2.1" className="origin-center fill-pink-400/50 transition-[scale,fill] duration-300 [transform-box:fill-box] group-data-[mood=shy]/figure:scale-125 group-data-[mood=shy]/figure:fill-pink-500/80" />

          {/* Eyes and brows: they shift slightly towards the point the mascot is looking at. */}
          <g className="translate-x-(--look-x) translate-y-(--look-y)">
            {/* A shy mascot glances down and to the side. */}
            <g className="transition-[translate] duration-300 group-data-[mood=shy]/figure:-translate-x-[1.5px] group-data-[mood=shy]/figure:translate-y-[1.6px]">
            {/* Round eyes with sparkles that blink now and then; hidden while the mascot is happy. */}
            <g className="origin-center animate-mascot-blink [transform-box:fill-box] group-data-[mood=happy]/figure:hidden motion-reduce:animate-none">
              <ellipse cx="25" cy="39" rx="3.2" ry="4" className="fill-charcoal" />
              <ellipse cx="39" cy="39" rx="3.2" ry="4" className="fill-charcoal" />
              <circle cx="26.1" cy="37.3" r="1.3" className="fill-white" />
              <circle cx="40.1" cy="37.3" r="1.3" className="fill-white" />
              <circle cx="24.2" cy="40.8" r="0.7" className="fill-white/90" />
              <circle cx="38.2" cy="40.8" r="0.7" className="fill-white/90" />
            </g>
            {/* Happy eyes drawn as upward arcs. */}
            <g className="hidden group-data-[mood=happy]/figure:block">
              <path d="M21.5 41Q25 34 28.5 41" strokeWidth="2.4" strokeLinecap="round" className="stroke-charcoal" />
              <path d="M35.5 41Q39 34 42.5 41" strokeWidth="2.4" strokeLinecap="round" className="stroke-charcoal" />
            </g>
            {/* Worried brows that slope towards the middle. */}
            <g className="hidden group-data-[mood=worried]/figure:block">
              <path d="M20.5 33.5L28 31.5" strokeWidth="1.8" strokeLinecap="round" className="stroke-charcoal" />
              <path d="M43.5 33.5L36 31.5" strokeWidth="1.8" strokeLinecap="round" className="stroke-charcoal" />
            </g>
            </g>
          </g>

          {/* Mouth: a small smile at rest, a wide open smile when happy, a small wavy smile when shy and a small frown when worried. */}
          <path
            d="M29 46Q32 49 35 46"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="stroke-charcoal group-data-[mood=happy]/figure:hidden group-data-[mood=shy]/figure:hidden group-data-[mood=worried]/figure:hidden"
          />
          <path
            d="M28 45Q32 53 36 45Z"
            strokeWidth="1.2"
            strokeLinejoin="round"
            className="hidden fill-charcoal stroke-charcoal group-data-[mood=happy]/figure:block"
          />
          <path
            d="M29 47.2Q30.5 45.8 32 47.2Q33.5 48.6 35 47.2"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="hidden stroke-charcoal group-data-[mood=shy]/figure:block"
          />
          <path
            d="M29.5 49Q32 46 34.5 49"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="hidden stroke-charcoal group-data-[mood=worried]/figure:block"
          />
        </svg>
      </div>
    </div>
  );
}
