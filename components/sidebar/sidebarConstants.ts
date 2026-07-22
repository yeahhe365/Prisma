export const SIDEBAR_ICON_BUTTON_CLASS =
  'flex items-center justify-center p-2.5 rounded-xl text-[var(--theme-icon-history)] hover:bg-[var(--theme-bg-tertiary)] hover:text-[var(--theme-text-primary)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-border-focus)]';

export const SIDEBAR_ACTION_ROW_CLASS =
  'group flex h-8 w-full items-center gap-3 rounded-full bg-transparent px-3 text-left text-sm transition-colors hover:bg-[var(--theme-bg-tertiary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--theme-border-focus)]';

const SIDEBAR_MENU_ITEM_CLASS =
  'flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors focus:outline-none';
export const SIDEBAR_MENU_ITEM_NORMAL_CLASS = `${SIDEBAR_MENU_ITEM_CLASS} text-[var(--theme-text-secondary)] hover:bg-[var(--theme-bg-tertiary)] hover:text-[var(--theme-text-primary)] focus:bg-[var(--theme-bg-tertiary)]`;
export const SIDEBAR_MENU_ITEM_DANGER_CLASS = `${SIDEBAR_MENU_ITEM_CLASS} text-[var(--theme-text-danger)] hover:bg-[var(--theme-bg-danger)]/10 focus:bg-[var(--theme-bg-danger)]/10`;

export const SIDEBAR_SESSION_DRAG_KEY = 'sessionId';
export const SIDEBAR_UNGROUPED_DROP_ID = 'all-conversations';

export const RECENT_CHATS_CLOSE_DELAY_MS = 120;
export const RECENT_CHATS_PANEL_WIDTH = 320;
export const RECENT_CHATS_PANEL_GAP = 0;
export const RECENT_CHATS_PANEL_MARGIN = 16;
export const SIDEBAR_EXPANDED_WIDTH_CLASS = 'md:w-[16.2rem]';
export const SIDEBAR_EXPANDED_MIN_WIDTH_CLASS = 'md:min-w-[16.2rem]';
export const SIDEBAR_RAIL_WIDTH_CLASS = 'md:w-[52.2px]';
export const SIDEBAR_RAIL_MIN_WIDTH_CLASS = 'min-w-[52.2px]';
export const SIDEBAR_RAIL_ICON_GAP_CLASS = 'gap-[0.56rem]';
