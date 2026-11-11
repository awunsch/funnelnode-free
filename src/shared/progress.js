export const PROGRESS_MODES = ['count', 'bar', 'count_from_2', 'off']

export function progressMode(value) {
  return PROGRESS_MODES.includes(value) ? value : 'count'
}

export function progressDisplay(mode, state) {
  const resolved = progressMode(mode)
  const { isQuestionStep = false, isFirstSlide = false, stepTotal = 0 } = state ?? {}

  const structurallyVisible = isQuestionStep && stepTotal > 1

  const showLabel = resolved !== 'bar'

  const forceBar = resolved === 'bar'

  if (!structurallyVisible || resolved === 'off') {
    return { visible: false, showLabel, forceBar }
  }

  if (resolved === 'count_from_2' && isFirstSlide) {
    return { visible: false, showLabel, forceBar }
  }

  return { visible: true, showLabel, forceBar }
}
