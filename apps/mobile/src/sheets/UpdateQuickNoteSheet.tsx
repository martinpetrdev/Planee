import { UpdateQuickNote, UpdateQuickNoteSchema } from '@repo-shared/contracts';
import {
  BottomSheet,
  Button,
  ButtonState,
  Dialog,
  FlexContainer,
  IconWrapper,
  Input,
  Spacer,
  Text,
  useColorTheme,
  useForm,
} from '@repo-shared/mobile-ui';
import { IconTrash } from '@tabler/icons-react-native';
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
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeletingSuccess, setIsDeletingSuccess] = useState(false);

  const quickNoteManager = useQuickNoteManager();
  const form = useForm(UpdateQuickNoteSchema, {
    text: props.quickNote.text,
  });

  const close = useCallback(() => {
    if (isUpdating || isDeleting) return;

    setIsUpdating(false);
    setIsDeleting(false);
    setIsSuccess(false);
    setIsDeletingSuccess(false);
    setOpen(false);
    form.reset();
  }, [form, isUpdating, isDeleting]);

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

  const remove = useCallback(async () => {
    setIsDeleting(true);

    await quickNoteManager.remove(props.quickNote.id);

    setIsDeleting(false);
    setIsDeletingSuccess(true);

    // @ai/assisted(Claude Opus 5.5): Only closes the sheet after delete; close() reset the form whose native states are already released once the deleted item unmounts.
    setTimeout(() => setOpen(false), 500);
  }, [props.quickNote.id, quickNoteManager.remove]);

  return (
    <Dialog
      title={'Are you sure?'}
      body={
        <Text>
          Are you sure you want to delete this quick note? This action cannot be
          undone.
        </Text>
      }
      confirmButton={(close) => (
        <Button
          variant={'danger'}
          onPress={remove}
          state={
            isDeleting
              ? ButtonState.Loading
              : isDeletingSuccess
                ? ButtonState.Success
                : ButtonState.Normal
          }
        >
          <Text>Delete</Text>
        </Button>
      )}
      dismissButton={(close) => (
        <Button variant={'text'} onPress={close}>
          <Text>Cancel</Text>
        </Button>
      )}
      trigger={(openConfirmationDialog) => (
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
                <Button
                  variant={'danger'}
                  onPress={() => openConfirmationDialog()}
                >
                  <FlexContainer direction={'row'}>
                    <IconWrapper
                      icon={IconTrash}
                      size={18}
                      color={colorTheme.onError}
                    />
                  </FlexContainer>
                </Button>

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
      )}
    />
  );
}
