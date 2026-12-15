// Import React helpers.
import { useMemo, useRef, useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { getAdminFacilities, updateAdminFacility } from '../api/adminFacilities.api';
import { getCollectionItems, getWebsiteCollections } from '../api/adminWebsiteLists.api';
import { buildFacilityBody } from '../utils/buildAdminFacilityModel';
import { buildCollectionItem } from '../utils/buildWebsiteListModel';
import { adminFacilitiesText } from '../data/admin/facilities';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useCollectionItemForm } from './useCollectionItemForm';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';
import { t as tr } from '../i18n/translate';

// Texts of the board.
const { messages, collection: COLLECTION } = adminFacilitiesText;
// Value of the first option of the category and live status filters, which shows every facility.
const ALL = 'all';
// Quiet time in milliseconds after the last key press before the search is sent.
const SEARCH_DELAY_MS = 350;

// Own the facility board: the loaded cards, the search and filters, the saved changes, the form of the details and photo, and the result messages.
export function useFacilityBoard() {
  // Search text and the filters of the board; the search and the "show" filter are sent to the backend, the category and the live status narrow the loaded cards.
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [listing, setListing] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);

  // Load the board; a changed search or filter cancels the older request and a quiet reload after a save keeps the cards on screen.
  const resource = useRefreshableResource(getAdminFacilities, { q: search || undefined, show: listing || undefined });

  // Facilities and summary of the board; the old ones stay on screen while a new answer is on its way, and the replacement of one facility after a save is the only other copy.
  const [facilities, setFacilities] = useState([]);
  const [summary, setSummary] = useState(null);
  const [source, setSource] = useState(null);
  if (resource.data !== source) {
    setSource(resource.data);
    if (resource.data) {
      setFacilities(resource.data.facilities);
      setSummary(resource.data.summary);
    }
  }

  // Categories of the loaded facilities; a chosen category that no longer exists falls back to every facility.
  const categories = useMemo(() => [...new Set(facilities.map((facility) => facility.category).filter(Boolean))], [facilities]);
  const activeCategory = categories.includes(category) ? category : ALL;
  // Facilities that match the category and the live status; the backend has already applied the search and the "show" filter.
  const visible = useMemo(
    () =>
      facilities.filter((facility) => {
        if (activeCategory !== ALL && facility.category !== activeCategory) return false;
        return status === ALL || facility.statusTone === status;
      }),
    [facilities, activeCategory, status],
  );

  // Id of the facility that is being saved or that was refused last, the result message and the mutation of the save.
  const [activeId, setActiveId] = useState(null);
  const { notice, show } = useActionNotice();
  const mutation = useAdminMutation();

  // Schema of the facility collection of the website; it loads once, when the form opens for the first time.
  const [schema, setSchema] = useState(null);
  const schemaRef = useRef(null);
  // Id of the facility whose details are being fetched, or "add" while the form of a new facility is being prepared.
  const [openingId, setOpeningId] = useState(null);

  // The form of the details and the photo: the same form as the one of the website lists.
  const editor = useCollectionItemForm({
    name: COLLECTION,
    schema,
    storeRaw: () => {},
    onUploadFailed: resource.refresh,
    onSaved: ({ saved, existing }) => {
      resource.refresh();
      show('success', existing ? messages.detailsSaved(saved.title) : messages.created(saved.title));
    },
    onPhotoReset: (updated) => {
      resource.refresh();
      show('success', messages.photoReset(updated.title));
    },
  });

  // Load the schema of the collection once and keep it.
  const loadSchema = async () => {
    if (schemaRef.current) return schemaRef.current;
    const schemas = await getWebsiteCollections();
    const found = schemas.find((entry) => entry.name === COLLECTION);
    if (!found) throw new Error(tr('The facility collection is not available.'));
    schemaRef.current = found;
    setSchema(found);
    return found;
  };

  // Open the form for a new facility.
  const openAdd = async () => {
    if (openingId !== null) return;
    setOpeningId('add');
    try {
      await loadSchema();
      editor.openForm('add');
    } catch {
      show('error', messages.editorUnavailable);
    } finally {
      setOpeningId(null);
    }
  };

  // Open the form with the details of one facility; the items are read again so the form always starts from the stored values.
  const openEdit = async (facility) => {
    if (openingId !== null) return;
    setOpeningId(facility.id);
    try {
      const [loadedSchema, items] = await Promise.all([loadSchema(), getCollectionItems({ name: COLLECTION })]);
      const raw = items.find((entry) => Number(entry.id) === Number(facility.id));
      const item = buildCollectionItem(raw, loadedSchema);
      if (!item) throw new Error(tr('The facility was not found.'));
      editor.openForm('edit', item);
    } catch {
      show('error', messages.editorUnavailable);
    } finally {
      setOpeningId(null);
    }
  };

  // Save the changes of one facility card with a single request; the card is replaced by the answer and the summary reloads quietly.
  const save = async (facility, values) => {
    const changes = buildFacilityBody(values, facility);
    if (Object.keys(changes).length === 0) return;
    setActiveId(facility.id);
    const result = await mutation.run(() => updateAdminFacility({ id: facility.id, changes }));
    if (!result.ok) return;
    setFacilities((current) => current.map((item) => (item.id === result.value.id ? result.value : item)));
    resource.refresh();
    show('success', messages.saved(result.value));
  };

  return {
    facilities,
    visible,
    summary,
    ready: summary !== null,
    filtered: search !== '' || listing !== '',
    loading: resource.loading,
    error: resource.error,
    reload: resource.reload,
    notice,
    savingId: mutation.busy ? activeId : null,
    // Refusal of the backend for one card: the sentence and the messages of single fields.
    refusalFor: (id) => (id === activeId ? { error: mutation.error, fieldErrors: mutation.fieldErrors } : { error: '', fieldErrors: {} }),
    save,
    // Search and filters.
    query,
    setQuery,
    categories,
    category: activeCategory,
    setCategory,
    status,
    setStatus,
    listing,
    setListing,
    // Form of the details and the photo.
    schema,
    editor,
    openingId,
    openAdd,
    openEdit,
  };
}
