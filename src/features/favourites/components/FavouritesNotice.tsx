import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/store/hooks';
import { Surface } from '../../../shared/components/Surface';
import { AppText } from '../../../shared/components/AppText';
import { AppButton } from '../../../shared/components/AppButton';
import { loadFavourites, saveCurrentFavourites } from '../store/favouritesThunks';

export function FavouritesNotice() {
  const dispatch = useAppDispatch();
  const { ownerId, status, error, saveError, saving } = useAppSelector((state) => state.favourites);
  const [confirmReset, setConfirmReset] = useState(false);
  if (status === 'idle' || status === 'loading')
    return (
      <Surface>
        <AppText accessibilityLiveRegion="polite">Restoring your saved teams...</AppText>
      </Surface>
    );
  if (status === 'error' && ownerId)
    return (
      <Surface>
        <AppText variant="heading">Saved teams need attention</AppText>
        <AppText tone="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
        <AppButton
          title="Retry favourites restoration"
          variant="secondary"
          onPress={() => {
            void dispatch(loadFavourites(ownerId));
          }}
        />
        {confirmReset ? (
          <>
            <AppText>
              Reset this account’s collection? This replaces its saved teams on this device with an
              empty collection.
            </AppText>
            <AppButton
              title="Confirm reset favourites"
              onPress={() => {
                setConfirmReset(false);
                void dispatch(loadFavourites(ownerId, true));
              }}
            />
            <AppButton
              title="Keep saved data"
              variant="ghost"
              onPress={() => setConfirmReset(false)}
            />
          </>
        ) : (
          <AppButton
            title="Reset saved collection"
            variant="ghost"
            onPress={() => setConfirmReset(true)}
          />
        )}
      </Surface>
    );
  if (!saveError) return null;
  return (
    <Surface>
      <AppText tone="danger" accessibilityLiveRegion="polite">
        {saveError}
      </AppText>
      <AppButton
        title="Retry saving favourites"
        variant="secondary"
        loading={saving}
        onPress={() => {
          void dispatch(saveCurrentFavourites());
        }}
      />
    </Surface>
  );
}
