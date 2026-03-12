import { useBodyStore, type BodyType, type BodyShape, type BodyMeasurements, toMetric, lbsToKg, formatHeight } from '../store/bodyStore'

const SKIN_TONES = ['#f5d0a9', '#e8b88a', '#c68642', '#a0522d', '#6b3a2a', '#3b2219']

const BODY_TYPES: { value: BodyType; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'nonbinary', label: 'Non-binary' },
]

const BODY_SHAPES: { value: BodyShape; label: string; icon: string }[] = [
  { value: 'slim', label: 'Slim', icon: '▏' },
  { value: 'athletic', label: 'Athletic', icon: '▽' },
  { value: 'average', label: 'Average', icon: '▬' },
  { value: 'curvy', label: 'Curvy', icon: '⧫' },
  { value: 'plus-size', label: 'Plus Size', icon: '⬬' },
]

interface MeasurementFieldConfig {
  key: keyof BodyMeasurements
  label: string
  min: number
  max: number
  step: number
  guide: string
}

const MEASUREMENT_FIELDS: MeasurementFieldConfig[] = [
  { key: 'neck', label: 'Neck', min: 10, max: 25, step: 0.5, guide: 'Around the base of your neck' },
  { key: 'shoulderWidth', label: 'Shoulders', min: 12, max: 26, step: 0.5, guide: 'Edge to edge across the back' },
  { key: 'chest', label: 'Chest/Bust', min: 28, max: 60, step: 0.5, guide: 'Around the fullest part' },
  { key: 'waist', label: 'Waist', min: 22, max: 55, step: 0.5, guide: 'Around the narrowest part' },
  { key: 'hip', label: 'Hips', min: 28, max: 60, step: 0.5, guide: 'Around the widest part' },
  { key: 'inseam', label: 'Inseam', min: 24, max: 40, step: 0.5, guide: 'Inner leg, crotch to ankle' },
  { key: 'armLength', label: 'Arm Length', min: 18, max: 36, step: 0.5, guide: 'Shoulder to wrist' },
  { key: 'thigh', label: 'Thigh', min: 16, max: 36, step: 0.5, guide: 'Around the fullest part' },
]

function MeasurementSlider({ config }: { config: MeasurementFieldConfig }) {
  const { profile, setMeasurement } = useBodyStore()
  const value = profile.measurements[config.key]
  const isMetric = profile.unitSystem === 'metric'

  const displayValue = config.key === 'weight'
    ? (isMetric ? lbsToKg(value) : value)
    : (isMetric ? toMetric(value) : value)

  const unit = config.key === 'weight' ? (isMetric ? 'kg' : 'lbs') : (isMetric ? 'cm' : 'in')

  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <label className="text-sm font-medium text-gray-700">{config.label}</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={displayValue}
            onChange={(e) => {
              const v = parseFloat(e.target.value) || 0
              const imperial = isMetric ? v / 2.54 : v
              setMeasurement(config.key, Math.round(imperial * 10) / 10)
            }}
            className="w-20 px-2 py-1 text-sm border border-gray-300 rounded text-right focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent"
            step={config.step}
          />
          <span className="text-xs text-gray-500 w-6">{unit}</span>
        </div>
      </div>
      <input
        type="range"
        min={config.min}
        max={config.max}
        step={config.step}
        value={value}
        onChange={(e) => setMeasurement(config.key, parseFloat(e.target.value))}
        className="w-full"
      />
      <p className="text-xs text-gray-400 mt-0.5">{config.guide}</p>
    </div>
  )
}

function StepBasicInfo() {
  const { profile, setProfile, setBodyType, setBodyShape, applyQuickSetup, setMeasurement } = useBodyStore()
  const isMetric = profile.unitSystem === 'metric'

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Name (optional)</label>
        <input
          type="text"
          value={profile.name}
          onChange={(e) => setProfile({ name: e.target.value })}
          placeholder="Your name"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Body Type</label>
        <div className="flex gap-2">
          {BODY_TYPES.map((t) => (
            <button
              key={t.value}
              onClick={() => setBodyType(t.value)}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                profile.bodyType === t.value
                  ? 'bg-[var(--color-accent)] text-white'
                  : 'bg-white border border-gray-300 text-gray-600 hover:border-[var(--color-accent)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Body Shape</label>
        <div className="flex gap-2">
          {BODY_SHAPES.map((s) => (
            <button
              key={s.value}
              onClick={() => setBodyShape(s.value)}
              className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium transition-all ${
                profile.bodyShape === s.value
                  ? 'bg-[var(--color-accent)] text-white'
                  : 'bg-white border border-gray-300 text-gray-600 hover:border-[var(--color-accent)]'
              }`}
            >
              <div className="text-lg mb-0.5">{s.icon}</div>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Height</label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={54}
              max={84}
              step={1}
              value={profile.measurements.height}
              onChange={(e) => setMeasurement('height', parseFloat(e.target.value))}
              className="flex-1"
            />
            <span className="text-sm font-mono w-16 text-right">
              {formatHeight(profile.measurements.height, profile.unitSystem)}
            </span>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Weight</label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={90}
              max={350}
              step={1}
              value={profile.measurements.weight}
              onChange={(e) => setMeasurement('weight', parseFloat(e.target.value))}
              className="flex-1"
            />
            <span className="text-sm font-mono w-16 text-right">
              {isMetric ? `${lbsToKg(profile.measurements.weight)} kg` : `${profile.measurements.weight} lbs`}
            </span>
          </div>
        </div>
      </div>

      <button
        onClick={() => applyQuickSetup(
          profile.measurements.height,
          profile.measurements.weight,
          profile.bodyType,
          profile.bodyShape
        )}
        className="w-full py-2 px-4 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-600 transition-colors"
      >
        Quick Setup — estimate all measurements from height, weight & body shape
      </button>
    </div>
  )
}

function StepMeasurements() {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700">Detailed Measurements</h3>
        <MeasurementGuide />
      </div>
      {MEASUREMENT_FIELDS.map((field) => (
        <MeasurementSlider key={field.key} config={field} />
      ))}
    </div>
  )
}

function MeasurementGuide() {
  return (
    <div className="group relative">
      <button className="text-xs text-[var(--color-accent)] hover:underline">
        Where to measure?
      </button>
      <div className="hidden group-hover:block absolute right-0 top-6 z-50 bg-white rounded-xl shadow-xl border border-gray-200 p-4 w-64">
        <div className="text-center mb-3">
          <svg viewBox="0 0 100 220" className="w-20 mx-auto">
            {/* Simple body outline */}
            <ellipse cx="50" cy="18" rx="12" ry="15" fill="none" stroke="#666" strokeWidth="1.5" />
            {/* Neck */}
            <line x1="44" y1="32" x2="44" y2="40" stroke="#666" strokeWidth="1.5" />
            <line x1="56" y1="32" x2="56" y2="40" stroke="#666" strokeWidth="1.5" />
            {/* Shoulders */}
            <line x1="25" y1="42" x2="75" y2="42" stroke="#666" strokeWidth="1.5" />
            {/* Torso */}
            <path d="M25,42 L22,60 L28,90 L35,100 L35,130 L30,180 L35,210 L42,210 L48,150 L52,150 L58,210 L65,210 L70,180 L65,130 L65,100 L72,90 L78,60 L75,42" fill="none" stroke="#666" strokeWidth="1.5" />
            {/* Arms */}
            <path d="M25,42 L10,100 L15,102" fill="none" stroke="#666" strokeWidth="1.5" />
            <path d="M75,42 L90,100 L85,102" fill="none" stroke="#666" strokeWidth="1.5" />
            {/* Measurement indicators */}
            <line x1="38" y1="35" x2="62" y2="35" stroke="#4361ee" strokeWidth="1" strokeDasharray="2" />
            <text x="82" y="37" fontSize="6" fill="#4361ee">Neck</text>
            <line x1="20" y1="42" x2="80" y2="42" stroke="#e74c3c" strokeWidth="1" strokeDasharray="2" />
            <text x="82" y="44" fontSize="6" fill="#e74c3c">Shoulders</text>
            <line x1="20" y1="62" x2="80" y2="62" stroke="#2ecc71" strokeWidth="1" strokeDasharray="2" />
            <text x="82" y="64" fontSize="6" fill="#2ecc71">Chest</text>
            <line x1="25" y1="82" x2="75" y2="82" stroke="#f39c12" strokeWidth="1" strokeDasharray="2" />
            <text x="82" y="84" fontSize="6" fill="#f39c12">Waist</text>
            <line x1="30" y1="100" x2="70" y2="100" stroke="#9b59b6" strokeWidth="1" strokeDasharray="2" />
            <text x="82" y="102" fontSize="6" fill="#9b59b6">Hips</text>
          </svg>
        </div>
        <ul className="text-xs text-gray-600 space-y-1">
          <li><span className="text-[#4361ee] font-bold">Neck:</span> Base of neck</li>
          <li><span className="text-[#e74c3c] font-bold">Shoulders:</span> Edge to edge</li>
          <li><span className="text-[#2ecc71] font-bold">Chest:</span> Fullest part</li>
          <li><span className="text-[#f39c12] font-bold">Waist:</span> Narrowest point</li>
          <li><span className="text-[#9b59b6] font-bold">Hips:</span> Widest point</li>
        </ul>
      </div>
    </div>
  )
}

function StepAppearance() {
  const { profile, setSkinTone, setUnitSystem } = useBodyStore()

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">Skin Tone</label>
        <div className="flex gap-3 justify-center">
          {SKIN_TONES.map((tone) => (
            <button
              key={tone}
              onClick={() => setSkinTone(tone)}
              className={`w-10 h-10 rounded-full transition-all ${
                profile.skinTone === tone ? 'ring-2 ring-[var(--color-accent)] ring-offset-2 scale-110' : 'hover:scale-105'
              }`}
              style={{ backgroundColor: tone }}
            />
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Unit System</label>
        <div className="flex gap-2">
          <button
            onClick={() => setUnitSystem('imperial')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              profile.unitSystem === 'imperial'
                ? 'bg-[var(--color-accent)] text-white'
                : 'bg-white border border-gray-300 text-gray-600'
            }`}
          >
            Imperial (in/lbs)
          </button>
          <button
            onClick={() => setUnitSystem('metric')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              profile.unitSystem === 'metric'
                ? 'bg-[var(--color-accent)] text-white'
                : 'bg-white border border-gray-300 text-gray-600'
            }`}
          >
            Metric (cm/kg)
          </button>
        </div>
      </div>
    </div>
  )
}

const STEPS = [
  { title: 'Basic Info', component: StepBasicInfo },
  { title: 'Measurements', component: StepMeasurements },
  { title: 'Appearance', component: StepAppearance },
]

export default function MeasurementForm() {
  const { step, setStep } = useBodyStore()
  const StepComponent = STEPS[step].component

  return (
    <div className="h-full flex flex-col">
      {/* Step indicators */}
      <div className="flex gap-1 mb-4 px-1">
        {STEPS.map((s, i) => (
          <button
            key={i}
            onClick={() => setStep(i)}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
              i === step
                ? 'bg-[var(--color-accent)] text-white'
                : i < step
                ? 'bg-[var(--color-accent)]/20 text-[var(--color-accent)]'
                : 'bg-gray-100 text-gray-400'
            }`}
          >
            {s.title}
          </button>
        ))}
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-y-auto px-1 pb-4">
        <StepComponent />
      </div>

      {/* Navigation */}
      <div className="flex gap-2 pt-3 border-t border-gray-200">
        {step > 0 && (
          <button
            onClick={() => setStep(step - 1)}
            className="flex-1 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Back
          </button>
        )}
        {step < STEPS.length - 1 ? (
          <button
            onClick={() => setStep(step + 1)}
            className="flex-1 py-2 text-sm font-medium text-white bg-[var(--color-accent)] rounded-lg hover:bg-[var(--color-accent-hover)] transition-colors"
          >
            Next
          </button>
        ) : (
          <button
            onClick={() => setStep(0)}
            className="flex-1 py-2 text-sm font-medium text-white bg-[var(--color-accent)] rounded-lg hover:bg-[var(--color-accent-hover)] transition-colors"
          >
            Done
          </button>
        )}
      </div>
    </div>
  )
}
