import { UpdateQuickNote, UpdateQuickNoteSchema } from '@repo-shared/contracts';
import {
  BottomSheet,
  Button,
  ButtonState,
  FlexContainer,
  Input,
  Spacer,
  Text,
  useColorTheme,
  useForm,
} from '@repo-shared/mobile-ui';
import { ReactNode, useCallback, useState } from 'react';

import { useQuickNoteManager } from '@/logic/quick-notes/QuickNoteManager.tsx';
import { IQuickNoteRepositoryItem } from '@/repositories/QuickNoteRepository.ts';

interface IUpdateQuickNoteSheetProps {
  quickNote: IQuickNoteRepositoryItem;
  trigger: (open: () => void) => ReactNode | ReactNode[];
}

export function UpdateQuickNoteSheet(props: IUpdateQuickNoteSheetProps) {
  const colorTheme = useColorTheme();

  const [open, setOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const quickNoteManager = useQuickNoteManager();
  const form = useForm(UpdateQuickNoteSchema, {
    text: props.quickNote.text,
  });

  const close = useCallback(() => {
    if (isUpdating) return;

    setIsUpdating(false);
    setIsSuccess(false);
    setOpen(false);
    form.reset();
  }, [form, isUpdating]);

  const update = useCallback(
    async (data: UpdateQuickNote) => {
      setIsUpdating(true);

      await quickNoteManager.update(props.quickNote.id, data);

      setIsUpdating(false);
      setIsSuccess(true);

      setTimeout(() => close(), 500);
    },
    [close, quickNoteManager, props.quickNote.id],
  );

  return (
    <>
      {props.trigger(() => setOpen(true))}
      <BottomSheet isOpen={open} onClose={() => close()}>
        <FlexContainer
          direction={'column'}
          padding={24}
          paddingTop={0}
          paddingBottom={8}
          gap={16}
        >
          <Text secondaryFont typography="titleLarge">
            {props.quickNote.text}
          </Text>
          <Input
            label={'What needs to be done?'}
            state={form.states.text}
            error={form.errors.text?.join(', ')}
          />
          <FlexContainer direction={'row'} gap={8}>
            <Spacer />
            <Button variant={'text'} onPress={() => setOpen(false)}>
              <Text>Cancel</Text>
            </Button>
            <Button
              onPress={() => form.submit((data) => update(data))}
              state={
                isUpdating
                  ? ButtonState.Loading
                  : isSuccess
                    ? ButtonState.Success
                    : ButtonState.Normal
              }
            >
              <Text>Save</Text>
            </Button>
          </FlexContainer>
        </FlexContainer>
      </BottomSheet>
    </>
  );
}
