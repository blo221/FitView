import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type BodyType = 'male' | 'female' | 'nonbinary'
export type BodyShape = 'athletic' | 'slim' | 'average' | 'curvy' | 'plus-size'
export type UnitSystem = 'imperial' | 'metric'

export interface BodyMeasurements {
  height: number // inches
  weight: number // lbs
  neck: number
  shoulderWidth: number
  chest: number
  waist: number
  hip: number
  inseam: number
  armLength: number
  thigh: number
}

export interface BodyProfile {
  name: string
  bodyType: BodyType
  bodyShape: BodyShape
  measurements: BodyMeasurements
  skinTone: string
  unitSystem: UnitSystem
}

const DEFAULT_MEASUREMENTS: BodyMeasurements = {
  height: 70, // 5'10"
  weight: 170,
  neck: 15,
  shoulderWidth: 18,
  chest: 40,
  waist: 34,
  hip: 38,
  inseam: 32,
  armLength: 25,
  thigh: 22,
}

const DEFAULT_PROFILE: BodyProfile = {
  name: '',
  bodyType: 'male',
  bodyShape: 'average',
  measurements: DEFAULT_MEASUREMENTS,
  skinTone: '#c68642',
  unitSystem: 'imperial',
}

interface BodyStore {
  profile: BodyProfile
  step: number
  setStep: (step: number) => void
  setProfile: (profile: Partial<BodyProfile>) => void
  setMeasurement: (key: keyof BodyMeasurements, value: number) => void
  setBodyType: (type: BodyType) => void
  setBodyShape: (shape: BodyShape) => void
  setSkinTone: (tone: string) => void
  setUnitSystem: (system: UnitSystem) => void
  resetProfile: () => void
  applyQuickSetup: (height: number, weight: number, bodyType: BodyType, bodyShape: BodyShape) => void
}

function estimateMeasurements(height: number, weight: number, bodyType: BodyType, bodyShape: BodyShape): BodyMeasurements {
  // BMI-based estimation
  const heightM = height * 0.0254
  const weightKg = weight * 0.453592
  const bmi = weightKg / (heightM * heightM)

  const heightRatio = height / 70 // ratio to average 5'10"

  let chest: number, waist: number, hip: number, neck: number
  let shoulderWidth: number, thigh: number

  if (bodyType === 'female') {
    chest = 32 + (bmi - 18) * 0.8
    waist = 26 + (bmi - 18) * 0.9
    hip = 34 + (bmi - 18) * 1.0
    neck = 12 + (bmi - 18) * 0.2
    shoulderWidth = 15 + (bmi - 18) * 0.15
    thigh = 20 + (bmi - 18) * 0.6
  } else {
    chest = 36 + (bmi - 18) * 0.9
    waist = 30 + (bmi - 18) * 1.0
    hip = 34 + (bmi - 18) * 0.7
    neck = 14 + (bmi - 18) * 0.25
    shoulderWidth = 17 + (bmi - 18) * 0.2
    thigh = 20 + (bmi - 18) * 0.5
  }

  // Body shape adjustments
  switch (bodyShape) {
    case 'athletic':
      chest += 2; shoulderWidth += 1; waist -= 2; thigh += 1
      break
    case 'slim':
      chest -= 2; waist -= 2; hip -= 2; thigh -= 1
      break
    case 'curvy':
      chest += 2; hip += 3; thigh += 1
      break
    case 'plus-size':
      chest += 4; waist += 4; hip += 4; thigh += 2; neck += 1
      break
  }

  return {
    height,
    weight,
    neck: Math.round(neck * heightRatio * 10) / 10,
    shoulderWidth: Math.round(shoulderWidth * heightRatio * 10) / 10,
    chest: Math.round(chest * heightRatio * 10) / 10,
    waist: Math.round(waist * heightRatio * 10) / 10,
    hip: Math.round(hip * heightRatio * 10) / 10,
    inseam: Math.round(height * 0.45 * 10) / 10,
    armLength: Math.round(height * 0.36 * 10) / 10,
    thigh: Math.round(thigh * heightRatio * 10) / 10,
  }
}

export const useBodyStore = create<BodyStore>()(
  persist(
    (set) => ({
      profile: DEFAULT_PROFILE,
      step: 0,
      setStep: (step) => set({ step }),
      setProfile: (partial) =>
        set((state) => ({ profile: { ...state.profile, ...partial } })),
      setMeasurement: (key, value) =>
        set((state) => ({
          profile: {
            ...state.profile,
            measurements: { ...state.profile.measurements, [key]: value },
          },
        })),
      setBodyType: (bodyType) =>
        set((state) => ({ profile: { ...state.profile, bodyType } })),
      setBodyShape: (bodyShape) =>
        set((state) => ({ profile: { ...state.profile, bodyShape } })),
      setSkinTone: (skinTone) =>
        set((state) => ({ profile: { ...state.profile, skinTone } })),
      setUnitSystem: (unitSystem) =>
        set((state) => ({ profile: { ...state.profile, unitSystem } })),
      resetProfile: () => set({ profile: DEFAULT_PROFILE, step: 0 }),
      applyQuickSetup: (height, weight, bodyType, bodyShape) =>
        set((state) => ({
          profile: {
            ...state.profile,
            bodyType,
            bodyShape,
            measurements: estimateMeasurements(height, weight, bodyType, bodyShape),
          },
        })),
    }),
    {
      name: 'fitview-body-profile',
    }
  )
)

// Conversion helpers
export function toMetric(inches: number): number {
  return Math.round(inches * 2.54 * 10) / 10
}

export function toImperial(cm: number): number {
  return Math.round((cm / 2.54) * 10) / 10
}

export function lbsToKg(lbs: number): number {
  return Math.round(lbs * 0.453592 * 10) / 10
}

export function kgToLbs(kg: number): number {
  return Math.round((kg / 0.453592) * 10) / 10
}

export function formatHeight(inches: number, system: UnitSystem): string {
  if (system === 'metric') return `${toMetric(inches)} cm`
  const feet = Math.floor(inches / 12)
  const remainingInches = Math.round(inches % 12)
  return `${feet}'${remainingInches}"`
}
