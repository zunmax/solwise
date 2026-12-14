"use client";

import { useCallback, useRef } from "react";
import { ClothDrop } from "@/vendor/fabric-kit/cloth-drop";

/** What Base UI's Menu, Combobox and Popover share for holding a popup open through a custom close. */
type CloseActions = { unmount: () => void; close: () => void };
type OpenChangeDetails = { preventUnmountOnClose: () => void };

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

  /** The popup mounts only while open, so the cloth is made, and dropped, as it mounts. Child refs are set by then. */
  const root = useCallback((element: HTMLDivElement | null) => {
    if (!element) return;
    const cloth = new ClothDrop({
      root: element,
      body: body.current,
      inner: inner.current,
      stage: stage.current,
      canvas: canvas.current,
      tuck: 0,
      onHidden: () => actionsRef.current?.unmount(),
    });
    drop.current = cloth;
    cloth.show();
    return () => {
      cloth.destroy();
      if (drop.current === cloth) drop.current = null;
    };
  }, []);

  /** Without WebGL, or with reduced motion, ClothDrop closes at once and never reports back, so Base UI closes it as usual. */
  const onOpenChange = useCallback((open: boolean, details: OpenChangeDetails) => {
    const cloth = drop.current;
    if (!cloth) return;
    if (open) {
      cloth.show();
      return;
    }
    if (!cloth.gl || cloth.reduce.matches) return;
    details.preventUnmountOnClose();
    cloth.hide();
  }, []);

  /** Ends a drop that is waiting or in flight, showing the live popup: for content that changes as it falls, such as typed search. */
  const land = useCallback(() => drop.current?.snap(true), []);

  return { root, stage, canvas, body, inner, actionsRef, onOpenChange, land };
}
