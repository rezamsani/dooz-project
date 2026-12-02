package ir.rezamsanitrrga.dooz;

import android.os.Handler;
import android.os.Looper;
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

@CapacitorPlugin(name = "DoozAds")
public class DoozAdsPlugin extends Plugin {
    private static final String APP_OPEN_ID = BuildConfig.ADIVERY_APP_OPEN_ID;
    private static final String REWARDED_ID = BuildConfig.ADIVERY_REWARDED_ID;
    private static final String BANNER_ID = BuildConfig.ADIVERY_BANNER_ID;
    private static boolean configured;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final Runnable startupTimeout = this::finishStartup;
    private final Runnable rewardTimeout = () -> resolveReward("unavailable");
    private boolean startupListening;
    private boolean startupAttempted;
    private boolean startupShowing;
    private PluginCall startupCall;
    private boolean listening;
    private boolean rewardShowing;
    private PluginCall rewardCall;
    private AdiveryBannerAdView banner;
    private boolean bannerLoaded;
    private int bannerBottomInset;
    private int reservedBannerHeight;

    @Override
    public void load() {
        if (BuildConfig.ADIVERY_APP_ID.isEmpty() ||
            (APP_OPEN_ID.isEmpty() && REWARDED_ID.isEmpty() && BANNER_ID.isEmpty())) return;
        if (!configured) {
            Adivery.configure(getActivity().getApplication(), BuildConfig.ADIVERY_APP_ID);
            configured = true;
        }
        if (!APP_OPEN_ID.isEmpty()) prepareStartupPlacement();
        if (REWARDED_ID.isEmpty()) return;
        Adivery.addPlacementListener(REWARDED_ID, new AdiveryListener() {
            @Override
            public void onRewardedAdClosed(@NonNull String placementId, boolean isRewarded) {
                main.post(() -> {
                    if (!listening || !rewardShowing || !REWARDED_ID.equals(placementId)) return;
                    rewardShowing = false;
                    resolveReward(isRewarded ? "rewarded" : "dismissed");
                    Adivery.prepareRewardedAd(getActivity(), REWARDED_ID);
                });
            }
        });
        listening = true;
        Adivery.prepareRewardedAd(getActivity(), REWARDED_ID);
    }

    private void prepareStartupPlacement() {
        Adivery.addPlacementListener(APP_OPEN_ID, new AdiveryListener() {
            @Override
            public void onAppOpenAdLoaded(@NonNull String placementId) {
                if (APP_OPEN_ID.equals(placementId)) main.post(DoozAdsPlugin.this::showStartupIfReady);
            }

            @Override
            public void onAppOpenAdClosed(@NonNull String placementId) {
                if (APP_OPEN_ID.equals(placementId)) main.post(DoozAdsPlugin.this::finishStartup);
            }
        });
        startupListening = true;
        try {
            Adivery.prepareAppOpenAd(getActivity(), APP_OPEN_ID);
        } catch (RuntimeException error) {
            Adivery.removePlacementListener(APP_OPEN_ID);
            startupListening = false;
        }
    }

    @PluginMethod
    public void showStartup(PluginCall call) {
        main.post(() -> {
            if (!startupListening || startupAttempted || getActivity().isFinishing()) {
                call.resolve();
                return;
            }
            startupAttempted = true;
            startupCall = call;
            main.postDelayed(startupTimeout, 2_500);
            showStartupIfReady();
        });
    }

    private void showStartupIfReady() {
        if (startupCall == null || startupShowing || !Adivery.isLoaded(APP_OPEN_ID)) return;
        if (getActivity().isFinishing() || getActivity().isDestroyed()) {
            finishStartup();
            return;
        }
        startupShowing = true;
        main.removeCallbacks(startupTimeout);
        main.postDelayed(startupTimeout, 120_000);
        try {
            Adivery.showAppOpenAd(getActivity(), APP_OPEN_ID);
        } catch (RuntimeException error) {
            finishStartup();
        }
    }

    private void finishStartup() {
        main.removeCallbacks(startupTimeout);
        startupShowing = false;
        PluginCall call = startupCall;
        startupCall = null;
        if (call != null) call.resolve();
    }

    @PluginMethod
    public void getCapabilities(PluginCall call) {
        main.post(() -> call.resolve(new JSObject()
            .put("rewarded", listening)
            .put("banner", configured && !BANNER_ID.isEmpty())));
    }

    @PluginMethod
    public void showRewarded(PluginCall call) {
        main.post(() -> {
            if (!listening || rewardShowing || getActivity().isFinishing()) {
                call.resolve(new JSObject().put("status", "unavailable"));
                return;
            }
            if (!Adivery.isLoaded(REWARDED_ID)) {
                Adivery.prepareRewardedAd(getActivity(), REWARDED_ID);
                call.resolve(new JSObject().put("status", "unavailable"));
                return;
            }
            rewardCall = call;
            rewardShowing = true;
            main.postDelayed(rewardTimeout, 180_000);
            try {
                Adivery.showAd(REWARDED_ID);
            } catch (RuntimeException e) {
                rewardShowing = false;
                resolveReward("unavailable");
            }
        });
    }

    private void resolveReward(String status) {
        main.removeCallbacks(rewardTimeout);
        PluginCall call = rewardCall;
        rewardCall = null;
        if (call != null) call.resolve(new JSObject().put("status", status));
    }

    @PluginMethod
    public void setBannerVisible(PluginCall call) {
        main.post(() -> {
            if (!Boolean.TRUE.equals(call.getBoolean("visible"))) {
                removeBanner();
            } else if (configured && !BANNER_ID.isEmpty() && banner == null && !getActivity().isFinishing()) {
                loadBanner();
            }
            call.resolve();
        });
    }

    private void loadBanner() {
        WebView web = getBridge().getWebView();
        if (!(web.getParent() instanceof CoordinatorLayout parent)) return;
        int height = Math.round(50 * web.getResources().getDisplayMetrics().density);
        AdiveryBannerAdView view = new AdiveryBannerAdView(getActivity());
        banner = view;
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
            public void onError(@NonNull String reason) {
                main.post(() -> {
                    if (banner == view && !bannerLoaded) removeBanner();
                });
            }
        });
        CoordinatorLayout.LayoutParams layout = new CoordinatorLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, height);
        layout.gravity = Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL;
        parent.addView(view, layout);
        ViewCompat.requestApplyInsets(view);
        try {
            view.loadAd();
        } catch (RuntimeException e) {
            removeBanner();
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
    protected void handleOnDestroy() {
        main.removeCallbacksAndMessages(null);
        if (startupListening) Adivery.removePlacementListener(APP_OPEN_ID);
        startupListening = false;
        finishStartup();
        if (listening) Adivery.removePlacementListener(REWARDED_ID);
        listening = false;
        resolveReward("unavailable");
        removeBanner();
    }
}
