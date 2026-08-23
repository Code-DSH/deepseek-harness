/** Web-localized copy for the four shipped presets and file copy for every other row. */

import { describe, expect, it } from 'vitest'
import { en, presetDisplayText, zh } from '../src/client/locales.ts'

const translate = (bundle: typeof en) => (key: keyof typeof en): string => bundle[key]

describe('preset display copy', () => {
  it.each([
    ['standard', 'presetStandardName', 'presetStandardDescription'],
    ['code', 'presetCodeName', 'presetCodeDescription'],
    ['minimal', 'presetMinimalName', 'presetMinimalDescription'],
    ['cordis', 'presetCordisName', 'presetCordisDescription'],
    ['anchored-standard', 'presetAnchoredStandardName', 'presetAnchoredStandardDescription'],
    ['cordis-with-products', 'presetProductRoutingName', 'presetProductRoutingDescription'],
    ['router-spec', 'presetRouterSpecName', 'presetRouterSpecDescription'],
    ['router-standard', 'presetRouterStandardName', 'presetRouterStandardDescription'],
  ] as const)('localizes the shipped %s preset in English and Chinese', (id, nameKey, descriptionKey) => {
    const preset = { id, trust: 'system' as const, name: 'file name', description: 'file description' }

    expect(presetDisplayText(preset, translate(en)))
      .toEqual({ name: en[nameKey], description: en[descriptionKey] })
    expect(presetDisplayText(preset, translate(zh)))
      .toEqual({ name: zh[nameKey], description: zh[descriptionKey] })
  })

  it('localizes product presets regardless of trust source', () => {
    const fileCopy = { name: 'file name', description: 'file description' }

    expect(presetDisplayText({ id: 'router-standard', trust: 'user', ...fileCopy }, translate(en)))
      .toEqual({
        name: en.presetRouterStandardName,
        description: en.presetRouterStandardDescription,
      })
  })

  it('keeps file metadata for user and unknown system presets', () => {
    const fileCopy = { name: '我的标准', description: '团队自己的 preset。' }

    expect(presetDisplayText({ id: 'standard', trust: 'user', ...fileCopy }, translate(en)))
      .toEqual(fileCopy)
    expect(presetDisplayText({ id: 'deployment-extra', trust: 'system', ...fileCopy }, translate(en)))
      .toEqual(fileCopy)
    expect(presetDisplayText({ id: 'bare', trust: 'user' }, translate(en)))
      .toEqual({ name: 'bare' })
  })
})
