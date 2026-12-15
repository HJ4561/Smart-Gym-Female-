// Import the router link.
import { Link } from 'react-router-dom';
// Import the route builder.
import { buildCoachStudentPath } from '../../constants/routes';

// Name of a student in a list row; it links to the page of the student and stretches over the whole row, so the full row can be pressed.
// A student without an identifier shows the plain name.
export default function StudentNameLink({ memberId, name }) {
  // Without an identifier there is no page to open.
  if (memberId === null || memberId === undefined) return <p className="text-xs font-extrabold">{name}</p>;

  // Render the link with an invisible layer that covers the row.
  return (
    <p className="text-xs font-extrabold">
      <Link to={buildCoachStudentPath(memberId)} className="after:absolute after:inset-0 after:rounded-xl hover:underline focus-visible:outline-2 focus-visible:outline-gold">
        {name}
      </Link>
    </p>
  );
}
