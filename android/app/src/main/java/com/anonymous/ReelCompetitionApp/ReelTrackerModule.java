package com.anonymous.ReelCompetitionApp;

import android.content.Intent;
import android.provider.Settings;
import android.content.Context;
import android.text.TextUtils;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;

public class ReelTrackerModule extends ReactContextBaseJavaModule {
    
    public static ReactApplicationContext reactContext; // <--- Static reference

    public ReelTrackerModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext; // <--- Capture it!
    }

    @Override
    public String getName() {
        return "ReelTrackerModule";
    }

    @ReactMethod
    public void openSettings() {
        Intent intent = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        reactContext.startActivity(intent);
    }

    @ReactMethod
    public void checkPermission(Promise promise) {
        try {
            int accessibilityEnabled = 0;
            final String service = reactContext.getPackageName() + "/" + ReelTrackerService.class.getCanonicalName();
            
            try {
                accessibilityEnabled = Settings.Secure.getInt(
                    reactContext.getContentResolver(),
                    android.provider.Settings.Secure.ACCESSIBILITY_ENABLED
                );
            } catch (Settings.SettingNotFoundException e) {
                // Error finding setting, default to not enabled
            }
            
            TextUtils.SimpleStringSplitter mStringColonSplitter = new TextUtils.SimpleStringSplitter(':');

            if (accessibilityEnabled == 1) {
                String settingValue = Settings.Secure.getString(
                    reactContext.getContentResolver(),
                    Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
                );
                if (settingValue != null) {
                    mStringColonSplitter.setString(settingValue);
                    while (mStringColonSplitter.hasNext()) {
                        String accessibilityService = mStringColonSplitter.next();
                        if (accessibilityService.equalsIgnoreCase(service)) {
                            promise.resolve(true);
                            return;
                        }
                    }
                }
            }
            promise.resolve(false);
        } catch (Exception e) {
            promise.reject("ERROR", e);
        }
    }
    
    // Required for EventEmitter
    @ReactMethod
    public void addListener(String eventName) {
        // Keep: Required for RN built-in Event Emitter Calls.
    }

    @ReactMethod
    public void removeListeners(Integer count) {
        // Keep: Required for RN built-in Event Emitter Calls.
    }
}
