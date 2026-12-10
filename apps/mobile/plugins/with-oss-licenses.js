// @ai/created(Claude Opus 5.5): Config plugin that exports Android dependency licenses with AboutLibraries and regenerates the in-app licenses list on every Gradle build.

const {
  withAppBuildGradle,
  withProjectBuildGradle,
} = require('expo/config-plugins');

const MARKER = '// with-oss-licenses';
const ABOUT_LIBRARIES_VERSION = '15.3.0';

// The export runs before preBuild and the JS bundle task, so both debug and EAS release builds
// bundle a licenses.json that matches the dependencies being built.
const APP_GRADLE = `
${MARKER}
apply plugin: 'com.mikepenz.aboutlibraries.plugin'

def ossLicensesReport = layout.buildDirectory.file('generated/aboutlibraries.json')

aboutLibraries {
  export {
    outputFile.set(ossLicensesReport)
  }
}

def generateOssLicenses = tasks.register('generateOssLicenses', Exec) {
  dependsOn 'exportLibraryDefinitions'
  workingDir rootDir.parentFile
  commandLine 'node', 'scripts/generate-licenses.mjs', ossLicensesReport.get().asFile.absolutePath
}

tasks.named('preBuild') { dependsOn generateOssLicenses }
tasks.matching { it.name ==~ /createBundle.*JsAndAssets/ }.configureEach { dependsOn generateOssLicenses }
`;

function withRootClasspath(config) {
  return withProjectBuildGradle(config, (config) => {
    let src = config.modResults.contents;
    if (src.includes(MARKER)) return config;

    const repositories = /buildscript\s*\{\s*repositories\s*\{/;
    const anchor = "classpath('com.facebook.react:react-native-gradle-plugin')";
    if (!repositories.test(src) || !src.includes(anchor)) {
      throw new Error('with-oss-licenses: unexpected android/build.gradle');
    }

    // The AboutLibraries plugin is only published to the Gradle Plugin Portal
    src = src.replace(
      repositories,
      (match) => `${match}\n    gradlePluginPortal() ${MARKER}`,
    );
    src = src.replace(
      anchor,
      `${anchor}\n    classpath('com.mikepenz.aboutlibraries.plugin:aboutlibraries-plugin:${ABOUT_LIBRARIES_VERSION}')`,
    );
    config.modResults.contents = src;
    return config;
  });
}

module.exports = (config) =>
  withAppBuildGradle(withRootClasspath(config), (config) => {
    if (!config.modResults.contents.includes(MARKER)) {
      config.modResults.contents += APP_GRADLE;
    }
    return config;
  });
