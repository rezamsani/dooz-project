package ir.rezamsanitrrga.dooz;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(LanTransportPlugin.class);
        registerPlugin(DoozBillingPlugin.class);
        registerPlugin(DoozAdsPlugin.class);
        registerPlugin(DoozClipboardPlugin.class);
        registerPlugin(PlayTimerNotifyPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
