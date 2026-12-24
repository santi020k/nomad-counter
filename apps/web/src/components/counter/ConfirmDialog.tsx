import {
  AlertDialog,
  Button,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@santi020k/lumen-react'

interface Props {
  body: string
  cancelLabel: string
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => void
  open: boolean
  title: string
}

export function ConfirmDialog({ body, cancelLabel, confirmLabel, onCancel, onConfirm, open, title }: Props) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={isOpen => {
        if (!isOpen) onCancel()
      }}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-body"
    >
      <DialogHeader>
        <DialogTitle id="confirm-title">{title}</DialogTitle>
      </DialogHeader>
      <DialogBody>
        <p id="confirm-body">{body}</p>
      </DialogBody>
      <DialogFooter>
        <DialogClose variant="outline">{cancelLabel}</DialogClose>
        <Button variant="destructive" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </DialogFooter>
    </AlertDialog>
  )
}
