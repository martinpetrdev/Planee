// @ai/created(Claude Opus 5.5): Wrote the license text screen, split into paragraphs so the lazy list can scroll long texts.

import { LazyList, Text } from '@repo-shared/mobile-ui';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo } from 'react';

import { ScreenLayout } from '@/components/ScreenLayout.tsx';
import licenses from '@/generated/licenses.json';

export default function Screen() {
  const { index } = useLocalSearchParams<{ index: string }>();

  const pkg = licenses.packages[Number(index)];
  const paragraphs = useMemo(
    () => licenses.texts[pkg.text].split(/\n\s*\n/),
    [pkg],
  );

  const renderItem = useCallback(
    (paragraph: string) => <Text typography={'bodyMedium'}>{paragraph}</Text>,
    [],
  );

  return (
    <ScreenLayout title={pkg.name} isSubscreen>
      <LazyList
        data={paragraphs}
        keyExtractor={(_, i) => String(i)}
        renderItem={renderItem}
        padding={16}
        gap={12}
      />
    </ScreenLayout>
  );
}
