// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Spinner from '../ui/Spinner';
import { useRefreshableResource } from '../../hooks/useRefreshableResource';
import { getClassPosts } from '../../api/classes.api';
import { classesText } from '../../data/member/classes';
import { formatSessionMoment } from '../../utils/formatSessionMoment';

// One message or video that the coach shared: icon, title, text, thumbnail with the link and the moment it was sent.
function ClassPostItem({ post }) {
  const { kindIcons, watchLabel, forDatePrefix } = classesText.posts;
  const Icon = kindIcons[post.kind];
  const sent = formatSessionMoment(post.createdAt);

  return (
    <li className="flex flex-col gap-1 rounded-lg bg-alabaster p-2 text-[11px]">
      <p className="flex items-start gap-1.5 font-extrabold">
        <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold-deep" />
        <span className="break-words">{post.title}</span>
      </p>
      {post.body && <p className="whitespace-pre-line break-words text-muted">{post.body}</p>}
      {post.videoUrl && (
        <a href={post.videoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-gold-deep underline-offset-2 hover:underline">
          {post.thumbnailUrl && <img src={post.thumbnailUrl} alt="" loading="lazy" className="h-10 w-16 rounded object-cover" />}
          {watchLabel}
        </a>
      )}
      {(sent || post.forDate) && <p className="text-[10px] text-muted">{[post.forDate && `${forDatePrefix} ${post.forDate}`, sent].filter(Boolean).join(' · ')}</p>}
    </li>
  );
}

// Messages and approved videos of the coach for a class the member holds a place in; the posts are loaded when the member opens the panel.
export default function ClassPostsPanel({ classId }) {
  const [open, setOpen] = useState(false);
  const { showLabel, hideLabel, loadingLabel, emptyLabel, errorLabel } = classesText.posts;

  return (
    <div className="flex flex-col gap-1.5">
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="self-start text-[11px] font-bold text-gold-deep hover:underline">
        {open ? hideLabel : showLabel}
      </button>
      {open && <ClassPostsList classId={classId} texts={{ loadingLabel, emptyLabel, errorLabel }} />}
    </div>
  );
}

// Load and list the posts of a class; a refusal of the backend shows its own sentence.
function ClassPostsList({ classId, texts }) {
  const posts = useRefreshableResource(getClassPosts, { classId });

  if (posts.loading) {
    return (
      <p className="flex items-center gap-2 text-[11px] text-muted">
        <Spinner className="size-3" />
        {texts.loadingLabel}
      </p>
    );
  }
  if (posts.error) return <p role="alert" className="text-[11px] text-red-700">{posts.error.detail || texts.errorLabel}</p>;
  if (posts.data.length === 0) return <p className="text-[11px] text-muted">{texts.emptyLabel}</p>;
  return (
    <ul className="flex flex-col gap-1.5">
      {posts.data.map((post) => (
        <ClassPostItem key={post.id} post={post} />
      ))}
    </ul>
  );
}
