import { useState } from 'react'
import MeasurementForm from './components/MeasurementForm'
import BodyModelViewer from './components/BodyModel'
import { useBodyStore, formatHeight, lbsToKg } from './store/bodyStore'

function App() {
  const [showMeasurements, setShowMeasurements] = useState(true)
  const [showWireframe, setShowWireframe] = useState(false)
  const { profile } = useBodyStore()

  return (
    <div className="h-screen flex flex-col bg-[var(--color-surface)]">
      {/* Top Bar */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold tracking-tight text-[var(--color-primary)]">
            FitView
          </h1>
          <span className="text-xs bg-[var(--color-accent)]/10 text-[var(--color-accent)] px-2 py-0.5 rounded-full font-medium">
            Phase 1
          </span>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-500">
          {profile.name && (
            <span className="font-medium text-gray-700">{profile.name}</span>
          )}
          <span>{formatHeight(profile.measurements.height, profile.unitSystem)}</span>
          <span>
            {profile.unitSystem === 'metric'
              ? `${lbsToKg(profile.measurements.weight)} kg`
              : `${profile.measurements.weight} lbs`}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex min-h-0">
        {/* Left Panel - Measurement Form */}
        <aside className="w-80 bg-white border-r border-gray-200 p-4 overflow-y-auto shrink-0">
          <MeasurementForm />
        </aside>

        {/* Center - 3D Viewport */}
        <main className="flex-1 relative">
          <BodyModelViewer showMeasurements={showMeasurements} />

          {/* Viewport Controls */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            <button
              onClick={() => setShowMeasurements(!showMeasurements)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full shadow-md transition-all ${
                showMeasurements
                  ? 'bg-[var(--color-accent)] text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              Measurements
            </button>
            <button
              onClick={() => setShowWireframe(!showWireframe)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full shadow-md transition-all ${
                showWireframe
                  ? 'bg-[var(--color-accent)] text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              Wireframe
            </button>
          </div>

          {/* Info overlay */}
          <div className="absolute top-4 right-4 text-xs text-gray-400">
            Drag to rotate / Scroll to zoom / Right-click to pan
          </div>
        </main>

        {/* Right Panel - Fit Analysis (Phase 3+) */}
        <aside className="w-72 bg-white border-l border-gray-200 p-4 shrink-0">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Body Summary</h2>
          <div className="space-y-2">
            {[
              { label: 'Body Type', value: profile.bodyType },
              { label: 'Body Shape', value: profile.bodyShape },
              { label: 'Chest', value: `${profile.measurements.chest}"` },
              { label: 'Waist', value: `${profile.measurements.waist}"` },
              { label: 'Hips', value: `${profile.measurements.hip}"` },
              { label: 'Shoulders', value: `${profile.measurements.shoulderWidth}"` },
              { label: 'Inseam', value: `${profile.measurements.inseam}"` },
              { label: 'Arm Length', value: `${profile.measurements.armLength}"` },
              { label: 'Thigh', value: `${profile.measurements.thigh}"` },
              { label: 'Neck', value: `${profile.measurements.neck}"` },
            ].map((item) => (
              <div key={item.label} className="flex justify-between text-sm">
                <span className="text-gray-500">{item.label}</span>
                <span className="font-medium text-gray-700 capitalize">{item.value}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Clothing Fit</h3>
            <p className="text-xs text-gray-400">
              Select a clothing item from the catalog to see fit analysis here.
            </p>
            <div className="mt-3 p-3 bg-gray-50 rounded-lg text-center">
              <p className="text-xs text-gray-500">Coming in Phase 3</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default App
