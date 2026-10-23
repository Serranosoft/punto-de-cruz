import { Alert, Platform, ToastAndroid } from "react-native";
import * as MediaLibrary from 'expo-media-library';
import * as Print from 'expo-print';
import { File } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

export async function convertToPdf(image) {
    const base64Image = await new File(image).base64();
    const html = `
                    <html>
                      <head>
                        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
                      </head>
                      <body style="text-align: center;">
                        <img
                          src="data:image/jpeg;base64,${base64Image}"
                          style="width: 90vw;" />
                      </body>
                    </html>
                `;

    const { uri } = await Print.printToFileAsync({ html });

    await shareAsync(uri, { UTI: 'com.adobe.pdf', mimeType: 'application/pdf' });
};


/** Guarda la conversión solicitando únicamente acceso de escritura cuando es necesario. */
export async function requestPermissions(conversion, messages) {
    try {
        // Android 13+ can insert our own images through MediaStore without
        // permission to read the user's photos. Older Android and iOS use
        // write-only access; never request general gallery access here.
        const canSaveWithoutPermission = Platform.OS === "android" && Number(Platform.Version) >= 33;
        if (!canSaveWithoutPermission) {
            const { status } = await MediaLibrary.requestPermissionsAsync(true, []);
            if (status !== "granted") {
                showMessage(messages.PERMISSION_DENIED);
                return;
            }
        }
        await save(conversion, messages);
    } catch (error) {
        console.warn("Could not request media-library permission", error);
        showMessage(messages.PERMISSION_DENIED);
    }
}

/** Almacenar en galería */
async function save(conversion, messages) {
    try {
        if (Platform.OS === "ios") {
            await MediaLibrary.saveToLibraryAsync(conversion);
            showMessage(messages.SUCCESS);
            return;
        }

        // Insert the local file directly into its destination album. Looking up
        // existing albums/assets first would require broad read permissions.
        await MediaLibrary.createAlbumAsync(messages.ALBUM_NAME, undefined, false, conversion);
        showMessage(messages.SUCCESS);

    } catch (error) {
        console.warn("Could not save media to the library", error);
        showMessage(messages.PERMISSION_DENIED);
    }
}

function showMessage(message) {
    if (Platform.OS === "android") {
        ToastAndroid.showWithGravityAndOffset(message, ToastAndroid.LONG, ToastAndroid.BOTTOM, 25, 50);
    } else {
        Alert.alert(message);
    }
}
