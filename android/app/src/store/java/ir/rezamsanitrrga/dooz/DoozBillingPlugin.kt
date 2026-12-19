package ir.rezamsanitrrga.dooz

import android.content.Context
import android.content.SharedPreferences
import android.util.Base64
import androidx.activity.result.ActivityResultRegistryOwner
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import ir.cafebazaar.poolakey.Connection
import ir.cafebazaar.poolakey.ConnectionState
import ir.cafebazaar.poolakey.Payment
import ir.cafebazaar.poolakey.config.PaymentConfiguration
import ir.cafebazaar.poolakey.config.SecurityCheck
import ir.cafebazaar.poolakey.entity.PurchaseInfo
import ir.cafebazaar.poolakey.entity.PurchaseState
import ir.cafebazaar.poolakey.exception.BazaarNotFoundException
import ir.cafebazaar.poolakey.exception.BazaarNotSupportedException
import ir.cafebazaar.poolakey.exception.DisconnectException
import ir.cafebazaar.poolakey.exception.IAPNotSupportedException
import ir.cafebazaar.poolakey.exception.PurchaseHijackedException
import ir.cafebazaar.poolakey.exception.ResultNotOkayException
import ir.cafebazaar.poolakey.request.PurchaseRequest
import org.json.JSONException
import org.json.JSONObject
import java.nio.charset.StandardCharsets
import java.security.GeneralSecurityException
import java.security.KeyFactory
import java.security.Signature
import java.security.spec.X509EncodedKeySpec

/** Capacitor plugin for Cafe Bazaar in-app billing using Cafe Bazaar's official Poolakey SDK. */
@CapacitorPlugin(name = "DoozBilling")
class DoozBillingPlugin : Plugin() {

    private enum class Action { OFFER, RESTORE, PURCHASE }

    private data class PendingRequest(
        val call: PluginCall,
        val action: Action,
        val product: String,
    )

    private val queue = ArrayDeque<PendingRequest>()
    private var payment: Payment? = null
    private var connection: Connection? = null
    private var activeRequest: PendingRequest? = null
    private var awaitingPurchaseResult = false
    private var destroyed = false

    @PluginMethod
    fun getStatus(call: PluginCall) {
        val product = requestedProduct(call) ?: return
        val prefs = preferences()
        val receipt = prefs.getString(receiptKey(RECEIPT, product), "").orEmpty()
        val signature = prefs.getString(receiptKey(SIGNATURE, product), "").orEmpty()
        call.resolve(status(product, isValid(product, receipt, signature)))
    }

    @PluginMethod
    fun getOffer(call: PluginCall) {
        enqueue(call, Action.OFFER)
    }

    @PluginMethod
    fun restore(call: PluginCall) {
        enqueue(call, Action.RESTORE)
    }

    @PluginMethod
    fun purchase(call: PluginCall) {
        enqueue(call, Action.PURCHASE)
    }

    private fun enqueue(call: PluginCall, action: Action) {
        val product = requestedProduct(call) ?: return
        val hostActivity = activity
        if (hostActivity == null) {
            call.reject("Billing host activity is unavailable", "UNAVAILABLE")
            return
        }
        hostActivity.runOnUiThread {
            if (destroyed) {
                call.reject("Billing plugin destroyed", "UNAVAILABLE")
                return@runOnUiThread
            }
            if (BuildConfig.BILLING_PUBLIC_KEY.isEmpty()) {
                call.reject("Billing public key is missing", "NOT_CONFIGURED")
                return@runOnUiThread
            }
            if (action == Action.PURCHASE &&
                (activeRequest?.action == Action.PURCHASE || queue.any { it.action == Action.PURCHASE })
            ) {
                call.reject("Purchase already in progress", "BUSY")
                return@runOnUiThread
            }
            queue.addLast(PendingRequest(call, action, product))
            processNext()
        }
    }

    private fun processNext() {
        if (destroyed || activeRequest != null || queue.isEmpty()) return
        val request = queue.removeFirst()
        activeRequest = request
        awaitingPurchaseResult = false
        ensureConnected(request)
    }

    private fun ensureConnected(request: PendingRequest) {
        val existingPayment = payment
        val existingConnection = connection
        if (existingPayment != null && existingConnection?.getState() == ConnectionState.Connected) {
            executeRequest(existingPayment, request)
            return
        }

        resetConnection(disconnectFirst = existingConnection != null)

        val hostActivity = activity
        if (hostActivity == null) {
            failRequest(request, "UNAVAILABLE", null)
            return
        }

        val config = PaymentConfiguration(
            localSecurityCheck = SecurityCheck.Enable(BuildConfig.BILLING_PUBLIC_KEY),
            shouldSupportSubscription = false,
        )
        val newPayment = Payment(hostActivity, config)
        payment = newPayment

        var connectionSettled = false
        val newConnection = newPayment.connect {
            connectionSucceed {
                if (connectionSettled) return@connectionSucceed
                connectionSettled = true
                if (!destroyed && activeRequest === request) {
                    executeRequest(newPayment, request)
                }
            }
            connectionFailed { throwable ->
                if (connectionSettled) return@connectionFailed
                connectionSettled = true
                resetConnection(disconnectFirst = false)
                if (!destroyed && activeRequest === request) {
                    failRequest(request, mapErrorCode(throwable, "CONNECTION_FAILED"), throwable)
                }
            }
            disconnected {
                payment = null
                connection = null
                if (!destroyed && activeRequest === request && !awaitingPurchaseResult) {
                    connectionSettled = true
                    failRequest(request, "CONNECTION_FAILED", DisconnectException())
                }
            }
        }
        connection = newConnection
    }

    private fun executeRequest(currentPayment: Payment, request: PendingRequest) {
        when (request.action) {
            Action.RESTORE -> runRestore(currentPayment, request)
            Action.OFFER -> runOffer(currentPayment, request)
            Action.PURCHASE -> runPurchase(currentPayment, request)
        }
    }

    private fun runRestore(currentPayment: Payment, request: PendingRequest) {
        var finished = false
        currentPayment.getPurchasedProducts {
            querySucceed { purchases ->
                if (finished || activeRequest !== request) return@querySucceed
                finished = true
                val match = findOwnedPurchase(purchases, request.product)
                if (match != null) {
                    if (savePurchaseInfo(request.product, match)) {
                        resolveRequest(request, status(request.product, true))
                    } else {
                        failRequest(request, "PURCHASE_VERIFICATION_FAILED", null)
                    }
                } else if (clearReceipt(request.product)) {
                    resolveRequest(request, status(request.product, false))
                } else {
                    failRequest(request, "STORAGE_FAILED", null)
                }
            }
            queryFailed { throwable ->
                if (finished || activeRequest !== request) return@queryFailed
                finished = true
                failRequest(request, mapErrorCode(throwable, "UNAVAILABLE"), throwable)
            }
        }
    }

    private fun runOffer(currentPayment: Payment, request: PendingRequest) {
        var finished = false
        currentPayment.getPurchasedProducts {
            querySucceed { purchases ->
                if (finished || activeRequest !== request) return@querySucceed
                val match = findOwnedPurchase(purchases, request.product)
                val isOwned = if (match != null) {
                    if (!savePurchaseInfo(request.product, match)) {
                        finished = true
                        failRequest(request, "PURCHASE_VERIFICATION_FAILED", null)
                        return@querySucceed
                    }
                    true
                } else {
                    if (!clearReceipt(request.product)) {
                        finished = true
                        failRequest(request, "STORAGE_FAILED", null)
                        return@querySucceed
                    }
                    false
                }

                var detailsSettled = false
                currentPayment.getInAppSkuDetails(listOf(request.product)) {
                    getSkuDetailsSucceed { details ->
                        if (finished || detailsSettled || activeRequest !== request) return@getSkuDetailsSucceed
                        detailsSettled = true
                        finished = true
                        val response = status(request.product, isOwned)
                        val price = details.firstOrNull { it.sku == request.product }?.price.orEmpty()
                        if (price.isNotEmpty()) {
                            response.put("price", price)
                        }
                        resolveRequest(request, response)
                    }
                    getSkuDetailsFailed {
                        if (finished || detailsSettled || activeRequest !== request) return@getSkuDetailsFailed
                        detailsSettled = true
                        finished = true
                        resolveRequest(request, status(request.product, isOwned))
                    }
                }
            }
            queryFailed { throwable ->
                if (finished || activeRequest !== request) return@queryFailed
                finished = true
                failRequest(request, mapErrorCode(throwable, "UNAVAILABLE"), throwable)
            }
        }
    }

    private fun runPurchase(currentPayment: Payment, request: PendingRequest) {
        val registry = (activity as? ActivityResultRegistryOwner)?.activityResultRegistry
        if (registry == null) {
            failRequest(request, "UNAVAILABLE", null)
            return
        }
        var finished = false
        currentPayment.purchaseProduct(
            registry = registry,
            request = PurchaseRequest(productId = request.product),
        ) {
            purchaseFlowBegan {
                if (!finished && activeRequest === request) {
                    awaitingPurchaseResult = true
                }
            }
            failedToBeginFlow { throwable ->
                if (finished || activeRequest !== request) return@failedToBeginFlow
                finished = true
                awaitingPurchaseResult = false
                if (throwable is ResultNotOkayException) {
                    restoreIfAlreadyOwned(currentPayment, request, throwable, "FAILED_TO_BEGIN")
                } else {
                    failRequest(request, mapErrorCode(throwable, "FAILED_TO_BEGIN"), throwable)
                }
            }
            purchaseSucceed { info ->
                if (finished || activeRequest !== request) return@purchaseSucceed
                finished = true
                awaitingPurchaseResult = false
                if (info.productId == request.product &&
                    info.purchaseState == PurchaseState.PURCHASED &&
                    savePurchaseInfo(request.product, info)
                ) {
                    resolveRequest(request, status(request.product, true))
                } else {
                    failRequest(request, "PURCHASE_VERIFICATION_FAILED", null)
                }
            }
            purchaseCanceled {
                if (finished || activeRequest !== request) return@purchaseCanceled
                finished = true
                awaitingPurchaseResult = false
                failRequest(request, "CANCELED", null)
            }
            purchaseFailed { throwable ->
                if (finished || activeRequest !== request) return@purchaseFailed
                finished = true
                awaitingPurchaseResult = false
                if (throwable is ResultNotOkayException || throwable is IllegalStateException) {
                    restoreIfAlreadyOwned(currentPayment, request, throwable, "PURCHASE_FAILED")
                } else {
                    failRequest(request, mapErrorCode(throwable, "PURCHASE_FAILED"), throwable)
                }
            }
        }
    }

    private fun restoreIfAlreadyOwned(
        currentPayment: Payment,
        request: PendingRequest,
        originalError: Throwable,
        fallbackCode: String,
    ) {
        if (connection?.getState() != ConnectionState.Connected) {
            failRequest(request, mapErrorCode(originalError, fallbackCode), originalError)
            return
        }
        var finished = false
        currentPayment.getPurchasedProducts {
            querySucceed { purchases ->
                if (finished || activeRequest !== request) return@querySucceed
                finished = true
                val match = findOwnedPurchase(purchases, request.product)
                if (match != null && savePurchaseInfo(request.product, match)) {
                    resolveRequest(request, status(request.product, true))
                } else {
                    failRequest(request, mapErrorCode(originalError, fallbackCode), originalError)
                }
            }
            queryFailed {
                if (finished || activeRequest !== request) return@queryFailed
                finished = true
                failRequest(request, mapErrorCode(originalError, fallbackCode), originalError)
            }
        }
    }

    private fun findOwnedPurchase(purchases: List<PurchaseInfo>, product: String): PurchaseInfo? {
        return purchases.firstOrNull { it.productId == product && it.purchaseState == PurchaseState.PURCHASED }
    }

    private fun savePurchaseInfo(product: String, info: PurchaseInfo): Boolean {
        return saveReceipt(product, info.originalJson, info.dataSignature)
    }

    private fun clearReceipt(product: String): Boolean {
        return preferences()
            .edit()
            .remove(receiptKey(RECEIPT, product))
            .remove(receiptKey(SIGNATURE, product))
            .commit()
    }

    private fun resolveRequest(request: PendingRequest, response: JSObject) {
        runOnMain {
            if (activeRequest !== request) return@runOnMain
            activeRequest = null
            awaitingPurchaseResult = false
            request.call.resolve(response)
            processNext()
        }
    }

    private fun failRequest(request: PendingRequest, code: String, error: Throwable?) {
        runOnMain {
            if (activeRequest !== request) return@runOnMain
            activeRequest = null
            awaitingPurchaseResult = false
            val detail = error?.message?.takeIf { it.isNotBlank() } ?: "Store billing operation failed"
            request.call.reject(detail, code)
            processNext()
        }
    }

    private fun runOnMain(block: () -> Unit) {
        val hostActivity = activity
        if (hostActivity != null) {
            hostActivity.runOnUiThread(block)
        } else {
            block()
        }
    }

    private fun mapErrorCode(throwable: Throwable?, fallback: String): String {
        return when (throwable) {
            is BazaarNotFoundException -> "BAZAAR_NOT_INSTALLED"
            is BazaarNotSupportedException, is IAPNotSupportedException -> "BAZAAR_UPDATE_REQUIRED"
            is DisconnectException -> "CONNECTION_FAILED"
            is PurchaseHijackedException -> "PURCHASE_VERIFICATION_FAILED"
            is ResultNotOkayException -> fallback
            else -> fallback
        }
    }

    private fun requestedProduct(call: PluginCall): String? {
        val product = call.getString("productId")
        if (product == null || product == LEGACY_PRODUCT) return LEGACY_PRODUCT
        return if (product in THEME_PRODUCTS) {
            product
        } else {
            call.reject("Unknown billing product", "UNKNOWN_PRODUCT")
            null
        }
    }

    private fun saveReceipt(product: String, data: String?, signature: String?): Boolean {
        if (!isValid(product, data, signature)) return false
        return preferences()
            .edit()
            .putString(receiptKey(RECEIPT, product), data)
            .putString(receiptKey(SIGNATURE, product), signature)
            .commit()
    }

    private fun isValid(product: String, data: String?, signature: String?): Boolean {
        if (BuildConfig.BILLING_PUBLIC_KEY.isEmpty() || data.isNullOrEmpty() || signature.isNullOrEmpty()) {
            return false
        }
        return try {
            val receipt = JSONObject(data)
            product == receipt.optString("productId") &&
                context.packageName == receipt.optString("packageName") &&
                receipt.optInt("purchaseState", -1) == 0 &&
                receipt.optString("token", receipt.optString("purchaseToken")).isNotEmpty() &&
                verifySignature(BuildConfig.BILLING_PUBLIC_KEY, data, signature)
        } catch (_: JSONException) {
            false
        } catch (_: RuntimeException) {
            false
        }
    }

    private fun preferences(): SharedPreferences {
        return context.getSharedPreferences("dooz_billing_" + BuildConfig.FLAVOR, Context.MODE_PRIVATE)
    }

    private fun status(product: String, owned: Boolean): JSObject {
        return JSObject()
            .put("store", BuildConfig.FLAVOR)
            .put("configured", BuildConfig.BILLING_PUBLIC_KEY.isNotEmpty())
            .put("owned", owned)
            .put("productId", product)
    }

    private fun resetConnection(disconnectFirst: Boolean) {
        val currentConnection = connection
        connection = null
        payment = null
        if (disconnectFirst && currentConnection != null) {
            try {
                currentConnection.disconnect()
            } catch (_: RuntimeException) {
                // Ignore disconnect errors when tearing down an inactive service connection.
            }
        }
    }

    override fun handleOnDestroy() {
        destroyed = true
        awaitingPurchaseResult = false
        val inFlight = activeRequest
        activeRequest = null
        inFlight?.call?.reject("Billing plugin destroyed", "UNAVAILABLE")
        while (queue.isNotEmpty()) {
            queue.removeFirst().call.reject("Billing plugin destroyed", "UNAVAILABLE")
        }
        resetConnection(disconnectFirst = true)
    }

    companion object {
        private val LEGACY_PRODUCT = BuildConfig.BILLING_PRODUCT_ID
        private const val RECEIPT = "receipt"
        private const val SIGNATURE = "signature"

        private val THEME_PRODUCTS = setOf(
            "dooz_theme_jade",
            "dooz_theme_cobalt",
            "dooz_theme_pomegranate",
            "dooz_theme_parchment",
            "dooz_theme_mist",
            "dooz_theme_peach",
            "dooz_theme_ruby_ember",
            "dooz_theme_smoke_gold",
            "dooz_theme_pure_gold",
        )

        private fun receiptKey(key: String, product: String): String {
            return if (LEGACY_PRODUCT == product) key else "$key:$product"
        }

        private fun verifySignature(base64PublicKey: String, signedData: String, signature: String): Boolean {
            return try {
                val keyBytes = Base64.decode(base64PublicKey, Base64.DEFAULT)
                val key = KeyFactory.getInstance("RSA").generatePublic(X509EncodedKeySpec(keyBytes))
                val sig = Signature.getInstance("SHA1withRSA")
                sig.initVerify(key)
                sig.update(signedData.toByteArray(StandardCharsets.UTF_8))
                sig.verify(Base64.decode(signature, Base64.DEFAULT))
            } catch (_: GeneralSecurityException) {
                false
            } catch (_: IllegalArgumentException) {
                false
            }
        }
    }
}
