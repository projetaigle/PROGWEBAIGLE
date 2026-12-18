import Icon, { type IconName } from '../../../components/common/Icon'
import type { ConvocationResponse } from '../../../types/convocation'

type Choice = Exclude<ConvocationResponse, 'Sans réponse'>

const CHOICES: { value: Choice; icon: IconName; color: string }[] = [
  { value: 'Présente', icon: 'check', color: 'green' },
  { value: 'Absente', icon: 'close', color: 'coral' },
  { value: 'À confirmer', icon: 'clock', color: 'orange' },
]

// Les trois réponses possibles à une convocation
interface ResponseChoicesProps {
  value: ConvocationResponse | ''
  onChange: (value: Choice) => void
  disabled?: boolean
  dark?: boolean // version pour fond bleu marine
}

export default function ResponseChoices({
  value,
  onChange,
  disabled = false,
  dark = false,
}: ResponseChoicesProps) {
  return (
    <div
      className={`answer-grid ${dark ? 'answer-grid--dark' : ''}`}
      role="group"
      aria-label="Ma réponse"
    >
      {CHOICES.map((c) => (
        <button
          key={c.value}
          type="button"
          className={`answer answer--${c.color} ${value === c.value ? 'is-selected' : ''}`}
          aria-pressed={value === c.value}
          disabled={disabled}
          onClick={() => onChange(c.value)}
        >
          <Icon name={c.icon} size={22} />
          {c.value}
        </button>
      ))}
    </div>
  )
}
