import { realEstateSpec } from './realEstate'
import { educationSpec } from './education'
import { retailSpec } from './retail'

export const specs = [realEstateSpec, educationSpec, retailSpec]
export const specById = Object.fromEntries(specs.map((s) => [s.id, s]))
