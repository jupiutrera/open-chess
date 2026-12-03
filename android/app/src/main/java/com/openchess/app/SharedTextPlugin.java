package com.openchess.app;

import android.content.Intent;
import android.net.Uri;
import androidx.core.content.IntentCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

/**
 * Text or a file that another app shares with this one ("Share" a game, pick Open Chess). The
 * intent is kept until the web side asks for it: on a cold start it arrives before the page exists.
 */
@CapacitorPlugin(name = "SharedText")
public class SharedTextPlugin extends Plugin {

    /** Far more than a game or a tournament file; a bigger one would stall the import screen. */
    private static final int MAX_BYTES = 2 * 1024 * 1024;

    private Intent pending;

    @Override
    protected void handleOnNewIntent(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        // reopened from the recent apps: Android hands over the old share again
        if ((intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        synchronized (this) {
            pending = intent;
        }
        // a recreated activity must not read the same share a second time
        getActivity().setIntent(new Intent(getContext(), getActivity().getClass()));
        notifyListeners("shared", new JSObject());
    }

    /** The pending share as { text } or { error: "tooLarge" | "unreadable" }; empty when there is none. */
    @PluginMethod
    public void take(PluginCall call) {
        Intent intent;
        synchronized (this) {
            intent = pending;
            pending = null;
        }
        JSObject result = new JSObject();
        if (intent != null) {
            // plugin calls run off the main thread, so reading the file here does not freeze the app
            try {
                result.put("text", read(intent));
            } catch (TooLarge e) {
                result.put("error", "tooLarge");
            } catch (Exception e) {
                result.put("error", "unreadable");
            }
        }
        call.resolve(result);
    }

    private String read(Intent intent) throws IOException, TooLarge {
        Uri uri = IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri.class);
        if (uri == null) {
            CharSequence text = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
            if (text == null) throw new IOException("nothing shared");
            if (text.length() > MAX_BYTES) throw new TooLarge();
            return text.toString();
        }
        // only what the sharing app grants through its provider, never a path on disk
        if (!"content".equals(uri.getScheme())) throw new IOException("not a content uri");
        try (InputStream in = getContext().getContentResolver().openInputStream(uri); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            if (in == null) throw new IOException("no stream");
            byte[] buffer = new byte[8192];
            int count;
            while ((count = in.read(buffer)) != -1) {
                if (out.size() + count > MAX_BYTES) throw new TooLarge();
                out.write(buffer, 0, count);
            }
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    private static class TooLarge extends Exception {}
}
