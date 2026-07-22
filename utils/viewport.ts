const APP_LAYOUT_BREAKPOINT_PX = 1024;

export const isCompactViewport = () => window.innerWidth < APP_LAYOUT_BREAKPOINT_PX;

export const isWideViewport = () => !isCompactViewport();
