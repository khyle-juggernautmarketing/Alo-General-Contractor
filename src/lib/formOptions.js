import { Building2, Hammer, Home, Layers } from 'lucide-react'

export const SERVICE_OPTIONS = [
  {
    value: 'residential_renovation',
    label: 'Residential Renovation (Kitchen, Bath, Additions)',
    icon: Home,
  },
  {
    value: 'roofing',
    label: 'Complete Roofing Services (Install & Repair)',
    icon: Layers,
  },
  {
    value: 'commercial_renovation',
    label: 'Commercial Renovation & Office Buildouts',
    icon: Building2,
  },
  {
    value: 'structural_construction',
    label: 'Structural Concrete & Steel Construction',
    icon: Hammer,
  },
]

export const TIMELINE_OPTIONS = [
  { value: 'asap', label: 'ASAP / Active Project Needs' },
  { value: '1_2_months', label: 'Within 1-2 Months' },
  { value: 'planning', label: 'Just Planning / Costing Consultation' },
]

export const SERVICE_VALUES = SERVICE_OPTIONS.map((o) => o.value)
export const TIMELINE_VALUES = TIMELINE_OPTIONS.map((o) => o.value)
