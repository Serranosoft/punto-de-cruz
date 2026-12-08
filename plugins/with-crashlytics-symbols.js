const { IOSConfig, withXcodeProject } = require('expo/config-plugins');

const PHASE_NAME = '[Firebase] Upload Crashlytics Symbols';
// RNFirebase 23 uses CocoaPods, rather than a Swift Package Manager checkout.
const RUN_SCRIPT = '"${PODS_ROOT}/FirebaseCrashlytics/run"';
const INPUT_PATHS = [
    '"${DWARF_DSYM_FOLDER_PATH}/${DWARF_DSYM_FILE_NAME}"',
    '"${DWARF_DSYM_FOLDER_PATH}/${DWARF_DSYM_FILE_NAME}/Contents/Resources/DWARF/${PRODUCT_NAME}"',
    '"${DWARF_DSYM_FOLDER_PATH}/${DWARF_DSYM_FILE_NAME}/Contents/Info.plist"',
    '"$(TARGET_BUILD_DIR)/$(UNLOCALIZED_RESOURCES_FOLDER_PATH)/GoogleService-Info.plist"',
    '"$(TARGET_BUILD_DIR)/$(EXECUTABLE_PATH)"',
];

module.exports = config => withXcodeProject(config, configWithProject => {
    const project = configWithProject.modResults;
    const [targetId] = IOSConfig.Target.findFirstNativeTarget(project);
    const phases = project.hash.project.objects.PBXShellScriptBuildPhase || {};
    const existingPhase = Object.entries(phases).find(([key, phase]) =>
        !key.endsWith('_comment') &&
        typeof phase === 'object' &&
        phase.name?.replace(/^"|"$/g, '') === PHASE_NAME
    );

    if (existingPhase) {
        existingPhase[1].shellScript = JSON.stringify(RUN_SCRIPT);
        existingPhase[1].inputPaths = INPUT_PATHS;
    } else {
        project.addBuildPhase([], 'PBXShellScriptBuildPhase', PHASE_NAME, targetId, {
            shellPath: '/bin/sh',
            shellScript: RUN_SCRIPT,
            inputPaths: INPUT_PATHS,
        });
    }

    return configWithProject;
});
