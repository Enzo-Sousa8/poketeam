import { useEffect } from "react";
import type { WebDrawerGesturesProps } from "./WebDrawerGestures";

// The web drawer in React Navigation intentionally omits swipe support.
// Listen only inside the app frame, keeping vertical scroll and slot drags free.
export function WebDrawerGestures({ navigation, open }: WebDrawerGesturesProps) {
  useEffect(() => {
    const frame = document.getElementById("poketeam-app");
    if (!frame) return;
    let start: { x: number; y: number; dx: number; horizontal: boolean } | null = null;
    function begin(x: number, y: number) {
      const box = frame!.getBoundingClientRect();
      const localX = x - box.left;
      const activeWidth = open ? Math.min(box.width * 0.84, 340) : 32;
      start = localX >= 0 && localX <= activeWidth && y >= box.top && y <= box.bottom
        ? { x, y, dx: 0, horizontal: false } : null;
    }
    function move(x: number, y: number, event: Event) {
      if (!start) return;
      const dx = x - start.x, dy = y - start.y;
      if (!start.horizontal && Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) { start = null; return; }
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.4 && (open ? dx < 0 : dx > 0)) {
        start.horizontal = true;
        start.dx = dx;
        if (event.cancelable) event.preventDefault();
      }
    }
    function finish() {
      if (start?.horizontal && Math.abs(start.dx) >= 48) {
        if (open) navigation.closeDrawer(); else navigation.openDrawer();
      }
      start = null;
    }
    const cancel = () => { start = null; };
    const touchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) { cancel(); return; }
      begin(event.touches[0].clientX, event.touches[0].clientY);
    };
    const touchMove = (event: TouchEvent) => {
      if (event.touches.length !== 1) { cancel(); return; }
      move(event.touches[0].clientX, event.touches[0].clientY, event);
    };
    const pointerStart = (event: PointerEvent) => { if (event.pointerType === "mouse" && event.button === 0) begin(event.clientX, event.clientY); };
    const pointerMove = (event: PointerEvent) => { if (event.pointerType === "mouse") move(event.clientX, event.clientY, event); };
    const pointerEnd = (event: PointerEvent) => { if (event.pointerType === "mouse") finish(); };
    const key = (event: KeyboardEvent) => { if (open && event.key === "Escape") navigation.closeDrawer(); };
    frame.addEventListener("touchstart", touchStart, { passive: true });
    frame.addEventListener("touchmove", touchMove, { passive: false });
    frame.addEventListener("touchend", finish);
    frame.addEventListener("touchcancel", cancel);
    frame.addEventListener("pointerdown", pointerStart);
    window.addEventListener("pointermove", pointerMove);
    window.addEventListener("pointerup", pointerEnd);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", key);
    window.addEventListener("blur", cancel);
    return () => {
      frame.removeEventListener("touchstart", touchStart);
      frame.removeEventListener("touchmove", touchMove);
      frame.removeEventListener("touchend", finish);
      frame.removeEventListener("touchcancel", cancel);
      frame.removeEventListener("pointerdown", pointerStart);
      window.removeEventListener("pointermove", pointerMove);
      window.removeEventListener("pointerup", pointerEnd);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", key);
      window.removeEventListener("blur", cancel);
    };
  }, [navigation, open]);
  return null;
}
