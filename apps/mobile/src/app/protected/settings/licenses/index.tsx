// @ai/created(Claude Opus 5.5): Wrote the open source licenses list of all bundled dependencies.

import {
  getSegmentShape,
  LazyList,
  SegmentedListItem,
} from '@repo-shared/mobile-ui';
import { router } from 'expo-router';
import { useCallback } from 'react';

import { ScreenLayout } from '@/components/ScreenLayout.tsx';
import licenses from '@/generated/licenses.json';

type Package = (typeof licenses.packages)[number];

export default function Screen() {
  const renderItem = useCallback(
    (pkg: Package, index: number) => (
      <SegmentedListItem
        shape={getSegmentShape(index, licenses.packages.length)}
        title={pkg.name}
        description={`${pkg.version} · ${pkg.license}`}
        onClick={() =>
          router.push({
            pathname: '/protected/settings/licenses/[index]',
            params: { index },
          })
        }
      />
    ),
    [],
  );

  return (
    <ScreenLayout title={'Open source licenses'} isSubscreen>
      <LazyList
        data={licenses.packages}
        keyExtractor={(pkg) => `${pkg.name}@${pkg.version}`}
        renderItem={renderItem}
        padding={16}
        gap={2}
      />
    </ScreenLayout>
  );
}
