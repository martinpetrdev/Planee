import { Tabbar } from '@repo-shared/mobile-ui';

export default function Layout() {
  return (
    <Tabbar
      tabs={[
        {
          href: 'index',
          label: 'Tasks',
          icon: "checklist",
        },
        {
          href: "plan",
          label: "Plan",
          icon: "today"
        },
        {
          href: "statistics",
          label: "Stats",
          icon: "show_chart"
        },
        {
          href: "settings",
          label: "Settings",
          icon: "settings"
        }
      ]}
    />
  );
}
