// @ai/created(Claude Opus 5.5): Config plugin that moves the FragmentManager back callback above React Native's so ExperimentalStack gets Android predictive back.

const { withMainActivity } = require('expo/config-plugins');

const MARKER = '// with-native-back-priority';

// ReactActivity registers an always-enabled back callback after the FragmentManager's,
// so every back gesture goes to JS and the native stack never sees its progress.
// The FragmentManager callback is only enabled when a native stack can pop, so putting
// it on top hands those gestures to the native stack and leaves the rest to React Native.
// The field is looked up by type because R8 may rename it.
const CODE = `
    ${MARKER}
    try {
      val field = androidx.fragment.app.FragmentManager::class.java.declaredFields
        .first { it.type == androidx.activity.OnBackPressedCallback::class.java }
      field.isAccessible = true
      val callback = field.get(supportFragmentManager) as androidx.activity.OnBackPressedCallback
      callback.remove()
      onBackPressedDispatcher.addCallback(this, callback)
    } catch (_: Exception) {}`;

module.exports = (config) =>
  withMainActivity(config, (config) => {
    const src = config.modResults.contents;
    if (src.includes(MARKER)) return config;

    const anchor = 'super.onCreate(null)';
    if (!src.includes(anchor)) {
      throw new Error(
        `with-native-back-priority: "${anchor}" not found in MainActivity`,
      );
    }
    config.modResults.contents = src.replace(anchor, anchor + CODE);
    return config;
  });
