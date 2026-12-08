// EAS file variables contain paths to files provisioned on the build worker.
// Local builds keep using the ignored client configuration files in app.json.
module.exports = ({ config }) => ({
    ...config,
    android: {
        ...config.android,
        googleServicesFile: process.env.GOOGLE_SERVICES_JSON || config.android.googleServicesFile,
    },
    ios: {
        ...config.ios,
        googleServicesFile: process.env.GOOGLE_SERVICES_PLIST || config.ios.googleServicesFile,
    },
});
