// Import the texts, helpers and the class merging function.
import { playerText } from '../../data/member/player';
import { formatTimerClock } from '../../utils/formatClock';
import { cn } from '../../utils/cn';

// Pad a clock value so minutes always use two digits (for example 8:45 -> 08:45).
const padClock = (seconds) => formatTimerClock(seconds).padStart(5, '0');

// One lesson of the list; locked lessons cannot be opened.
export default function LessonListItem({ lesson, onSelect }) {
  // Read the texts and icons of the list.
  const { doneIcon: DoneIcon, openIcon: OpenIcon, playingIcon: PlayingIcon, waveIcon: WaveIcon, lockedIcon: LockedIcon, completedWord, playingWord, nextWord, lockedWord } = playerText.lessons;
  // Pick the word, the left icon and the right icon of the lesson state.
  const states = {
    completed: { word: completedWord, Left: DoneIcon, Right: OpenIcon },
    playing: { word: playingWord, Left: PlayingIcon, Right: WaveIcon },
    next: { word: nextWord, Left: PlayingIcon, Right: OpenIcon },
    locked: { word: lockedWord, Left: LockedIcon, Right: null },
  };
  const { word, Left, Right } = states[lesson.state];
  const isPlaying = lesson.state === 'playing';
  // The lesson that is playing is named by its state; every other lesson shows its week and day when it has them.
  const detail = isPlaying || !lesson.pattern ? word : lesson.pattern;

  // Render the lesson as a button, disabled while the lesson is locked.
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(lesson.id)}
        disabled={!lesson.unlocked}
        aria-current={isPlaying ? 'true' : undefined}
        className={cn(
          'flex w-full items-center gap-2.5 rounded-xl p-2.5 text-left transition-colors disabled:cursor-not-allowed',
          isPlaying ? 'bg-gold-soft' : lesson.unlocked ? 'bg-alabaster hover:bg-gold-soft/60' : 'bg-alabaster/60 opacity-60',
        )}
      >
        <span
          aria-hidden="true"
          className={cn('grid size-7 shrink-0 place-items-center rounded-full text-sm', isPlaying ? 'bg-gold text-charcoal' : lesson.state === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-muted')}
        >
          <Left />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-bold">{lesson.title}</span>
          <span className="block text-[10px] text-muted">
            {/* The state stays available to assistive technology even when the pattern is shown. */}
            {detail !== word && <span className="sr-only">{word}. </span>}
            {detail}
            {lesson.durationSeconds > 0 && ` · ${padClock(lesson.durationSeconds)}`}
          </span>
        </span>
        {Right && <Right aria-hidden="true" className="size-4 shrink-0 text-muted" />}
      </button>
    </li>
  );
}
