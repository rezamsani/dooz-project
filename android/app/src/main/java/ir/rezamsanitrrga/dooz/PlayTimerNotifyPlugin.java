package ir.rezamsanitrrga.dooz;

import android.Manifest;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.SystemClock;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "PlayTimerNotify",
    permissions = {
        @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications")
    }
)
public class PlayTimerNotifyPlugin extends Plugin {
    private static final int REQUEST_CODE = 7702;

    @PluginMethod
    public void requestPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            JSObject res = new JSObject();
            res.put("granted", true);
            call.resolve(res);
            return;
        }
        if (getPermissionState("notifications") == PermissionState.GRANTED) {
            JSObject res = new JSObject();
            res.put("granted", true);
            call.resolve(res);
            return;
        }
        requestPermissionForAlias("notifications", call, "notificationsPermsCallback");
    }

    @PermissionCallback
    private void notificationsPermsCallback(PluginCall call) {
        JSObject res = new JSObject();
        boolean granted = getContext().checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
            == PackageManager.PERMISSION_GRANTED;
        res.put("granted", granted);
        call.resolve(res);
    }

    @PluginMethod
    public void schedule(PluginCall call) {
        long delayMs = call.getLong("delayMs", 0L);
        if (delayMs <= 0L) {
            call.resolve();
            return;
        }
        String title = call.getString("title", "");
        String body = call.getString("body", "");

        Context context = getContext();
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) {
            call.resolve();
            return;
        }

        PendingIntent pending = buildPendingIntent(context, title, body);
        long triggerAt = SystemClock.elapsedRealtime() + delayMs;
        alarms.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerAt, pending);
        call.resolve();
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        Context context = getContext();
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms != null) {
            alarms.cancel(buildPendingIntent(context, "", ""));
        }
        call.resolve();
    }

    private PendingIntent buildPendingIntent(Context context, String title, String body) {
        Intent intent = new Intent(context, PlayTimerNotifyReceiver.class);
        intent.putExtra(PlayTimerNotifyReceiver.EXTRA_TITLE, title);
        intent.putExtra(PlayTimerNotifyReceiver.EXTRA_BODY, body);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(context, REQUEST_CODE, intent, flags);
    }
}
