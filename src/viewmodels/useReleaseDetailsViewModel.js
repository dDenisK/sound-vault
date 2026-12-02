import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useReleaseStore } from '../services/ReleaseContext';

export function useReleaseDetailsViewModel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { releases, isLoading, updateRelease, deleteRelease, toggleFavorite } =
    useReleaseStore();

  const [isEditing, setIsEditing] = useState(false);

  const release = useMemo(
    () => releases.find((item) => item.id === Number(id)) || null,
    [releases, id]
  );

  const goBackCommand = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/library');
    }
  };

  const startEditCommand = () => setIsEditing(true);
  const cancelEditCommand = () => setIsEditing(false);

  const saveChangesCommand = async (updatedFormData) => {
    if (!release) return;
    await updateRelease(release.id, updatedFormData);
    setIsEditing(false);
  };

  const changeStatusCommand = async (newStatus) => {
    if (!release) return;
    await updateRelease(release.id, { status: newStatus });
  };

  const toggleFavoriteCommand = async () => {
    if (!release) return;
    await toggleFavorite(release.id);
  };

  const deleteReleaseCommand = async () => {
    if (!release) return;
    const confirmed = window.confirm(
      `Ви впевнені, що хочете видалити реліз «${release.title}»?`
    );
    if (!confirmed) return;

    await deleteRelease(release.id);
    navigate('/library', { replace: true });
  };

  return {
    release,
    isLoading,
    isEditing,
    goBackCommand,
    startEditCommand,
    cancelEditCommand,
    saveChangesCommand,
    changeStatusCommand,
    toggleFavoriteCommand,
    deleteReleaseCommand
  };
}