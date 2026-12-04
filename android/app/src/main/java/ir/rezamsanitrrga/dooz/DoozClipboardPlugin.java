package ir.rezamsanitrrga.dooz;

import android.content.ClipData;
import android.content.ClipboardManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "DoozClipboard")
public class DoozClipboardPlugin extends Plugin {
    @PluginMethod
    public void readText(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                ClipboardManager clipboard = getContext().getSystemService(ClipboardManager.class);
                if (clipboard == null) {
                    call.unavailable("Clipboard unavailable");
                    return;
                }
                ClipData clip = clipboard.getPrimaryClip();
                CharSequence text = clip != null && clip.getItemCount() > 0 ? clip.getItemAt(0).getText() : null;
                call.resolve(new JSObject().put("text", text == null ? "" : text.toString()));
            } catch (RuntimeException error) {
                call.reject("Could not read the clipboard");
            }
        });
    }

    @PluginMethod
    public void writeText(PluginCall call) {
        String text = call.getString("text");
        if (text == null) {
            call.reject("Text is required");
            return;
        }
        getActivity().runOnUiThread(() -> {
            try {
                ClipboardManager clipboard = getContext().getSystemService(ClipboardManager.class);
                if (clipboard == null) {
                    call.unavailable("Clipboard unavailable");
                    return;
                }
                clipboard.setPrimaryClip(ClipData.newPlainText("Dooz", text));
                call.resolve();
            } catch (RuntimeException error) {
                call.reject("Could not write to the clipboard");
            }
        });
    }
}
