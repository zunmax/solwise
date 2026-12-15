/** Rendered heights of the blocks that stream in, in px. Each must equal the height its component's CSS gives it,
so the loader holds exactly the space the content takes and nothing moves when the data arrives. */

/** StatCard.module.css `.card`. */
export const STAT_CARD_HEIGHT = 196;

/** DataTable.module.css: a 44px header row, then rows of 64px, or 60px in the issuer powers matrix. */
export function tableHeight(rows: number, rowHeight = 64): number {
  return 44 + rowHeight * rows;
}

/** BarChart.module.css: the 260px plot (200px on phones) under its 72px tooltip margin, with the labels below. */
export const BAR_CHART_HEIGHT = 358;
export const BAR_CHART_PHONE_HEIGHT = 298;

/** LineChart.module.css: the 300px plot (220px on phones) under its 72px tooltip margin, with the date labels below. */
export const LINE_CHART_HEIGHT = 400;
export const LINE_CHART_PHONE_HEIGHT = 320;

/** RankedBars.module.css `.ranked`. */
export const RANKED_BARS_HEIGHT = 360;

/** CoinList.module.css: eight and a half 60px rows. */
export const COIN_LIST_HEIGHT = 510;

/** MarketLists.module.css: five and a half 88px news rows. */
export const NEWS_LIST_HEIGHT = 484;

/** ActivityList.module.css: five and a half 64px rows. */
export const ACTIVITY_LIST_HEIGHT = 352;

/** MarketLists.module.css: a 14px heading line and an 8px gap over an activity list. */
export const TRADE_LIST_HEIGHT = 14 + 8 + ACTIVITY_LIST_HEIGHT;

/** SwapFlow.module.css: two 100px windows inside the list's 1px border. */
export const SWAP_FLOW_HEIGHT = 202;

/** MarketLists.module.css: eight sector rows, each a one-line name over its market cap. */
export const SECTOR_LIST_HEIGHT = 490;
