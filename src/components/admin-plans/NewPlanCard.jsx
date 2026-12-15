// Import the dialog, the plan form and the texts.
import Modal from '../ui/Modal';
import PlanForm from './PlanForm';
import { adminPlansText } from '../../data/admin/plans';

// Dialog that holds the form of a new plan.
export default function NewPlanCard({ saving, fieldErrors, onSubmit, onCancel }) {
  // Read the title of the dialog.
  const { newTitle } = adminPlansText.form;

  // Render the dialog with the create form.
  return (
    <Modal title={newTitle} onClose={onCancel} locked={saving}>
      <PlanForm saving={saving} fieldErrors={fieldErrors} onSubmit={onSubmit} onCancel={onCancel} />
    </Modal>
  );
}
