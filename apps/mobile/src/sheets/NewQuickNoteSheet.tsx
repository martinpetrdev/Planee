import { CreateQuickNote, CreateQuickNoteSchema } from '@repo-shared/contracts';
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

interface INewQuickNoteSheetProps {
  trigger: (open: () => void) => ReactNode | ReactNode[];
}

export function NewQuickNoteSheet(props: INewQuickNoteSheetProps) {
  const colorTheme = useColorTheme();

  const [open, setOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const quickNoteManager = useQuickNoteManager();
  const form = useForm(CreateQuickNoteSchema, {
    text: '',
  });

  const close = useCallback(() => {
    if (isCreating) return;

    setIsCreating(false);
    setIsSuccess(false);
    setOpen(false);
    form.reset();
  }, [form, isCreating]);

  const create = useCallback(
    async (data: CreateQuickNote) => {
      setIsCreating(true);

      await new Promise((resolve) => setTimeout(resolve, 500));
      await quickNoteManager.create(data);

      setIsCreating(false);
      setIsSuccess(true);

      setTimeout(() => close(), 500);
    },
    [close, quickNoteManager],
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
            New quick note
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
              onPress={() => form.submit((data) => create(data))}
              state={
                isCreating
                  ? ButtonState.Loading
                  : isSuccess
                    ? ButtonState.Success
                    : ButtonState.Normal
              }
            >
              <Text>Create</Text>
            </Button>
          </FlexContainer>
        </FlexContainer>
      </BottomSheet>
    </>
  );
}
