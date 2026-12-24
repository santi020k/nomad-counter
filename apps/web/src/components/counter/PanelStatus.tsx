import type { PanelStatus as Status } from './useCounter'

interface Props {
  id?: string
  status: Status
}

/** Always on the page, so screen readers announce the text when it changes. */
export function PanelStatus({ id, status }: Props) {
  return (
    <p id={id} className="counter-status" data-tone={status.tone} role="status">
      {status.text}
    </p>
  )
}
