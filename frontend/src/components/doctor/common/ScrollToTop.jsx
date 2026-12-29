import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * ScrollToTop
 * ---------------------------------------------------------------------------
 * Renders nothing. Whenever the route (pathname) changes, every page opens
 * from the top instead of keeping the previous page's scroll position.
 *
 * Doctor portal only. It resets two scroll areas:
 *  1. The browser window.
 *  2. The layout's scroll container. DoctorLayout fixes the page to the
 *     screen height and scrolls inside <main data-scroll-container>, so
 *     window.scrollTo alone would do nothing there.
 *
 * Mounted ONCE inside DoctorLayout (layout/doctor/DoctorLayout.jsx), so
 * the admin, patient, support and auth portals are not affected.
 */
const SCROLL_TARGETS = "[data-scroll-container]";

const ScrollToTop = () => {
    const { pathname, hash } = useLocation();

    useLayoutEffect(() => {
        // Links like /page#section should jump to the section, not the top
        if (hash) return;

        // "instant" ignores any CSS scroll-behavior: smooth, so the new page
        // never visibly scrolls up from the old position
        const top = { top: 0, left: 0, behavior: "instant" };

        window.scrollTo(top);
        document.querySelectorAll(SCROLL_TARGETS).forEach((element) => {
            element.scrollTo(top);
        });
    }, [pathname, hash]);

    return null;
};

export default ScrollToTop;
