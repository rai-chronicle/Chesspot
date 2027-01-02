package com.chesspot.app;

import android.content.res.AssetManager;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;

/**
 * Capacitor plugin that hosts Chesspot's embedded offline Hotspot/LAN relay server
 * directly inside the Android app (serving both WebSocket gameplay and static web files).
 */
@CapacitorPlugin(name = "ChesspotHotspot")
public class ChesspotHotspotPlugin extends Plugin {
    private static ChesspotHotspotServer activeServer;

    private ChesspotHotspotServer.AssetProvider createAssetProvider() {
        final AssetManager assets = getContext().getAssets();
        return new ChesspotHotspotServer.AssetProvider() {
            @Override
            public byte[] readAsset(String relPath) throws IOException {
                InputStream is = assets.open("public/" + relPath);
                try {
                    ByteArrayOutputStream out = new ByteArrayOutputStream();
                    byte[] buf = new byte[8192];
                    int r;
                    while ((r = is.read(buf)) >= 0) {
                        out.write(buf, 0, r);
                    }
                    return out.toByteArray();
                } finally {
                    is.close();
                }
            }
        };
    }

    private JSObject buildStatusObject() {
        boolean running = activeServer != null && activeServer.isRunning();
        int port = running ? activeServer.getPort() : ChesspotHotspotServer.DEFAULT_PORT;
        List<String> ips = ChesspotHotspotServer.detectLocalIps();
        String primaryIp = ips.isEmpty() ? "192.168.43.1" : ips.get(0);

        JSArray ipsArray = new JSArray();
        for (String ip : ips) {
            ipsArray.put(ip);
        }

        JSObject ret = new JSObject();
        ret.put("running", running);
        ret.put("port", port);
        ret.put("primaryIp", primaryIp);
        ret.put("ips", ipsArray);
        ret.put("wsUrl", "ws://" + primaryIp + ":" + port);
        ret.put("httpUrl", "http://" + primaryIp + ":" + port);
        ret.put("clients", running ? activeServer.getConnectedClientCount() : 0);
        return ret;
    }

    @PluginMethod
    public void startServer(PluginCall call) {
        int requestedPort = call.getInt("port", ChesspotHotspotServer.DEFAULT_PORT);
        try {
            synchronized (ChesspotHotspotPlugin.class) {
                if (activeServer != null && activeServer.isRunning()) {
                    if (activeServer.getPort() == requestedPort) {
                        call.resolve(buildStatusObject());
                        return;
                    }
                    activeServer.stop();
                    activeServer = null;
                }
                ChesspotHotspotServer server =
                        new ChesspotHotspotServer(requestedPort, createAssetProvider());
                server.start();
                activeServer = server;
            }
            call.resolve(buildStatusObject());
        } catch (IOException e) {
            call.reject("Could not start hotspot server on port " + requestedPort + ": " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void stopServer(PluginCall call) {
        synchronized (ChesspotHotspotPlugin.class) {
            if (activeServer != null) {
                activeServer.stop();
                activeServer = null;
            }
        }
        call.resolve(buildStatusObject());
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        call.resolve(buildStatusObject());
    }

    @Override
    protected void handleOnDestroy() {
        synchronized (ChesspotHotspotPlugin.class) {
            if (activeServer != null) {
                activeServer.stop();
                activeServer = null;
            }
        }
        super.handleOnDestroy();
    }
}
