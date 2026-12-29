import { useLayoutEffect, useRef } from "react";

// Measure actual rows so wrapped labels and responsive card padding still fit.
export default function useRowLimit(items, selector, limit) {
    const ref = useRef(null);
    useLayoutEffect(() => {
        const container = ref.current;
        if (!container) return;
        container.style.maxHeight = "";
        container.scrollTop = 0;
        const rows = container.querySelectorAll(selector);
        if (rows.length <= limit) return;

        const measure = () => {
            const bottom = rows[limit - 1].getBoundingClientRect().bottom;
            const height = bottom - container.getBoundingClientRect().top + container.scrollTop;
            container.style.maxHeight = Math.ceil(height + container.offsetHeight - container.clientHeight) + "px";
        };
        measure();
        const observer = new ResizeObserver(measure);
        for (let i = 0; i < limit; i++) observer.observe(rows[i]);
        return () => observer.disconnect();
    }, [items, selector, limit]);
    return ref;
}
