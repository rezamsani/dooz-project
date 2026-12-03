package ir.rezamsanitrrga.dooz;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.os.IBinder;
import android.os.RemoteException;
import android.util.Base64;

import androidx.activity.result.ActivityResult;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;

import com.android.vending.billing.IInAppBillingService;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONException;
import org.json.JSONObject;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.ArrayList;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Capacitor plugin for Cafe Bazaar in-app billing using Bazaar's AIDL IAB service. */
@CapacitorPlugin(name = "DoozBilling")
public class DoozBillingPlugin extends Plugin {
    private static final String BAZAAR_PACKAGE = "com.farsitel.bazaar";
    private static final String BAZAAR_BIND_ACTION = "ir.cafebazaar.pardakht.InAppBillingService.BIND";
    private static final int BILLING_API_VERSION = 3;
    private static final String ITEM_TYPE_INAPP = "inapp";

    private static final int RESPONSE_OK = 0;
    private static final int RESPONSE_USER_CANCELED = 1;
    private static final int RESPONSE_ITEM_ALREADY_OWNED = 7;

    private static final String KEY_RESPONSE_CODE = "RESPONSE_CODE";
    private static final String KEY_BUY_INTENT = "BUY_INTENT";
    private static final String KEY_ITEM_ID_LIST = "ITEM_ID_LIST";
    private static final String KEY_DETAILS_LIST = "DETAILS_LIST";
    private static final String KEY_PURCHASE_DATA = "INAPP_PURCHASE_DATA";
    private static final String KEY_DATA_SIGNATURE = "INAPP_DATA_SIGNATURE";
    private static final String KEY_PURCHASE_DATA_LIST = "INAPP_PURCHASE_DATA_LIST";
    private static final String KEY_DATA_SIGNATURE_LIST = "INAPP_DATA_SIGNATURE_LIST";
    private static final String KEY_CONTINUATION_TOKEN = "INAPP_CONTINUATION_TOKEN";

    private static final String LEGACY_PRODUCT = BuildConfig.BILLING_PRODUCT_ID;
    private static final String RECEIPT = "receipt";
    private static final String SIGNATURE = "signature";

    private enum Action { OFFER, RESTORE, PURCHASE }

    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private ActivityResultLauncher<IntentSenderRequest> purchaseLauncher;
    private ServiceConnection serviceConnection;
    private PluginCall activeCall;
    private boolean awaitingPurchaseResult = false;

    @Override
    public void load() {
        purchaseLauncher = getBridge().registerForActivityResult(
            new ActivityResultContracts.StartIntentSenderForResult(),
            this::handlePurchaseResult
        );
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        String product = requestedProduct(call);
        if (product == null) return;
        SharedPreferences preferences = preferences();
        String receipt = preferences.getString(receiptKey(RECEIPT, product), "");
        String signature = preferences.getString(receiptKey(SIGNATURE, product), "");
        call.resolve(status(product, isValid(product, receipt, signature)));
    }

    @PluginMethod
    public void getOffer(PluginCall call) {
        connect(call, Action.OFFER);
    }

    @PluginMethod
    public void restore(PluginCall call) {
        connect(call, Action.RESTORE);
    }

    @PluginMethod
    public void purchase(PluginCall call) {
        connect(call, Action.PURCHASE);
    }

    private String requestedProduct(PluginCall call) {
        String product = call.getString("productId");
        if (product == null || LEGACY_PRODUCT.equals(product)) return LEGACY_PRODUCT;
        switch (product) {
            case "dooz_theme_jade":
            case "dooz_theme_cobalt":
            case "dooz_theme_pomegranate":
            case "dooz_theme_parchment":
            case "dooz_theme_mist":
            case "dooz_theme_peach":
            case "dooz_theme_ruby_ember":
            case "dooz_theme_smoke_gold":
            case "dooz_theme_pure_gold":
                return product;
            default:
                call.reject("Unknown billing product", "UNKNOWN_PRODUCT");
                return null;
        }
    }

    private static String receiptKey(String key, String product) {
        return LEGACY_PRODUCT.equals(product) ? key : key + ":" + product;
    }

    private void connect(PluginCall call, Action action) {
        String product = requestedProduct(call);
        if (product == null) return;
        getActivity().runOnUiThread(() -> {
            if (BuildConfig.BILLING_PUBLIC_KEY.isEmpty()) {
                call.reject("Billing public key is missing", "NOT_CONFIGURED");
                return;
            }
            if (activeCall != null || serviceConnection != null || awaitingPurchaseResult) {
                call.reject("Billing request already in progress", "BUSY");
                return;
            }
            activeCall = call;
            ServiceConnection connection = new ServiceConnection() {
                @Override
                public void onServiceConnected(ComponentName name, IBinder binder) {
                    if (serviceConnection != this) return;
                    IInAppBillingService service = IInAppBillingService.Stub.asInterface(binder);
                    executor.execute(() -> runAction(call, this, service, action, product));
                }

                @Override
                public void onServiceDisconnected(ComponentName name) {
                    if (serviceConnection == this && !awaitingPurchaseResult) {
                        getActivity().runOnUiThread(() -> {
                            if (serviceConnection == this && activeCall == call && !awaitingPurchaseResult) {
                                fail(call, "UNAVAILABLE");
                            }
                        });
                    }
                }
            };
            serviceConnection = connection;
            Intent intent = new Intent(BAZAAR_BIND_ACTION);
            intent.setPackage(BAZAAR_PACKAGE);
            try {
                boolean bound = getContext().bindService(intent, connection, Context.BIND_AUTO_CREATE);
                if (!bound) {
                    fail(call, "UNAVAILABLE");
                }
            } catch (RuntimeException exception) {
                fail(call, "UNAVAILABLE");
            }
        });
    }

    private void runAction(PluginCall call, ServiceConnection connection, IInAppBillingService service, Action action, String product) {
        String packageName = getContext().getPackageName();
        try {
            if (service.isBillingSupported(BILLING_API_VERSION, packageName, ITEM_TYPE_INAPP) != RESPONSE_OK) {
                postFail(call, connection, "UNAVAILABLE");
                return;
            }
            if (action == Action.PURCHASE) {
                Bundle buyIntentBundle = service.getBuyIntent(BILLING_API_VERSION, packageName, product, ITEM_TYPE_INAPP, "");
                int code = buyIntentBundle == null ? -1 : buyIntentBundle.getInt(KEY_RESPONSE_CODE, -1);
                if (code == RESPONSE_ITEM_ALREADY_OWNED) {
                    query(call, connection, service, false, product);
                    return;
                }
                @SuppressWarnings("deprecation")
                PendingIntent pendingIntent = buyIntentBundle == null ? null : buyIntentBundle.getParcelable(KEY_BUY_INTENT);
                if (code != RESPONSE_OK || pendingIntent == null || purchaseLauncher == null) {
                    postFail(call, connection, "PURCHASE_FAILED");
                    return;
                }
                getActivity().runOnUiThread(() -> {
                    if (serviceConnection != connection || activeCall != call) return;
                    awaitingPurchaseResult = true;
                    try {
                        purchaseLauncher.launch(new IntentSenderRequest.Builder(pendingIntent.getIntentSender()).build());
                    } catch (RuntimeException exception) {
                        awaitingPurchaseResult = false;
                        fail(call, "UNAVAILABLE");
                    }
                });
                return;
            }
            query(call, connection, service, action == Action.OFFER, product);
        } catch (RemoteException | RuntimeException exception) {
            postFail(call, connection, "UNAVAILABLE");
        }
    }

    private void query(PluginCall call, ServiceConnection connection, IInAppBillingService service, boolean includePrice, String product) {
        String packageName = getContext().getPackageName();
        try {
            String ownedData = null;
            String ownedSignature = null;
            String token = null;
            do {
                Bundle owned = service.getPurchases(BILLING_API_VERSION, packageName, ITEM_TYPE_INAPP, token);
                if (owned == null || owned.getInt(KEY_RESPONSE_CODE, -1) != RESPONSE_OK) {
                    postFail(call, connection, "UNAVAILABLE");
                    return;
                }
                ArrayList<String> dataList = owned.getStringArrayList(KEY_PURCHASE_DATA_LIST);
                ArrayList<String> sigList = owned.getStringArrayList(KEY_DATA_SIGNATURE_LIST);
                if (dataList != null) {
                    for (int i = 0; i < dataList.size(); i++) {
                        String data = dataList.get(i);
                        String sig = sigList != null && i < sigList.size() ? sigList.get(i) : "";
                        if (isProductReceipt(product, data)) {
                            ownedData = data;
                            ownedSignature = sig;
                            break;
                        }
                    }
                }
                token = ownedData == null ? owned.getString(KEY_CONTINUATION_TOKEN) : null;
            } while (token != null && !token.isEmpty());

            boolean isOwned = false;
            if (ownedData != null) {
                if (!saveReceipt(product, ownedData, ownedSignature)) {
                    postFail(call, connection, "VERIFICATION_FAILED");
                    return;
                }
                isOwned = true;
            } else if (!preferences().edit().remove(receiptKey(RECEIPT, product)).remove(receiptKey(SIGNATURE, product)).commit()) {
                postFail(call, connection, "STORAGE_FAILED");
                return;
            }

            JSObject response = status(product, isOwned);
            if (includePrice) {
                String price = fetchProductPrice(service, packageName, product);
                if (price != null && !price.isEmpty()) {
                    response.put("price", price);
                }
            }
            postResolve(call, connection, response);
        } catch (RemoteException | RuntimeException exception) {
            postFail(call, connection, "UNAVAILABLE");
        }
    }

    private String fetchProductPrice(IInAppBillingService service, String packageName, String product) throws RemoteException {
        Bundle querySkus = new Bundle();
        querySkus.putStringArrayList(KEY_ITEM_ID_LIST, new ArrayList<>(Collections.singletonList(product)));
        Bundle detailsBundle = service.getSkuDetails(BILLING_API_VERSION, packageName, ITEM_TYPE_INAPP, querySkus);
        if (detailsBundle == null || detailsBundle.getInt(KEY_RESPONSE_CODE, -1) != RESPONSE_OK) {
            return null;
        }
        ArrayList<String> detailsList = detailsBundle.getStringArrayList(KEY_DETAILS_LIST);
        if (detailsList == null) return null;
        for (String itemJson : detailsList) {
            try {
                JSONObject item = new JSONObject(itemJson);
                if (product.equals(item.optString("productId"))) {
                    return item.optString("price", null);
                }
            } catch (JSONException ignored) {
                // Skip malformed SKU detail entries and keep inspecting others.
            }
        }
        return null;
    }

    private void handlePurchaseResult(ActivityResult result) {
        PluginCall call = activeCall;
        if (!awaitingPurchaseResult || call == null) return;
        awaitingPurchaseResult = false;
        Intent data = result.getData();
        if (result.getResultCode() == Activity.RESULT_CANCELED) {
            fail(call, "CANCELED");
            return;
        }
        if (result.getResultCode() != Activity.RESULT_OK || data == null) {
            fail(call, "PURCHASE_FAILED");
            return;
        }
        int code = data.getIntExtra(KEY_RESPONSE_CODE, -1);
        String purchaseData = data.getStringExtra(KEY_PURCHASE_DATA);
        String signature = data.getStringExtra(KEY_DATA_SIGNATURE);
        String product = requestedProduct(call);
        if (code == RESPONSE_USER_CANCELED) {
            fail(call, "CANCELED");
        } else if (code == RESPONSE_OK && purchaseData != null && saveReceipt(product, purchaseData, signature)) {
            resolve(call, status(product, true));
        } else if (code == RESPONSE_ITEM_ALREADY_OWNED) {
            restoreAfterAlreadyOwned(call);
        } else {
            fail(call, "PURCHASE_FAILED");
        }
    }

    private void restoreAfterAlreadyOwned(PluginCall call) {
        releaseConnection();
        activeCall = null;
        connect(call, Action.RESTORE);
    }

    private boolean isProductReceipt(String product, String data) {
        if (data == null || data.isEmpty()) return false;
        try {
            return product.equals(new JSONObject(data).optString("productId"));
        } catch (JSONException exception) {
            return false;
        }
    }

    private boolean saveReceipt(String product, String data, String signature) {
        return isValid(product, data, signature) && preferences().edit().putString(receiptKey(RECEIPT, product), data)
            .putString(receiptKey(SIGNATURE, product), signature).commit();
    }

    private boolean isValid(String product, String data, String signature) {
        if (BuildConfig.BILLING_PUBLIC_KEY.isEmpty() || data == null || data.isEmpty() || signature == null || signature.isEmpty()) {
            return false;
        }
        try {
            JSONObject receipt = new JSONObject(data);
            return product != null && product.equals(receipt.optString("productId"))
                && getContext().getPackageName().equals(receipt.optString("packageName"))
                && receipt.optInt("purchaseState", -1) == 0
                && !receipt.optString("token", receipt.optString("purchaseToken")).isEmpty()
                && verifySignature(BuildConfig.BILLING_PUBLIC_KEY, data, signature);
        } catch (JSONException | RuntimeException exception) {
            return false;
        }
    }

    private static boolean verifySignature(String base64PublicKey, String signedData, String signature) {
        try {
            byte[] keyBytes = Base64.decode(base64PublicKey, Base64.DEFAULT);
            PublicKey key = KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(keyBytes));
            Signature sig = Signature.getInstance("SHA1withRSA");
            sig.initVerify(key);
            sig.update(signedData.getBytes(StandardCharsets.UTF_8));
            return sig.verify(Base64.decode(signature, Base64.DEFAULT));
        } catch (GeneralSecurityException | IllegalArgumentException exception) {
            return false;
        }
    }

    private SharedPreferences preferences() {
        return getContext().getSharedPreferences("dooz_billing_" + BuildConfig.FLAVOR, Context.MODE_PRIVATE);
    }

    private JSObject status(String product, boolean owned) {
        return new JSObject().put("store", BuildConfig.FLAVOR)
            .put("configured", !BuildConfig.BILLING_PUBLIC_KEY.isEmpty()).put("owned", owned).put("productId", product);
    }

    private void postResolve(PluginCall call, ServiceConnection connection, JSObject response) {
        getActivity().runOnUiThread(() -> {
            if (serviceConnection == connection && activeCall == call) {
                resolve(call, response);
            }
        });
    }

    private void postFail(PluginCall call, ServiceConnection connection, String code) {
        getActivity().runOnUiThread(() -> {
            if (serviceConnection == connection && activeCall == call) {
                fail(call, code);
            }
        });
    }

    private void resolve(PluginCall call, JSObject response) {
        activeCall = null;
        awaitingPurchaseResult = false;
        releaseConnection();
        call.resolve(response);
    }

    private void fail(PluginCall call, String code) {
        activeCall = null;
        awaitingPurchaseResult = false;
        releaseConnection();
        call.reject("Store billing operation failed", code);
    }

    private void releaseConnection() {
        ServiceConnection connection = serviceConnection;
        serviceConnection = null;
        if (connection != null) {
            try {
                getContext().unbindService(connection);
            } catch (IllegalArgumentException ignored) {
                // Service was not registered or already unbound.
            }
        }
    }

    @Override
    protected void handleOnDestroy() {
        awaitingPurchaseResult = false;
        activeCall = null;
        releaseConnection();
        executor.shutdownNow();
    }
}
