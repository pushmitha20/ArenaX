import { useAppDispatch, useAppSelector } from '../../../app/store/hooks';
import { AppButton } from '../../../shared/components/AppButton';
import { AppText } from '../../../shared/components/AppText';
import { Surface } from '../../../shared/components/Surface';
import { validateSession } from '../store/authThunks';

export function SessionNotice() {
  const dispatch = useAppDispatch();
  const { error, validating } = useAppSelector((state) => state.auth);
  if (!error) return null;
  return (
    <Surface>
      <AppText variant="label">Session check needs attention</AppText>
      <AppText tone="danger" accessibilityLiveRegion="polite">
        {error}
      </AppText>
      <AppText variant="caption" tone="secondary">
        Your saved credentials have been kept so you can retry.
      </AppText>
      <AppButton
        title="Retry session check"
        variant="secondary"
        loading={validating}
        onPress={() => {
          void dispatch(validateSession());
        }}
      />
    </Surface>
  );
}
