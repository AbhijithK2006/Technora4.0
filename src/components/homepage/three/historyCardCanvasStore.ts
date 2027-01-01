const historyCardCanvases: HTMLCanvasElement[] = [];

export const HISTORY_CARDS_READY_EVENT = 'technora-history-cards-ready';

export function getHistoryCardCanvases() {
  return [...historyCardCanvases];
}

export function registerHistoryCardCanvas(index: number, canvas: HTMLCanvasElement) {
  historyCardCanvases[index] = canvas;
  window.dispatchEvent(new Event(HISTORY_CARDS_READY_EVENT));
}

export function notifyHistoryCardCanvasUpdated() {
  window.dispatchEvent(new Event(HISTORY_CARDS_READY_EVENT));
}
