import { Redirect } from 'expo-router';

// Keep the older /today link pointed at the single canonical dashboard.
export default function TodayAlias() {
  return <Redirect href="/(app)" />;
}
