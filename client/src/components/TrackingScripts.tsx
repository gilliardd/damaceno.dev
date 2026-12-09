import { useEffect } from "react";
import { useLocation } from "wouter";
import { useSettings } from "@/lib/initial-data";

const PIXEL_ID = /^\d{5,20}$/;
const GTM_ID = /^GTM-[A-Z0-9]{4,12}$/;
const GA_ID = /^G-[A-Z0-9]{4,20}$/;

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: Fbq;
  loaded: boolean;
  version: string;
};

type TrackingWindow = Window & {
  fbq?: Fbq;
  _fbq?: Fbq;
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

function injectExternalScript(id: string, src: string) {
  if (document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

/** Stub do Pixel da Meta no bundle (sem <script> inline, que a CSP bloquearia). */
function installFbq(w: TrackingWindow) {
  if (w.fbq) return;
  const n = function (...args: unknown[]) {
    if (n.callMethod) n.callMethod(...args);
    else n.queue.push(args);
  } as Fbq;
  n.queue = [];
  n.push = n;
  n.loaded = true;
  n.version = "2.0";
  if (!w._fbq) w._fbq = n;
  w.fbq = n;
}

/** Stub do gtag no bundle. Empurra `arguments`, como o snippet oficial. */
function installGtag(w: TrackingWindow) {
  w.dataLayer = w.dataLayer || [];
  if (w.gtag) return;
  w.gtag = function gtag() {
    w.dataLayer!.push(arguments);
  };
}

/**
 * Rastreadores cadastrados no painel (/admin → Rastreadores): Pixel da Meta, Google Tag Manager e
 * Google Analytics 4. Só carregam no site público, nunca em /login e /admin.
 */
export function TrackingScripts() {
  const settings = useSettings();
  const [location] = useLocation();
  const isPainel = location.startsWith("/admin") || location.startsWith("/login");

  useEffect(() => {
    if (isPainel) return;
    // Só depois do load da página: os scripts de rastreamento não disputam banda e CPU
    // com o conteúdo que o visitante está esperando ver
    if (document.readyState !== "complete") {
      window.addEventListener("load", inject, { once: true });
      return () => window.removeEventListener("load", inject);
    }
    inject();
  }, [isPainel]);

  function inject() {
    const w = window as TrackingWindow;

    const pixelId = settings.pixel_id;
    if (pixelId && PIXEL_ID.test(pixelId) && !document.getElementById("fb-pixel")) {
      installFbq(w);
      injectExternalScript("fb-pixel", "https://connect.facebook.net/en_US/fbevents.js");
      w.fbq?.("init", pixelId);
      w.fbq?.("track", "PageView");
    }

    const gtmId = settings.gtm_id;
    if (gtmId && GTM_ID.test(gtmId) && !document.getElementById("gtm-script")) {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
      injectExternalScript("gtm-script", `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`);
    }

    const gaId = settings.ga_id;
    if (gaId && GA_ID.test(gaId) && !document.getElementById("ga-script")) {
      installGtag(w);
      injectExternalScript("ga-script", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`);
      w.gtag?.("js", new Date());
      w.gtag?.("config", gaId);
    }
  }

  return null;
}
