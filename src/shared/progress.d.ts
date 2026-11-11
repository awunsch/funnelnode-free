export type ProgressMode = 'count' | 'bar' | 'count_from_2' | 'off'

export const PROGRESS_MODES: ProgressMode[]

export function progressMode(value: unknown): ProgressMode

export function progressDisplay(
  mode: unknown,
  state: { isQuestionStep?: boolean; isFirstSlide?: boolean; stepTotal?: number }
): { visible: boolean; showLabel: boolean; forceBar: boolean }
