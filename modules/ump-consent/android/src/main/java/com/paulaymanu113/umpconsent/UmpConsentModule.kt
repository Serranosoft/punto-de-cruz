package com.paulaymanu113.umpconsent

import androidx.preference.PreferenceManager
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class UmpConsentModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("PuntoDeCruzUmpConsent")

    AsyncFunction<String?>("getAnalyticsStorageValue") {
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      val values = PreferenceManager.getDefaultSharedPreferences(context)
        .getString("UMP_consentModeValues", null)
      if (values?.length == 4) values[3].toString() else null
    }
  }
}
