// Import shared pieces.
import AsyncState from '../ui/AsyncState';
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import MachineVideoForm from './MachineVideoForm';
import MachineVideoItem from './MachineVideoItem';
// Import the hook and the texts.
import { useAdminMachineVideos } from '../../hooks/useAdminMachineVideos';
import { adminMachinesText } from '../../data/admin/machines';

// Dialog that manages the videos of one machine: the list with purchases and revenue, the add and edit form, hide and show, and delete with a question.
export default function MachineVideosDialog({ machine, onClose }) {
  // Read the texts and the icon of the dialog.
  const { title, addLabel, addIcon: AddIcon, loadingLabel, emptyMessage, errorMessage } = adminMachinesText.videos;
  // Get the state and actions of the videos.
  const videos = useAdminMachineVideos(machine);
  const { form } = videos;

  // Render the notice, the add button, the form and the list.
  return (
    <Modal title={title(machine)} onClose={onClose} locked={videos.busy || Boolean(videos.deleteStep?.busy)}>
      <FormAlert status={videos.notice.status} message={videos.notice.message} />
      {!form && (
        <div>
          <Button type="button" size="sm" onClick={videos.openAdd} icon={<AddIcon aria-hidden="true" className="size-4" />}>
            {addLabel}
          </Button>
        </div>
      )}
      {form && <MachineVideoForm key={`${form.mode}-${form.video?.id ?? 'new'}`} mode={form.mode} video={form.video} busy={videos.busy} error={videos.error} fieldErrors={videos.fieldErrors} onSubmit={videos.save} onCancel={videos.closeForm} />}
      <AsyncState loading={videos.status === 'loading'} error={videos.status === 'error'} empty={videos.status === 'ready' && videos.videos.length === 0} onRetry={videos.reload} loadingLabel={loadingLabel} errorMessage={errorMessage} emptyMessage={emptyMessage}>
        <ul className="flex flex-col gap-1.5">
          {videos.videos.map((video) => (
            <MachineVideoItem
              key={video.id}
              video={video}
              rowBusy={videos.rowBusy}
              deleteStep={videos.deleteStep?.id === video.id ? videos.deleteStep : null}
              onEdit={videos.openEdit}
              onToggle={videos.toggleActive}
              onDelete={videos.askDelete}
              onConfirmDelete={videos.confirmDelete}
              onCancelDelete={videos.cancelDelete}
            />
          ))}
        </ul>
      </AsyncState>
    </Modal>
  );
}
