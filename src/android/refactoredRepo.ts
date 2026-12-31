import JSZip from 'jszip';
import { CORE_AND_BUILD_FILES, REMOVED_LEGACY_FILES, type RepoFile } from './coreFiles';
import { UI_AND_TEST_FILES } from './uiFiles';

export { REMOVED_LEGACY_FILES, type RepoFile };

export const ALL_REPO_FILES: RepoFile[] = [...CORE_AND_BUILD_FILES, ...UI_AND_TEST_FILES];

export async function downloadAndroidRepoZip(): Promise<void> {
  const zip = new JSZip();

  const readme = `# Widget Studio — Material 3 & Dynamic Color

Refactored drop-in upgrade for \`liveshine/Widgets\`.

## What changed
- Migrated \`MainActivity\` and \`WidgetConfigureActivity\` to **Jetpack Compose Material 3** with Android 15 edge-to-edge \`Scaffold\`, \`NavigationBar\`, \`FilterChip\`, and \`SingleChoiceSegmentedButtonRow\`.
- Added **Dynamic Color (Material You)** across both app (\`dynamicDarkColorScheme\` / \`dynamicLightColorScheme\`) and Glance widgets (\`GlanceTheme.colors\`).
- Upgraded \`LinkGlanceWidget\` with system corner radius, \`ContentScale.Crop\`, WCAG contrast-safe buttons, native \`TextClock\` via \`AndroidRemoteViews\`, local image disk cache (\`WidgetImageCache.kt\`), and 4 responsive size tiers.
- Upgraded \`GeminiClient\` with strict JSON \`responseSchema\` and a refined Material 3 design prompt so Gemini generates balanced, high-contrast widgets.
- Removed unused legacy \`LinkWidgetProvider.kt\`, \`link_widget_info.xml\`, and \`widget_link.xml\`.
- Added unit tests and SHA-256 verification metadata to GitHub Actions releases.

## Note on signing
Keep your existing \`signing/widget-studio-signing.p12.enc.b64\` file and \`WIDGETS_KEYSTORE_PASSWORD\` GitHub secret in the repo when copying these files over.
`;

  zip.file('README.md', readme);
  for (const file of ALL_REPO_FILES) {
    zip.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'widget-studio-material3.zip';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
