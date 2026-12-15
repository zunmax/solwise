"use client";

import { useCallback, useEffect, useRef } from "react";
import type { ClothDrop } from "@/vendor/fabric-kit/cloth-drop";

/** What Base UI's Menu, Combobox and Popover share for holding a popup open through a custom close. */
type CloseActions = { unmount: () => void; close: () => void };
type OpenChangeDetails = { preventUnmountOnClose: () => void };

/** How long to wait for Base UI to place a popup before dropping it anyway, in frames. */
const PLACE_WAIT_FRAMES = 10;

/** The WebGL cloth is about 100 KB, so it loads after the page is interactive, once for every pop-up on the page. */
let clothModule: Promise<{ ClothDrop: typeof ClothDrop }> | null = null;
const loadClothDrop = () => (clothModule ??= import("@/vendor/fabric-kit/cloth-drop"));

/**
 * Opens a sentence pop-up as a dropped cloth and closes it with a collapse (Fabric Kit's ClothDrop). Wire `root` to
 * the box inside the Positioner, `stage` and `canvas` to the cloth layer beside the Popup, `body` to the Popup and
 * `inner` to the Popup's content; pass `actionsRef` and `onOpenChange` to the Root. */
export function useClothDrop() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<CloseActions | null>(null);
  const drop = useRef<ClothDrop | null>(null);
  const waiting = useRef(0);

  useEffect(() => {
    loadClothDrop();
  }, []);

  const stopWaiting = useCallback(() => {
    cancelAnimationFrame(waiting.current);
    waiting.current = 0;
  }, []);

  /**
   * The popup mounts only while open, so the cloth is made as it mounts, with its child refs set by then. It drops once
   * Base UI has placed the popup, a frame or so later, when the Positioner sets `--anchor-width`: the cloth's picture
   * takes the popup's size, and before that the popup is still at its unplaced width, narrower than it opens at. */
  const root = useCallback(
    (element: HTMLDivElement | null) => {
      if (!element) return;
      let cloth: ClothDrop | null = null;
      let unmounted = false;
      loadClothDrop().then(
        (loaded) => {
          if (unmounted) return;
          const made = new loaded.ClothDrop({
            root: element,
            body: body.current,
            inner: inner.current,
            stage: stage.current,
            canvas: canvas.current,
            tuck: 0,
            onHidden: () => actionsRef.current?.unmount(),
          });
          cloth = made;
          drop.current = made;
          let frames = 0;
          const showOncePlaced = () => {
            const placed = element.parentElement?.style.getPropertyValue("--anchor-width");
            if (!placed && frames++ < PLACE_WAIT_FRAMES) {
              waiting.current = requestAnimationFrame(showOncePlaced);
              return;
            }
            waiting.current = 0;
            made.show();
          };
          showOncePlaced();
        },
        /** The popup stays see-through until `data-visible` is set, so a failed load opens it plainly. */
        () => {
          if (!unmounted) element.setAttribute("data-visible", "");
        },
      );
      return () => {
        unmounted = true;
        stopWaiting();
        if (!cloth) return;
        cloth.destroy();
        if (drop.current === cloth) drop.current = null;
      };
    },
    [stopWaiting],
  );

  /** Without WebGL, or with reduced motion, ClothDrop closes at once and never reports back, so Base UI closes it as usual. */
  const onOpenChange = useCallback(
    (open: boolean, details: OpenChangeDetails) => {
      const cloth = drop.current;
      if (!cloth || waiting.current) return;
      if (open) {
        cloth.show();
        return;
      }
      if (!cloth.gl || cloth.reduce.matches) return;
      details.preventUnmountOnClose();
      cloth.hide();
    },
    [],
  );

  /** Ends a drop that is waiting or in flight, showing the live popup: for content that changes as it falls, such as typed search. */
  const land = useCallback(() => {
    stopWaiting();
    drop.current?.snap(true);
  }, [stopWaiting]);

  return { root, stage, canvas, body, inner, actionsRef, onOpenChange, land };
}
