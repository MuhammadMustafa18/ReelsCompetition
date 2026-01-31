package com.anonymous.ReelCompetitionApp;

import android.accessibilityservice.AccessibilityService;
import android.view.accessibility.AccessibilityEvent;
import android.util.Log;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.facebook.react.ReactApplication;
import com.facebook.react.ReactNativeHost;

public class ReelTrackerService extends AccessibilityService {

    private long lastScrollTime = 0;
    private static final long SCROLL_THRESHOLD_MS = 1000; // 1 second throttle

    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        Log.d("ReelTracker", "✅ Service Connected! We are listening...");
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event.getEventType() == AccessibilityEvent.TYPE_VIEW_SCROLLED) {
            long currentTime = System.currentTimeMillis();
            
            // 🛑 THROTTLE: If it's been less than 1 second, ignore it
            if (currentTime - lastScrollTime < SCROLL_THRESHOLD_MS) {
                return;
            }
            lastScrollTime = currentTime;

            CharSequence packageName = event.getPackageName();
            CharSequence className = event.getClassName(); 

            // 🔍 FILTER: Only count "ViewPager" (Reels/Stories)
            // "RecyclerView" is usually comments, messages, or feed grid.
            if (className == null || !className.toString().contains("ViewPager")) {
                Log.d("ReelTracker", "⛔ BLOCKED (Wrong View): " + className);
                return;
            }

            Log.d("ReelTracker", "📜 Valid Reel Scroll: " + className);
            try {
                if (ReelTrackerModule.reactContext != null) {
                    ReelTrackerModule.reactContext
                        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                        .emit("onReelWatched", null);
                    Log.d("ReelTracker", "🚀 Event sent to React Native!");
                } else {
                    Log.w("ReelTracker", "⚠️ ReactContext is null (Static check failed). App might be dead.");
                }
            } catch (Exception e) {
                Log.e("ReelTracker", "❌ Error sending event", e);
            }
        }
    }

    @Override
    public void onInterrupt() {
        Log.d("ReelTracker", "⛔ Service Interrupted");
    }
}
