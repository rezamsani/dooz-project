package ir.rezamsanitrrga.dooz;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import androidx.annotation.NonNull;
import androidx.coordinatorlayout.widget.CoordinatorLayout;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.adivery.sdk.Adivery;
import com.adivery.sdk.AdiveryAdListener;
import com.adivery.sdk.AdiveryBannerAdView;
import com.adivery.sdk.AdiveryListener;
import com.adivery.sdk.BannerSize;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

@CapacitorPlugin(name = "DoozAds")
public class DoozAdsPlugin extends Plugin {
    private static final String TAG = "DoozAds";
    private static final String APP_OPEN_ID = BuildConfig.ADIVERY_APP_OPEN_ID;
    private static final String INTERSTITIAL_ID = BuildConfig.ADIVERY_INTERSTITIAL_ID;
    private static final int DAILY_LIMIT = 5;
    private static final String FULLSCREEN_DAY = "fullscreen_day";
    private static final String BANNER_DAY = "banner_day";
    private static final String REWARDED_ID = BuildConfig.ADIVERY_REWARDED_ID;
    private static final String BANNER_ID = BuildConfig.ADIVERY_BANNER_ID;
    private static boolean configured;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final Runnable appOpenTimeout = () -> {
        Log.d(TAG, "Startup ad timed out");
        resolveAppOpen();
    };
    private final Runnable interstitialTimeout = () -> {
        Log.d(TAG, "Between-round ad timed out");
        resolveInterstitial();
    };
    private final Runnable bannerTimeout = this::removeBanner;
    private final Runnable bannerRetry = this::tryBanner;
    private final Runnable bannerLoadTimeout = this::retryBanner;
    private final SimpleDateFormat adDay = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
    private final Runnable rewardTimeout = () -> {
        Log.d(TAG, "Rewarded ad timed out");
        resolveReward("unavailable");
    };
    private SharedPreferences impressions;
    private boolean foreground = true;
    private boolean appOpenListening;
    private boolean appOpenShowing;
    private boolean appOpenImpressed;
    private PluginCall appOpenCall;
    private boolean interstitialListening;
    private boolean interstitialShowing;
    private boolean interstitialImpressed;
    private PluginCall interstitialCall;
    private boolean listening;
    private boolean rewardShowing;
    private boolean rewardImpressed;
    private boolean bannerWanted;
    private boolean bannerImpressed;
    private PluginCall rewardCall;
    private AdiveryBannerAdView banner;
    private boolean bannerLoaded;
    private int bannerBottomInset;
    private int reservedBannerHeight;

    @Override
    public void load() {
        if (BuildConfig.ADIVERY_APP_ID.isEmpty()) {
            Log.w(TAG, "Adivery disabled: App ID is missing from this build");
            return;
        }
        if (APP_OPEN_ID.isEmpty() && INTERSTITIAL_ID.isEmpty() && REWARDED_ID.isEmpty() && BANNER_ID.isEmpty()) {
            Log.w(TAG, "Adivery disabled: no placements configured");
            return;
        }
        if (!configured) {
            try {
                Adivery.configure(getActivity().getApplication(), BuildConfig.ADIVERY_APP_ID);
                configured = true;
            } catch (RuntimeException error) {
                Log.w(TAG, "Adivery configuration failed: " + error.getClass().getSimpleName());
                return;
            }
        }
        adDay.setTimeZone(TimeZone.getTimeZone("Asia/Tehran"));
        impressions = getContext().getSharedPreferences("dooz_ad_impressions", Context.MODE_PRIVATE);
        if (!APP_OPEN_ID.isEmpty() && canShowAutomaticAd(FULLSCREEN_DAY)) prepareAppOpen();
        if (!INTERSTITIAL_ID.isEmpty() && canShowAutomaticAd(FULLSCREEN_DAY)) prepareInterstitial();
        if (REWARDED_ID.isEmpty()) return;
        Adivery.addPlacementListener(REWARDED_ID, new AdiveryListener() {
            @Override
            public void log(@NonNull String placementId, @NonNull String message) {
                if (REWARDED_ID.equals(placementId)) logSdkAvailability("Rewarded ad", message);
            }

            @Override
            public void onRewardedAdShown(@NonNull String placementId) {
                if (!REWARDED_ID.equals(placementId)) return;
                getActivity().runOnUiThread(() -> {
                    if (rewardShowing && !rewardImpressed) {
                        rewardImpressed = true;
                        recordImpression(null);
                        Log.d(TAG, "Rewarded ad shown");
                    }
                });
            }

            @Override
            public void onRewardedAdClosed(@NonNull String placementId, boolean isRewarded) {
                main.post(() -> {
                    if (!listening || !rewardShowing || !REWARDED_ID.equals(placementId)) return;
                    if (isRewarded && !rewardImpressed) recordImpression(null);
                    resolveReward(isRewarded ? "rewarded" : "dismissed");
                    if (impressionCount() < DAILY_LIMIT) prepareRewarded();
                });
            }
        });
        listening = true;
        if (impressionCount() < DAILY_LIMIT) prepareRewarded();
    }

    private void prepareAppOpen() {
        try {
            Adivery.addPlacementListener(APP_OPEN_ID, new AdiveryListener() {
                @Override
                public void log(@NonNull String placementId, @NonNull String message) {
                    if (APP_OPEN_ID.equals(placementId)) logSdkAvailability("Startup ad", message);
                }

                @Override
                public void onAppOpenAdLoaded(@NonNull String placementId) {
                    if (APP_OPEN_ID.equals(placementId)) main.post(DoozAdsPlugin.this::tryAppOpen);
                }

                @Override
                public void onAppOpenAdShown(@NonNull String placementId) {
                    if (!APP_OPEN_ID.equals(placementId)) return;
                    main.post(() -> {
                        if (!appOpenShowing || appOpenImpressed) return;
                        appOpenImpressed = true;
                        recordImpression(FULLSCREEN_DAY);
                        Log.d(TAG, "Startup ad shown");
                        main.removeCallbacks(appOpenTimeout);
                        main.postDelayed(appOpenTimeout, 45_000);
                    });
                }

                @Override
                public void onAppOpenAdClosed(@NonNull String placementId) {
                    if (APP_OPEN_ID.equals(placementId)) main.post(DoozAdsPlugin.this::resolveAppOpen);
                }
            });
            appOpenListening = true;
            Adivery.prepareAppOpenAd(getActivity(), APP_OPEN_ID);
        } catch (RuntimeException error) {
            Log.w(TAG, "Startup ad preparation failed: " + error.getClass().getSimpleName());
        }
    }

    @PluginMethod
    public void showFirstLaunchAd(PluginCall call) {
        main.post(() -> {
            if (impressions == null || APP_OPEN_ID.isEmpty() || appOpenCall != null ||
                !canShowAutomaticAd(FULLSCREEN_DAY)) {
                call.resolve();
                return;
            }
            if (!appOpenListening) prepareAppOpen();
            if (!appOpenListening) {
                call.resolve();
                return;
            }
            appOpenCall = call;
            appOpenImpressed = false;
            main.postDelayed(appOpenTimeout, 2500);
            tryAppOpen();
        });
    }

    private void tryAppOpen() {
        if (appOpenCall == null || appOpenShowing) return;
        if (!activityReady() || !canShowAutomaticAd(FULLSCREEN_DAY)) {
            resolveAppOpen();
            return;
        }
        try {
            if (!Adivery.isLoaded(APP_OPEN_ID)) return;
            appOpenShowing = true;
            main.removeCallbacks(appOpenTimeout);
            main.postDelayed(appOpenTimeout, 3000);
            Adivery.showAppOpenAd(getActivity(), APP_OPEN_ID);
        } catch (RuntimeException error) {
            Log.w(TAG, "Startup ad failed: " + error.getClass().getSimpleName());
            resolveAppOpen();
        }
    }

    private void resolveAppOpen() {
        main.removeCallbacks(appOpenTimeout);
        appOpenShowing = false;
        PluginCall call = appOpenCall;
        appOpenCall = null;
        if (call != null) call.resolve();
    }

    private void prepareRewarded() {
        try {
            Adivery.prepareRewardedAd(getActivity(), REWARDED_ID);
        } catch (RuntimeException ignored) {
            // The player can retry when a rewarded placement is available.
        }
    }

    private int impressionCount() {
        String today = adDay.format(new Date());
        return today.equals(impressions.getString("day", "")) ? impressions.getInt("count", 0) : 0;
    }

    private boolean canShowAutomaticAd(String dayKey) {
        return impressionCount() < DAILY_LIMIT &&
            !adDay.format(new Date()).equals(impressions.getString(dayKey, ""));
    }

    private void recordImpression(String dayKey) {
        String today = adDay.format(new Date());
        int count = today.equals(impressions.getString("day", "")) ? impressions.getInt("count", 0) : 0;
        SharedPreferences.Editor update = impressions.edit().putString("day", today)
            .putInt("count", count + 1);
        if (dayKey != null) update.putString(dayKey, today);
        update.apply();
    }

    private void logSdkAvailability(String format, String message) {
        String lower = message.toLowerCase(Locale.ROOT);
        if (lower.contains("no fill") || lower.contains("no ad available")) {
            Log.d(TAG, format + ": provider returned no ad");
        } else if (lower.contains("network error") || lower.contains("timeout")) {
            Log.d(TAG, format + ": provider reported a network error or timeout");
        }
    }

    private boolean activityReady() {
        return foreground && !getActivity().isFinishing() && !getActivity().isDestroyed();
    }

    private void prepareInterstitial() {
        if (interstitialListening) return;
        Adivery.addPlacementListener(INTERSTITIAL_ID, new AdiveryListener() {
            @Override
            public void log(@NonNull String placementId, @NonNull String message) {
                if (INTERSTITIAL_ID.equals(placementId)) logSdkAvailability("Between-round ad", message);
            }

            @Override
            public void onInterstitialAdShown(@NonNull String placementId) {
                if (!INTERSTITIAL_ID.equals(placementId)) return;
                getActivity().runOnUiThread(() -> {
                    if (interstitialShowing && !interstitialImpressed) {
                        interstitialImpressed = true;
                        recordImpression(FULLSCREEN_DAY);
                        Log.d(TAG, "Between-round ad shown");
                        main.removeCallbacks(interstitialTimeout);
                        main.postDelayed(interstitialTimeout, 45_000);
                    }
                });
            }

            @Override
            public void onInterstitialAdClosed(@NonNull String placementId) {
                if (!INTERSTITIAL_ID.equals(placementId)) return;
                main.post(() -> {
                    resolveInterstitial();
                });
            }
        });
        interstitialListening = true;
        requestInterstitial();
    }

    private void requestInterstitial() {
        try {
            Adivery.prepareInterstitialAd(getActivity(), INTERSTITIAL_ID);
        } catch (RuntimeException ignored) {
            // An unavailable placement must not delay the next round.
        }
    }

    @PluginMethod
    public void showBetweenRounds(PluginCall call) {
        main.post(() -> {
            if (impressions == null || INTERSTITIAL_ID.isEmpty() || !activityReady() ||
                appOpenShowing || rewardShowing || interstitialShowing || !canShowAutomaticAd(FULLSCREEN_DAY)) {
                call.resolve();
                return;
            }
            if (!interstitialListening) prepareInterstitial();
            if (!Adivery.isLoaded(INTERSTITIAL_ID)) {
                Log.d(TAG, "Between-round ad not ready");
                requestInterstitial();
                call.resolve();
                return;
            }
            removeBanner();
            interstitialShowing = true;
            interstitialImpressed = false;
            interstitialCall = call;
            main.postDelayed(interstitialTimeout, 3000);
            try {
                Adivery.showAd(INTERSTITIAL_ID);
            } catch (RuntimeException error) {
                Log.w(TAG, "Between-round ad failed: " + error.getClass().getSimpleName());
                resolveInterstitial();
            }
        });
    }

    private void resolveInterstitial() {
        main.removeCallbacks(interstitialTimeout);
        interstitialShowing = false;
        PluginCall call = interstitialCall;
        interstitialCall = null;
        if (call != null) call.resolve();
        tryBanner();
    }

    @PluginMethod
    public void getCapabilities(PluginCall call) {
        main.post(() -> call.resolve(new JSObject()
            .put("rewarded", listening)
            .put("interstitial", configured && !INTERSTITIAL_ID.isEmpty())
            .put("banner", configured && !BANNER_ID.isEmpty())));
    }

    @PluginMethod
    public void showRewarded(PluginCall call) {
        main.post(() -> {
            if (!listening || appOpenShowing || rewardShowing || interstitialShowing || !activityReady()) {
                call.resolve(new JSObject().put("status", "unavailable"));
                return;
            }
            if (impressionCount() >= DAILY_LIMIT) {
                call.resolve(new JSObject().put("status", "limit"));
                return;
            }
            if (!Adivery.isLoaded(REWARDED_ID)) {
                Log.d(TAG, "Rewarded ad not ready");
                prepareRewarded();
                call.resolve(new JSObject().put("status", "unavailable"));
                return;
            }
            removeBanner();
            rewardCall = call;
            rewardImpressed = false;
            rewardShowing = true;
            main.postDelayed(rewardTimeout, 180_000);
            try {
                Adivery.showAd(REWARDED_ID);
            } catch (RuntimeException e) {
                Log.w(TAG, "Rewarded ad failed: " + e.getClass().getSimpleName());
                resolveReward("unavailable");
            }
        });
    }

    private void resolveReward(String status) {
        main.removeCallbacks(rewardTimeout);
        rewardShowing = false;
        PluginCall call = rewardCall;
        rewardCall = null;
        if (call != null) call.resolve(new JSObject().put("status", status));
        tryBanner();
    }

    @PluginMethod
    public void setBannerVisible(PluginCall call) {
        main.post(() -> {
            bannerWanted = Boolean.TRUE.equals(call.getBoolean("visible"));
            main.removeCallbacks(bannerRetry);
            if (bannerWanted) tryBanner();
            else removeBanner();
            call.resolve();
        });
    }

    private void tryBanner() {
        if (bannerWanted && impressions != null && !BANNER_ID.isEmpty() && banner == null && activityReady() &&
            !appOpenShowing && !rewardShowing && !interstitialShowing && canShowAutomaticAd(BANNER_DAY)) loadBanner();
    }

    private void retryBanner() {
        removeBanner();
        if (bannerWanted && activityReady()) {
            main.removeCallbacks(bannerRetry);
            main.postDelayed(bannerRetry, 30_000);
        }
    }

    private void loadBanner() {
        WebView web = getBridge().getWebView();
        if (!(web.getParent() instanceof CoordinatorLayout parent)) return;
        int height = Math.round(50 * web.getResources().getDisplayMetrics().density);
        AdiveryBannerAdView view = new AdiveryBannerAdView(getActivity());
        banner = view;
        bannerImpressed = false;
        view.setVisibility(View.INVISIBLE);
        ViewCompat.setOnApplyWindowInsetsListener(view, (v, insets) -> {
            if (banner == view) {
                bannerBottomInset = insets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                ).bottom;
                if (bannerLoaded) reserveBannerSpace(web, view);
            }
            return insets;
        });
        view.setPlacementId(BANNER_ID);
        view.setRetryOnError(false);
        view.setBannerSize(BannerSize.BANNER);
        view.setBannerAdListener(new AdiveryAdListener() {
            @Override
            public void onAdLoaded() {
                main.post(() -> {
                    if (banner != view || bannerLoaded) return;
                    bannerLoaded = true;
                    reserveBannerSpace(web, view);
                    view.setVisibility(View.VISIBLE);
                });
            }

            @Override
            public void onAdShown() {
                getActivity().runOnUiThread(() -> {
                    if (banner != view || bannerImpressed) return;
                    bannerImpressed = true;
                    main.removeCallbacks(bannerLoadTimeout);
                    recordImpression(BANNER_DAY);
                    Log.d(TAG, "Banner ad shown");
                    main.postDelayed(bannerTimeout, 12_000);
                });
            }

            @Override
            public void onError(@NonNull String reason) {
                logSdkAvailability("Banner ad", reason);
                main.post(() -> {
                    if (banner != view || bannerImpressed) return;
                    retryBanner();
                });
            }
        });
        CoordinatorLayout.LayoutParams layout = new CoordinatorLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, height);
        layout.gravity = Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL;
        parent.addView(view, layout);
        ViewCompat.requestApplyInsets(view);
        main.postDelayed(bannerLoadTimeout, 15_000);
        try {
            view.loadAd();
        } catch (RuntimeException e) {
            retryBanner();
        }
    }

    private void reserveBannerSpace(WebView web, AdiveryBannerAdView view) {
        ViewGroup.MarginLayoutParams webLayout = (ViewGroup.MarginLayoutParams) web.getLayoutParams();
        CoordinatorLayout.LayoutParams bannerLayout = (CoordinatorLayout.LayoutParams) view.getLayoutParams();
        int baseMargin = webLayout.bottomMargin - reservedBannerHeight;
        int bottomMargin = Math.max(baseMargin, bannerBottomInset);
        int space = bottomMargin - baseMargin + bannerLayout.height;
        if (space == reservedBannerHeight && bannerLayout.bottomMargin == bottomMargin) return;
        bannerLayout.bottomMargin = bottomMargin;
        view.setLayoutParams(bannerLayout);
        reservedBannerHeight = space;
        webLayout.bottomMargin = baseMargin + space;
        web.setLayoutParams(webLayout);
    }

    private void removeBanner() {
        main.removeCallbacks(bannerTimeout);
        main.removeCallbacks(bannerLoadTimeout);
        AdiveryBannerAdView view = banner;
        if (view == null) return;
        banner = null;
        bannerLoaded = false;
        bannerBottomInset = 0;
        if (view.getParent() instanceof ViewGroup parent) parent.removeView(view);
        if (reservedBannerHeight > 0) {
            WebView web = getBridge().getWebView();
            ViewGroup.MarginLayoutParams layout = (ViewGroup.MarginLayoutParams) web.getLayoutParams();
            layout.bottomMargin = Math.max(0, layout.bottomMargin - reservedBannerHeight);
            web.setLayoutParams(layout);
            reservedBannerHeight = 0;
        }
    }

    @Override
    protected void handleOnPause() {
        foreground = false;
        if (!appOpenShowing) resolveAppOpen();
        main.removeCallbacks(bannerRetry);
        removeBanner();
    }

    @Override
    protected void handleOnResume() {
        foreground = true;
        tryBanner();
    }

    @Override
    protected void handleOnDestroy() {
        main.removeCallbacksAndMessages(null);
        bannerWanted = false;
        if (appOpenListening) Adivery.removePlacementListener(APP_OPEN_ID);
        appOpenListening = false;
        resolveAppOpen();
        if (interstitialListening) Adivery.removePlacementListener(INTERSTITIAL_ID);
        interstitialListening = false;
        resolveInterstitial();
        if (listening) Adivery.removePlacementListener(REWARDED_ID);
        listening = false;
        resolveReward("unavailable");
        removeBanner();
    }
}
